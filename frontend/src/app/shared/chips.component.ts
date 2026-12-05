import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';
import { priorityLabel, statusLabel } from '../core/labels';

@Component({
  selector: 'app-status-chip',
  standalone: true,
  imports: [NgClass],
  template: `<span class="chip" [ngClass]="'s-' + status">{{ label(status) }}</span>`,
  styles: [`
    .chip { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .s-NEW { background: #e3f0ff; color: #0b4fa3; }
    .s-ASSIGNED { background: #efe6fb; color: #5b2fa0; }
    .s-IN_PROGRESS { background: #fff1d6; color: #8a5200; }
    .s-RESOLVED { background: #d9f3f1; color: #0a5f5d; }
    .s-CLOSED { background: #e6e9ed; color: #3f4b59; }
  `],
})
export class StatusChipComponent {
  @Input() status = 'NEW';
  label = statusLabel;
}

@Component({
  selector: 'app-priority-chip',
  standalone: true,
  imports: [NgClass],
  template: `<span class="chip" [ngClass]="'p-' + priority"><span class="dot"></span>{{ label(priority) }}</span>`,
  styles: [`
    .chip { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; white-space: nowrap; }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: currentColor; }
    .p-LOW { color: #5b6b7d; }
    .p-MEDIUM { color: #1565c0; }
    .p-HIGH { color: #c27a0e; }
    .p-URGENT { color: #c62828; }
  `],
})
export class PriorityChipComponent {
  @Input() priority = 'MEDIUM';
  label = priorityLabel;
}
