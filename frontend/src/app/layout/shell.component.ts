import { BreakpointObserver } from '@angular/cdk/layout';
import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, EMPTY, forkJoin, map, switchMap, timer } from 'rxjs';
import { ROLE_LABELS } from '../core/labels';
import { AppNotification } from '../core/models';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive, DatePipe,
    MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule,
    MatMenuModule, MatBadgeModule, MatDividerModule,
  ],
  template: `
    <mat-sidenav-container class="container">
      <mat-sidenav #nav class="sidenav" [mode]="isHandset() ? 'over' : 'side'" [opened]="!isHandset()">
        <div class="brand">
          <img src="assets/logo.svg" alt="" width="40" height="40">
          <div>
            <strong>FixIt ENSA</strong>
            <span>ENSA Fès · Maintenance</span>
          </div>
        </div>
        <nav class="nav">
          @for (item of navItems(); track item.path) {
            <a class="nav-link" [routerLink]="item.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: item.path === '/tickets' }" (click)="closeIfHandset(nav)">
              <mat-icon>{{ item.icon }}</mat-icon>
              <span>{{ item.label }}</span>
              @if (item.path === '/notifications' && unread() > 0) {
                <span class="pill">{{ unread() }}</span>
              }
            </a>
          }
        </nav>
        <div class="who">
          <div class="who-name">{{ user()?.fullName }}</div>
          <div class="who-role">{{ roleLabel() }}</div>
        </div>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="toolbar">
          <button mat-icon-button type="button" aria-label="Menu" (click)="nav.toggle()"><mat-icon>menu</mat-icon></button>
          <span class="spacer"></span>

          <button mat-icon-button type="button" aria-label="Notifications" [matMenuTriggerFor]="notifMenu"
                  [matBadge]="unread()" [matBadgeHidden]="unread() === 0" matBadgeColor="warn" matBadgeSize="small">
            <mat-icon>notifications</mat-icon>
          </button>
          <button mat-button type="button" [matMenuTriggerFor]="userMenu" class="user-btn">
            <mat-icon>account_circle</mat-icon>
            <span class="user-name">{{ user()?.fullName }}</span>
          </button>
        </mat-toolbar>

        <main><router-outlet /></main>
      </mat-sidenav-content>
    </mat-sidenav-container>

    <mat-menu #notifMenu="matMenu" xPosition="before">
      <div class="menu-head" (click)="$event.stopPropagation()">
        <strong>Notifications</strong>
        @if (unread() > 0) {
          <button mat-button type="button" (click)="markAll()">Tout marquer comme lu</button>
        }
      </div>
      <mat-divider />
      @for (n of latest(); track n.id) {
        <button mat-menu-item class="notif-item" [class.unread]="!n.read" type="button" (click)="openNotification(n)">
          <span class="n-msg">{{ n.message }}</span>
          <span class="n-date">{{ n.createdAt | date: 'dd/MM HH:mm' }}</span>
        </button>
      } @empty {
        <div class="menu-empty">Aucune notification</div>
      }
      <mat-divider />
      <button mat-menu-item type="button" (click)="go('/notifications')">Voir tout</button>
    </mat-menu>

    <mat-menu #userMenu="matMenu" xPosition="before">
      <button mat-menu-item type="button" (click)="logout()"><mat-icon>logout</mat-icon><span>Se déconnecter</span></button>
    </mat-menu>
  `,
  styles: [`
    .container { height: 100vh; }
    .sidenav { width: 260px; background: var(--ink); color: #e8eef5; border-right: none; display: flex; flex-direction: column; }
    .brand { display: flex; align-items: center; gap: 12px; padding: 20px 18px 16px; }
    .brand strong { display: block; font-size: 1.1rem; color: #fff; }
    .brand span { font-size: 12px; color: #9db0c4; }
    .nav { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; flex: 1; }
    .nav-link { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 8px; color: #c9d6e3; text-decoration: none; font-weight: 500; }
    .nav-link:hover { background: rgba(255,255,255,.07); }
    .nav-link:focus-visible { outline: 2px solid #4fd1c5; outline-offset: 1px; }
    .nav-link.active { background: rgba(79,209,197,.16); color: #fff; box-shadow: inset 3px 0 0 #4fd1c5; }
    .pill { margin-left: auto; background: #e5484d; color: #fff; border-radius: 999px; font-size: 11px; font-weight: 700; padding: 1px 8px; }
    .who { padding: 14px 18px 18px; border-top: 1px solid rgba(255,255,255,.1); }
    .who-name { font-weight: 600; color: #fff; }
    .who-role { font-size: 12px; color: #9db0c4; }
    .toolbar { position: sticky; top: 0; z-index: 5; background: var(--surface); border-bottom: 1px solid var(--line); gap: 4px; }
    .user-name { margin-left: 6px; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    main { min-height: calc(100vh - 64px); }
    .menu-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 8px 8px 16px; min-width: 300px; }
    .menu-empty { padding: 16px; color: var(--ink-soft); }
    .notif-item { height: auto; min-height: 0; padding: 10px 16px; line-height: 1.35; max-width: 380px; }
    .notif-item.unread { background: #eef6ff; }
    .n-msg { display: block; white-space: normal; font-size: 14px; }
    .n-date { display: block; font-size: 12px; color: var(--ink-soft); margin-top: 2px; }
    @media (max-width: 600px) { .user-name { display: none; } }
  `],
})
export class ShellComponent {
  private auth = inject(AuthService);
  private notifications = inject(NotificationService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private bp = inject(BreakpointObserver);

  user = this.auth.user;
  isHandset = toSignal(this.bp.observe('(max-width: 900px)').pipe(map((r) => r.matches)), { initialValue: false });
  unread = signal(0);
  latest = signal<AppNotification[]>([]);

  roleLabel = computed(() => {
    const u = this.user();
    return u ? ROLE_LABELS[u.role] : '';
  });

  navItems = computed<NavItem[]>(() => {
    const role = this.user()?.role;
    const items: NavItem[] = [{ path: '/dashboard', label: 'Tableau de bord', icon: 'dashboard' }];
    items.push({
      path: '/tickets',
      label: role === 'ADMIN' ? 'Tous les signalements' : role === 'TECHNICIAN' ? 'Mes interventions' : 'Mes signalements',
      icon: 'list_alt',
    });
    if (role === 'ADMIN' || role === 'STUDENT') {
      items.push({ path: '/tickets/new', label: 'Nouveau signalement', icon: 'add_circle' });
    }
    if (role === 'ADMIN') {
      items.push({ path: '/users', label: 'Utilisateurs', icon: 'group' });
    }
    items.push({ path: '/notifications', label: 'Notifications', icon: 'notifications' });
    return items;
  });

  constructor() {
    timer(0, 30000)
      .pipe(
        switchMap(() =>
          forkJoin({
            list: this.notifications.list(true),
            count: this.notifications.unreadCount(true),
          }).pipe(catchError(() => EMPTY))
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(({ list, count }) => {
        this.latest.set(list.slice(0, 8));
        this.unread.set(count.count);
      });
  }

  closeIfHandset(nav: MatSidenav): void {
    if (this.isHandset()) nav.close();
  }

  go(path: string): void {
    this.router.navigateByUrl(path);
  }

  openNotification(n: AppNotification): void {
    const navigate = () => {
      if (n.ticketId) this.router.navigate(['/tickets', n.ticketId]);
    };
    if (n.read) {
      navigate();
      return;
    }
    this.notifications.markRead(n.id).subscribe({
      next: () => {
        this.latest.update((l) => l.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
        this.unread.update((c) => Math.max(0, c - 1));
        navigate();
      },
      error: () => navigate(),
    });
  }

  markAll(): void {
    this.notifications.markAllRead().subscribe(() => {
      this.latest.update((l) => l.map((x) => ({ ...x, read: true })));
      this.unread.set(0);
    });
  }

  logout(): void {
    this.auth.logout();
  }
}
