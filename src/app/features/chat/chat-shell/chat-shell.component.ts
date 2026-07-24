import { CommonModule } from "@angular/common";
import { Component, OnInit, signal } from "@angular/core";
import { AuthService } from "../../../core/services/auth.service";
import { ChatService } from "../../../core/services/chat.service";
import { ConversationService } from "../../../core/services/conversation.service";
import { ChatMessage, ConversationSummary } from "../../../core/models/conversation.model";
import { ConversationListComponent } from "../conversation-list/conversation-list.component";
import { MessageListComponent } from "../message-list/message-list.component";
import { MessageInputComponent } from "../message-input/message-input.component";
import { TokenMeterComponent } from "../token-meter/token-meter.component";

@Component({
  selector: "app-chat-shell",
  standalone: true,
  imports: [
    CommonModule,
    ConversationListComponent,
    MessageListComponent,
    MessageInputComponent,
    TokenMeterComponent,
  ],
  templateUrl: "./chat-shell.component.html",
  styleUrl: "./chat-shell.component.scss",
})
export class ChatShellComponent implements OnInit {
  readonly conversations = signal<ConversationSummary[]>([]);
  readonly activeConversationId = signal<string | null>(null);
  readonly messages = signal<ChatMessage[]>([]);
  readonly streaming = signal(false);

  readonly contextTokensUsed = signal(0);
  readonly contextTokenBudget = signal(6000);
  readonly contextTruncated = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor(
    private conversationService: ConversationService,
    private chatService: ChatService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.refreshConversations();
  }

  refreshConversations(): void {
    this.conversationService.list().subscribe({
      next: (list) => this.conversations.set(list),
      error: () => this.errorMessage.set("Could not load conversations."),
    });
  }

  selectConversation(id: string): void {
    this.activeConversationId.set(id);
    this.conversationService.get(id).subscribe({
      next: (conv) => this.messages.set(conv.messages),
      error: () => this.errorMessage.set("Could not load that conversation."),
    });
  }

  startNewChat(): void {
    this.activeConversationId.set(null);
    this.messages.set([]);
    this.contextTokensUsed.set(0);
    this.contextTruncated.set(false);
  }

  deleteConversation(id: string): void {
    this.conversationService.delete(id).subscribe({
      next: () => {
        this.conversations.update((list) => list.filter((c) => c._id !== id));
        if (this.activeConversationId() === id) this.startNewChat();
      },
      error: () => this.errorMessage.set("Could not delete that conversation."),
    });
  }

  sendMessage(content: string): void {
    this.errorMessage.set(null);

    // Optimistically render the user's message immediately.
    this.messages.update((msgs) => [
      ...msgs,
      { role: "user", content, tokenCount: 0, createdAt: new Date().toISOString() },
    ]);

    // Placeholder assistant bubble that fills in as chunks stream.
    this.messages.update((msgs) => [
      ...msgs,
      { role: "assistant", content: "", tokenCount: 0, createdAt: new Date().toISOString(), streaming: true },
    ]);

    this.streaming.set(true);
    const conversationId = this.activeConversationId() ?? undefined;

    this.chatService.streamMessage(content, conversationId).subscribe({
      next: (event) => {
        switch (event.type) {
          case "meta":
            this.activeConversationId.set(event.conversationId);
            this.contextTokensUsed.set(event.contextTokensUsed);
            this.contextTokenBudget.set(event.contextTokenBudget);
            this.contextTruncated.set(event.contextTruncated);
            break;

          case "chunk":
            this.appendToStreamingMessage(event.text);
            break;

          case "done":
            this.finalizeStreamingMessage(event.assistantTokens);
            this.refreshConversations();
            break;

          case "error":
            this.errorMessage.set(event.message);
            this.streaming.set(false);
            break;
        }
      },
      error: () => {
        this.errorMessage.set("Connection to the assistant failed. Please try again.");
        this.streaming.set(false);
      },
      complete: () => this.streaming.set(false),
    });
  }

  private appendToStreamingMessage(text: string): void {
    this.messages.update((msgs) => {
      const copy = [...msgs];
      const last = copy[copy.length - 1];
      if (last?.streaming) {
        copy[copy.length - 1] = { ...last, content: last.content + text };
      }
      return copy;
    });
  }

  private finalizeStreamingMessage(tokenCount: number): void {
    this.messages.update((msgs) => {
      const copy = [...msgs];
      const last = copy[copy.length - 1];
      if (last?.streaming) {
        copy[copy.length - 1] = { ...last, streaming: false, tokenCount };
      }
      return copy;
    });
  }
}
