import { CommonModule } from "@angular/common";
import { AfterViewChecked, Component, ElementRef, ViewChild, input } from "@angular/core";
import { ChatMessage } from "../../../core/models/conversation.model";

@Component({
  selector: "app-message-list",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./message-list.component.html",
  styleUrl: "./message-list.component.scss",
})
export class MessageListComponent implements AfterViewChecked {
  messages = input<ChatMessage[]>([]);

  @ViewChild("scrollAnchor") private scrollAnchor?: ElementRef<HTMLDivElement>;

  ngAfterViewChecked(): void {
    this.scrollAnchor?.nativeElement.scrollIntoView({ behavior: "smooth", block: "end" });
  }
}
