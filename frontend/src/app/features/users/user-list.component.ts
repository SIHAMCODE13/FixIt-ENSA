import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { debounceTime } from 'rxjs';
import { PROFILE_LABELS, ROLE_LABELS } from '../../core/labels';
import { User } from '../../core/models';
import { UserService } from '../../core/services/user.service';
import { UserDialogComponent } from './user-dialog.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    ReactiveFormsModule, DatePipe, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule, MatProgressBarModule,
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Utilisateurs</h1>
          <p>{{ total() }} compte(s)</p>
        </div>
        <button mat-flat-button color="primary" type="button" (click)="edit(null)"><mat-icon>person_add</mat-icon> Nouveau compte</button>
      </div>

      <form class="panel filters" [formGroup]="filters">
        <mat-form-field appearance="outline" class="grow">
          <mat-label>Rechercher (nom ou email)</mat-label>
          <input matInput formControlName="q">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Rôle</mat-label>
          <mat-select formControlName="role">
            <mat-option value="">Tous</mat-option>
            <mat-option value="ADMIN">Administrateur</mat-option>
            <mat-option value="TECHNICIAN">Technicien</mat-option>
            <mat-option value="STUDENT">Demandeur</mat-option>
          </mat-select>
        </mat-form-field>
      </form>

      <div class="panel list">
        @if (loading()) { <mat-progress-bar mode="indeterminate" /> }
        <div class="table-wrap">
          <table mat-table [dataSource]="data()">
            <ng-container matColumnDef="fullName">
              <th mat-header-cell *matHeaderCellDef>Nom</th>
              <td mat-cell *matCellDef="let u"><strong>{{ u.fullName }}</strong><div class="muted small">{{ u.email }}</div></td>
            </ng-container>
            <ng-container matColumnDef="role">
              <th mat-header-cell *matHeaderCellDef>Rôle</th>
              <td mat-cell *matCellDef="let u">{{ roleLabels[u.role] }}</td>
            </ng-container>
            <ng-container matColumnDef="profileType">
              <th mat-header-cell *matHeaderCellDef>Profil</th>
              <td mat-cell *matCellDef="let u">{{ profileLabels[u.profileType] }}</td>
            </ng-container>
            <ng-container matColumnDef="active">
              <th mat-header-cell *matHeaderCellDef>Statut</th>
              <td mat-cell *matCellDef="let u"><span class="badge" [class.off]="!u.active">{{ u.active ? 'Actif' : 'Désactivé' }}</span></td>
            </ng-container>
            <ng-container matColumnDef="createdAt">
              <th mat-header-cell *matHeaderCellDef>Créé le</th>
              <td mat-cell *matCellDef="let u">{{ u.createdAt | date: 'dd/MM/yyyy' }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef></th>
              <td mat-cell *matCellDef="let u">
                <button mat-icon-button type="button" aria-label="Modifier" (click)="edit(u)"><mat-icon>edit</mat-icon></button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>
        </div>

        @if (!loading() && data().length === 0) {
          <div class="empty"><mat-icon>person_search</mat-icon><p>Aucun compte ne correspond à cette recherche.</p></div>
        }
        <mat-paginator [length]="total()" [pageSize]="size" [pageIndex]="page" [pageSizeOptions]="[5, 10, 25, 50]" showFirstLastButtons (page)="onPage($event)" />
      </div>
    </div>
  `,
  styles: [`
    .filters { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; padding-bottom: 4px; }
    .filters mat-form-field { width: 190px; }
    .filters .grow { flex: 1 1 260px; }
    .list { padding: 0; overflow: hidden; }
    .small { font-size: 12px; }
    .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #d9f3f1; color: #0a5f5d; }
    .badge.off { background: #e6e9ed; color: #3f4b59; }
  `],
})
export class UserListComponent implements OnInit {
  private svc = inject(UserService);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private destroyRef = inject(DestroyRef);

  columns = ['fullName', 'role', 'profileType', 'active', 'createdAt', 'actions'];
  roleLabels = ROLE_LABELS;
  profileLabels = PROFILE_LABELS;
  data = signal<User[]>([]);
  total = signal(0);
  loading = signal(false);
  page = 0;
  size = 10;
  filters = this.fb.nonNullable.group({ q: [''], role: [''] });

  ngOnInit(): void {
    this.filters.valueChanges.pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.page = 0;
      this.load();
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const f = this.filters.getRawValue();
    this.svc.list(f.q, f.role, this.page, this.size).subscribe({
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

  edit(user: User | null): void {
    this.dialog
      .open<UserDialogComponent, User | null, boolean>(UserDialogComponent, { data: user })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.snack.open(user ? 'Compte mis à jour.' : 'Compte créé.', 'OK', { duration: 3000 });
          this.load();
        }
      });
  }
}
