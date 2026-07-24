import { CommonModule } from "@angular/common";
import { Component, input, output } from "@angular/core";
import { ConversationSummary } from "../../../core/models/conversation.model";

@Component({
  selector: "app-conversation-list",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./conversation-list.component.html",
  styleUrl: "./conversation-list.component.scss",
})
export class ConversationListComponent {
  conversations = input<ConversationSummary[]>([]);
  activeId = input<string | null>(null);

  select = output<string>();
  newChat = output<void>();
  remove = output<string>();

  onSelect(id: string): void {
    this.select.emit(id);
  }

  onDelete(event: Event, id: string): void {
    event.stopPropagation();
    this.remove.emit(id);
  }
}
