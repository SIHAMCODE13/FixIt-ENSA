import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnDestroy, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';
import { statusLabel } from '../../core/labels';
import { Ticket, TicketHistory } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { TicketService } from '../../core/services/ticket.service';
import { PriorityChipComponent, StatusChipComponent } from '../../shared/chips.component';
import { NoteDialogComponent, NoteDialogData } from '../../shared/note-dialog.component';
import { AssignDialogComponent, AssignResult } from './assign-dialog.component';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, MatButtonModule, MatIconModule, MatProgressBarModule, StatusChipComponent, PriorityChipComponent],
  template: `
    <div class="page">
      <a mat-button routerLink="/tickets" class="back"><mat-icon>arrow_back</mat-icon> Retour à la liste</a>

      @if (busy()) { <mat-progress-bar mode="indeterminate" /> }

      @if (ticket(); as t) {
        <div class="head">
          <div>
            <div class="muted">Signalement #{{ t.id }}</div>
            <h1>{{ t.title }}</h1>
            <div class="row chips">
              <app-status-chip [status]="t.status" />
              <app-priority-chip [priority]="t.priority" />
            </div>
          </div>
          <div class="actions">
            @if (canAssign()) {
              <button mat-flat-button color="primary" type="button" (click)="assign()" [disabled]="busy()">
                <mat-icon>engineering</mat-icon> {{ t.assignedToId ? 'Réaffecter' : 'Affecter' }}
              </button>
            }
            @if (canStart()) {
              <button mat-flat-button color="primary" type="button" (click)="start()" [disabled]="busy()">
                <mat-icon>play_arrow</mat-icon> Démarrer l'intervention
              </button>
            }
            @if (canResolve()) {
              <button mat-flat-button color="primary" type="button" (click)="resolve()" [disabled]="busy()">
                <mat-icon>build_circle</mat-icon> Marquer comme résolu
              </button>
            }
            @if (canValidate()) {
              <button mat-flat-button color="primary" type="button" (click)="validate(true)" [disabled]="busy()">
                <mat-icon>check_circle</mat-icon> Valider la réparation
              </button>
              <button mat-stroked-button color="warn" type="button" (click)="validate(false)" [disabled]="busy()">
                <mat-icon>replay</mat-icon> Refuser
              </button>
            }
          </div>
        </div>

        @if (t.status === 'RESOLVED' && canValidate()) {
          <div class="notice"><mat-icon>info</mat-icon> La réparation est annoncée comme terminée. Vérifiez sur place puis validez ou refusez.</div>
        }

        <div class="layout">
          <div class="col">
            <section class="panel">
              <h2>Description</h2>
              <p class="desc">{{ t.description }}</p>
              @if (photoUrl()) {
                <img class="photo" [src]="photoUrl()" alt="Photo jointe au signalement">
              }
            </section>

            @if (t.resolutionNote) {
              <section class="panel">
                <h2>Note de résolution</h2>
                <p class="desc">{{ t.resolutionNote }}</p>
              </section>
            }
            @if (t.validationComment) {
              <section class="panel">
                <h2>Commentaire de validation</h2>
                <p class="desc">{{ t.validationComment }}</p>
              </section>
            }
          </div>

          <div class="col">
            <section class="panel">
              <h2>Informations</h2>
              <dl>
                <dt>Catégorie</dt><dd>{{ t.categoryName }}</dd>
                <dt>Lieu</dt><dd>{{ t.buildingName }} — {{ t.roomName }}</dd>
                <dt>Signalé par</dt><dd>{{ t.reporterName }}</dd>
                <dt>Technicien</dt><dd>{{ t.assignedToName || 'Non affecté' }}</dd>
                <dt>Créé le</dt><dd>{{ t.createdAt | date: 'dd/MM/yyyy HH:mm' }}</dd>
                <dt>Mis à jour</dt><dd>{{ t.updatedAt | date: 'dd/MM/yyyy HH:mm' }}</dd>
                @if (t.closedAt) { <dt>Clôturé le</dt><dd>{{ t.closedAt | date: 'dd/MM/yyyy HH:mm' }}</dd> }
              </dl>
            </section>

            <section class="panel">
              <h2>Historique</h2>
              <ol class="timeline">
                @for (h of history(); track h.id) {
                  <li>
                    <div class="when">{{ h.createdAt | date: 'dd/MM/yyyy HH:mm' }}</div>
                    <div class="what">
                      @if (h.fromStatus) { {{ label(h.fromStatus) }} → }
                      <strong>{{ label(h.toStatus) }}</strong>
                    </div>
                    <div class="who">{{ h.actorName }}</div>
                    @if (h.comment) { <div class="comment">{{ h.comment }}</div> }
                  </li>
                }
              </ol>
            </section>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .back { margin-left: -8px; }
    .head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; margin: 8px 0 20px; }
    .head h1 { font-size: 1.7rem; font-weight: 700; margin: 2px 0 10px; }
    .chips { gap: 16px; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-start; }
    .notice { display: flex; gap: 10px; align-items: center; background: #e8f6f5; border: 1px solid #b8e2df; color: #0a5f5d; padding: 12px 14px; border-radius: 8px; margin-bottom: 16px; }
    .layout { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 16px; align-items: start; }
    .col { display: flex; flex-direction: column; gap: 16px; }
    h2 { font-size: 1rem; font-weight: 700; margin-bottom: 10px; }
    .desc { white-space: pre-wrap; margin: 0; max-width: 70ch; }
    .photo { display: block; max-width: 100%; max-height: 420px; margin-top: 16px; border-radius: 8px; border: 1px solid var(--line); }
    dl { display: grid; grid-template-columns: auto 1fr; gap: 8px 16px; margin: 0; }
    dt { color: var(--ink-soft); }
    dd { margin: 0; font-weight: 500; }
    .timeline { list-style: none; margin: 0; padding: 0 0 0 16px; border-left: 2px solid var(--line); }
    .timeline li { position: relative; padding: 0 0 18px 16px; }
    .timeline li::before { content: ''; position: absolute; left: -23px; top: 5px; width: 10px; height: 10px; border-radius: 50%; background: var(--teal); border: 2px solid var(--surface); }
    .when { font-size: 12px; color: var(--ink-soft); }
    .who { font-size: 13px; color: var(--ink-soft); }
    .comment { margin-top: 4px; font-size: 14px; background: #f5f7fa; padding: 6px 10px; border-radius: 6px; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } }
  `],
})
export class TicketDetailComponent implements OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(TicketService);
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private sanitizer = inject(DomSanitizer);
  private destroyRef = inject(DestroyRef);

  ticket = signal<Ticket | null>(null);
  history = signal<TicketHistory[]>([]);
  photoUrl = signal<SafeUrl | null>(null);
  busy = signal(false);
  label = statusLabel;
  private objectUrl: string | null = null;

  private me = computed(() => this.auth.user());

  canAssign = computed(() => {
    const t = this.ticket();
    return !!t && this.me()?.role === 'ADMIN' && ['NEW', 'ASSIGNED', 'IN_PROGRESS'].includes(t.status);
  });
  canStart = computed(() => {
    const t = this.ticket();
    const u = this.me();
    return !!t && !!u && u.role === 'TECHNICIAN' && t.assignedToId === u.id && t.status === 'ASSIGNED';
  });
  canResolve = computed(() => {
    const t = this.ticket();
    const u = this.me();
    return !!t && !!u && u.role === 'TECHNICIAN' && t.assignedToId === u.id && t.status === 'IN_PROGRESS';
  });
  canValidate = computed(() => {
    const t = this.ticket();
    const u = this.me();
    return !!t && !!u && t.status === 'RESOLVED' && (u.role === 'ADMIN' || (u.role === 'STUDENT' && t.reporterId === u.id));
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((pm) => {
      const id = Number(pm.get('id'));
      if (Number.isFinite(id)) this.load(id);
    });
  }

  ngOnDestroy(): void {
    this.releasePhoto();
  }

  private load(id: number): void {
    this.busy.set(true);
    forkJoin({ t: this.svc.get(id), h: this.svc.history(id) }).subscribe({
      next: ({ t, h }) => {
        this.ticket.set(t);
        this.history.set(h);
        this.busy.set(false);
        this.loadPhoto(t);
      },
      error: () => {
        this.busy.set(false);
        this.router.navigate(['/tickets']);
      },
    });
  }

  private loadPhoto(t: Ticket): void {
    this.releasePhoto();
    if (!t.photoFilename) return;
    this.svc.photo(t.photoFilename).subscribe({
      next: (blob) => {
        this.objectUrl = URL.createObjectURL(blob);
        this.photoUrl.set(this.sanitizer.bypassSecurityTrustUrl(this.objectUrl));
      },
      error: () => this.photoUrl.set(null),
    });
  }

  private releasePhoto(): void {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = null;
    this.photoUrl.set(null);
  }

  assign(): void {
    const t = this.ticket();
    if (!t) return;
    this.dialog
      .open<AssignDialogComponent, Ticket, AssignResult>(AssignDialogComponent, { data: t })
      .afterClosed()
      .subscribe((r) => {
        if (r) this.run(this.svc.assign(t.id, r.technicianId, r.priority), 'Signalement affecté.');
      });
  }

  start(): void {
    const t = this.ticket();
    if (t) this.run(this.svc.start(t.id), 'Intervention démarrée.');
  }

  resolve(): void {
    const t = this.ticket();
    if (!t) return;
    this.askNote({ title: 'Marquer comme résolu', label: 'Travaux effectués', required: true, confirmLabel: 'Marquer comme résolu' }).subscribe(
      (r) => {
        if (r) this.run(this.svc.resolve(t.id, r.note), 'Réparation déclarée terminée.');
      }
    );
  }

  validate(approved: boolean): void {
    const t = this.ticket();
    if (!t) return;
    const data: NoteDialogData = approved
      ? { title: 'Valider la réparation', label: 'Commentaire (facultatif)', required: false, confirmLabel: 'Valider' }
      : { title: 'Refuser la réparation', label: 'Motif du refus', required: true, confirmLabel: 'Refuser', hint: 'Le technicien sera notifié et reprendra l\'intervention.' };
    this.askNote(data).subscribe((r) => {
      if (r) this.run(this.svc.validate(t.id, approved, r.note), approved ? 'Réparation validée, signalement clôturé.' : 'Réparation refusée.');
    });
  }

  private askNote(data: NoteDialogData) {
    return this.dialog.open<NoteDialogComponent, NoteDialogData, { note: string }>(NoteDialogComponent, { data }).afterClosed();
  }

  private run(action: Observable<Ticket>, message: string): void {
    this.busy.set(true);
    action.subscribe({
      next: (t) => {
        this.snack.open(message, 'OK', { duration: 3500 });
        this.load(t.id);
      },
      error: () => this.busy.set(false),
    });
  }
}
