import { CommonModule } from "@angular/common";
import { Component, ElementRef, ViewChild, input, output } from "@angular/core";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-message-input",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./message-input.component.html",
  styleUrl: "./message-input.component.scss",
})
export class MessageInputComponent {
  disabled = input<boolean>(false);
  send = output<string>();

  text = "";

  @ViewChild("textarea") private textareaRef?: ElementRef<HTMLTextAreaElement>;

  submit(): void {
    const trimmed = this.text.trim();
    if (!trimmed || this.disabled()) return;

    this.send.emit(trimmed);
    this.text = "";
    // Reset height after clearing so the box doesn't stay tall.
    queueMicrotask(() => {
      if (this.textareaRef) this.textareaRef.nativeElement.style.height = "auto";
    });
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      this.submit();
    }
  }

  autoGrow(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }
}
