import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
import { debounceTime } from 'rxjs';
import { PRIORITY_LABELS, PRIORITY_ORDER, STATUS_LABELS, STATUS_ORDER } from '../../core/labels';
import { Building, Category, Ticket } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ReferenceService } from '../../core/services/reference.service';
import { TicketService } from '../../core/services/ticket.service';
import { PriorityChipComponent, StatusChipComponent } from '../../shared/chips.component';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink, DatePipe,
    MatTableModule, MatSortModule, MatPaginatorModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressBarModule, StatusChipComponent, PriorityChipComponent,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>{{ title() }}</h1>
          <p>{{ total() }} résultat(s)</p>
        </div>
        @if (canCreate()) {
          <a mat-flat-button color="primary" routerLink="/tickets/new"><mat-icon>add</mat-icon> Nouveau signalement</a>
        }
      </div>

      <form class="panel filters" [formGroup]="filters">
        <mat-form-field appearance="outline" class="grow">
          <mat-label>Rechercher (titre, description ou n°)</mat-label>
          <input matInput formControlName="q">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Statut</mat-label>
          <mat-select formControlName="status">
            <mat-option value="">Tous</mat-option>
            @for (s of statuses; track s) { <mat-option [value]="s">{{ statusLabels[s] }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Priorité</mat-label>
          <mat-select formControlName="priority">
            <mat-option value="">Toutes</mat-option>
            @for (p of priorities; track p) { <mat-option [value]="p">{{ priorityLabels[p] }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Catégorie</mat-label>
          <mat-select formControlName="category">
            <mat-option [value]="null">Toutes</mat-option>
            @for (c of categories(); track c.id) { <mat-option [value]="c.id">{{ c.name }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Bâtiment</mat-label>
          <mat-select formControlName="building">
            <mat-option [value]="null">Tous</mat-option>
            @for (b of buildings(); track b.id) { <mat-option [value]="b.id">{{ b.name }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <button mat-button type="button" (click)="reset()"><mat-icon>filter_alt_off</mat-icon> Réinitialiser</button>
      </form>

      <div class="panel list">
        @if (loading()) { <mat-progress-bar mode="indeterminate" /> }
        <div class="table-wrap">
          <table mat-table [dataSource]="data()" matSort matSortActive="createdAt" matSortDirection="desc" (matSortChange)="onSort($event)">
            <ng-container matColumnDef="id">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>N°</th>
              <td mat-cell *matCellDef="let t">#{{ t.id }}</td>
            </ng-container>
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Problème</th>
              <td mat-cell *matCellDef="let t"><strong>{{ t.title }}</strong><div class="muted small">{{ t.categoryName }}</div></td>
            </ng-container>
            <ng-container matColumnDef="location">
              <th mat-header-cell *matHeaderCellDef>Lieu</th>
              <td mat-cell *matCellDef="let t">{{ t.buildingName }}<div class="muted small">{{ t.roomName }}</div></td>
            </ng-container>
            <ng-container matColumnDef="priority">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Priorité</th>
              <td mat-cell *matCellDef="let t"><app-priority-chip [priority]="t.priority" /></td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Statut</th>
              <td mat-cell *matCellDef="let t"><app-status-chip [status]="t.status" /></td>
            </ng-container>
            <ng-container matColumnDef="assignedTo">
              <th mat-header-cell *matHeaderCellDef>Technicien</th>
              <td mat-cell *matCellDef="let t">{{ t.assignedToName || '—' }}</td>
            </ng-container>
            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Créé le</th>
              <td mat-cell *matCellDef="let t">{{ t.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns" class="clickable-row" tabindex="0"
                (click)="open(row)" (keydown.enter)="open(row)"></tr>
          </table>
        </div>

        @if (!loading() && data().length === 0) {
          <div class="empty">
            <mat-icon>inbox</mat-icon>
            <p>Aucun signalement ne correspond à ces critères.</p>
          </div>
        }

        <mat-paginator [length]="total()" [pageSize]="size" [pageIndex]="page" [pageSizeOptions]="[5, 10, 25, 50]"
                       showFirstLastButtons (page)="onPage($event)" />
      </div>
    </div>
  `,
  styles: [`
    .filters { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 16px; padding-bottom: 4px; }
    .filters mat-form-field { width: 170px; }
    .filters .grow { flex: 1 1 260px; }
    .list { padding: 0; overflow: hidden; }
    .small { font-size: 12px; }
    td.mat-mdc-cell { padding-top: 10px; padding-bottom: 10px; }
  `],
})
export class TicketListComponent implements OnInit {
  private svc = inject(TicketService);
  private refs = inject(ReferenceService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  columns = ['id', 'title', 'location', 'priority', 'status', 'assignedTo', 'createdAt'];
  statuses = STATUS_ORDER;
  statusLabels = STATUS_LABELS;
  priorities = PRIORITY_ORDER;
  priorityLabels = PRIORITY_LABELS;

  data = signal<Ticket[]>([]);
  total = signal(0);
  loading = signal(false);
  categories = signal<Category[]>([]);
  buildings = signal<Building[]>([]);

  page = 0;
  size = 10;
  sortBy = 'createdAt';
  direction: 'asc' | 'desc' = 'desc';

  filters = this.fb.group({
    q: [''],
    status: [''],
    priority: [''],
    category: [null as number | null],
    building: [null as number | null],
  });

  title(): string {
    const role = this.auth.user()?.role;
    return role === 'ADMIN' ? 'Tous les signalements' : role === 'TECHNICIAN' ? 'Mes interventions' : 'Mes signalements';
  }

  canCreate(): boolean {
    return this.auth.hasRole('ADMIN', 'STUDENT');
  }

  ngOnInit(): void {
    this.refs.categories().subscribe((c) => this.categories.set(c));
    this.refs.buildings().subscribe((b) => this.buildings.set(b));
    this.filters.valueChanges.pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.page = 0;
      this.load();
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const f = this.filters.getRawValue();
    this.svc
      .list({ ...f, page: this.page, size: this.size, sortBy: this.sortBy, direction: this.direction })
      .subscribe({
        next: (p) => {
          this.data.set(p.content);
          this.total.set(p.totalElements);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  onPage(e: PageEvent): void {
    this.page = e.pageIndex;
    this.size = e.pageSize;
    this.load();
  }

  onSort(s: Sort): void {
    this.sortBy = s.direction ? s.active : 'createdAt';
    this.direction = s.direction || 'desc';
    this.page = 0;
    this.load();
  }

  reset(): void {
    this.filters.reset({ q: '', status: '', priority: '', category: null, building: null });
  }

  open(t: Ticket): void {
    this.router.navigate(['/tickets', t.id]);
  }
}
