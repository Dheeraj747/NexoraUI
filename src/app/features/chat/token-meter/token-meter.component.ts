import { CommonModule } from "@angular/common";
import { Component, computed, input } from "@angular/core";

@Component({
  selector: "app-token-meter",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./token-meter.component.html",
  styleUrl: "./token-meter.component.scss",
})
export class TokenMeterComponent {
  tokensUsed = input<number>(0);
  tokenBudget = input<number>(6000);
  contextTruncated = input<boolean>(false);

  percentUsed = computed(() => {
    const budget = this.tokenBudget();
    if (!budget) return 0;
    return Math.min(100, Math.round((this.tokensUsed() / budget) * 100));
  });

  level = computed<"ok" | "warn" | "danger">(() => {
    const pct = this.percentUsed();
    if (pct >= 90) return "danger";
    if (pct >= 70) return "warn";
    return "ok";
  });
}
