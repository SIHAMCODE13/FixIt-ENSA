import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { AppNotification } from '../../core/models';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [DatePipe, MatButtonModule, MatIconModule, MatProgressBarModule],
  template: `
    <div class="page narrow">
      <div class="page-header">
        <div>
          <h1>Notifications</h1>
          <p>{{ unread() }} non lue(s)</p>
        </div>
        <button mat-stroked-button type="button" (click)="markAll()" [disabled]="unread() === 0">
          <mat-icon>done_all</mat-icon> Tout marquer comme lu
        </button>
      </div>

      @if (loading()) { <mat-progress-bar mode="indeterminate" /> }

      <div class="panel list">
        @for (n of items(); track n.id) {
          <button type="button" class="item" [class.unread]="!n.read" (click)="open(n)">
            <mat-icon>{{ n.read ? 'notifications_none' : 'notifications_active' }}</mat-icon>
            <span class="body">
              <span class="msg">{{ n.message }}</span>
              <span class="date">{{ n.createdAt | date: 'dd/MM/yyyy HH:mm' }}</span>
            </span>
          </button>
        } @empty {
          @if (!loading()) {
            <div class="empty"><mat-icon>notifications_off</mat-icon><p>Vous n'avez aucune notification pour le moment.</p></div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .narrow { max-width: 820px; }
    .list { padding: 0; overflow: hidden; }
    .item { display: flex; gap: 14px; align-items: flex-start; width: 100%; text-align: left; border: none; background: transparent; padding: 14px 18px; cursor: pointer; border-bottom: 1px solid var(--line); color: inherit; font: inherit; }
    .item:last-child { border-bottom: none; }
    .item:hover { background: #f5f8fb; }
    .item:focus-visible { outline: 2px solid var(--teal); outline-offset: -2px; }
    .item.unread { background: #eef6ff; }
    .item.unread .msg { font-weight: 600; }
    .body { display: flex; flex-direction: column; gap: 2px; }
    .date { font-size: 12px; color: var(--ink-soft); }
  `],
})
export class NotificationListComponent implements OnInit {
  private svc = inject(NotificationService);
  private router = inject(Router);

  items = signal<AppNotification[]>([]);
  loading = signal(false);

  unread = () => this.items().filter((n) => !n.read).length;

  ngOnInit(): void {
    this.loading.set(true);
    this.svc.list().subscribe({
      next: (l) => {
        this.items.set(l);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  open(n: AppNotification): void {
    const go = () => n.ticketId && this.router.navigate(['/tickets', n.ticketId]);
    if (n.read) {
      go();
      return;
    }
    this.svc.markRead(n.id).subscribe({
      next: () => {
        this.items.update((l) => l.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
        go();
      },
      error: () => go(),
    });
  }

  markAll(): void {
    this.svc.markAllRead().subscribe(() => this.items.update((l) => l.map((x) => ({ ...x, read: true }))));
  }
}
