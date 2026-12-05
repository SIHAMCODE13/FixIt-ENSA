import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { PRIORITY_LABELS, PRIORITY_ORDER } from '../../core/labels';
import { Priority, Ticket, User } from '../../core/models';
import { UserService } from '../../core/services/user.service';

export interface AssignResult {
  technicianId: number;
  priority: Priority;
}

@Component({
  selector: 'app-assign-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.assignedToId ? 'Réaffecter' : 'Affecter' }} le signalement #{{ data.id }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full">
          <mat-label>Technicien</mat-label>
          <mat-select formControlName="technicianId">
            @for (t of technicians(); track t.id) { <mat-option [value]="t.id">{{ t.fullName }}</mat-option> }
          </mat-select>
          @if (loaded() && technicians().length === 0) { <mat-hint>Aucun technicien actif. Créez-en un dans « Utilisateurs ».</mat-hint> }
          @if (form.controls.technicianId.touched && form.controls.technicianId.invalid) { <mat-error>Choisissez un technicien</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Priorité</mat-label>
          <mat-select formControlName="priority">
            @for (p of priorities; track p) { <mat-option [value]="p">{{ labels[p] }}</mat-option> }
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="ref.close()">Annuler</button>
      <button mat-flat-button color="primary" type="button" (click)="confirm()">Affecter</button>
    </mat-dialog-actions>
  `,
  styles: [`mat-dialog-content { min-width: min(400px, 80vw); }`],
})
export class AssignDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private users = inject(UserService);

  priorities = PRIORITY_ORDER;
  labels = PRIORITY_LABELS;
  technicians = signal<User[]>([]);
  loaded = signal(false);

  form = this.fb.group({
    technicianId: [null as number | null, Validators.required],
    priority: ['MEDIUM' as Priority, Validators.required],
  });

  constructor(public ref: MatDialogRef<AssignDialogComponent, AssignResult>, @Inject(MAT_DIALOG_DATA) public data: Ticket) {
    this.form.patchValue({ technicianId: data.assignedToId, priority: data.priority });
  }

  ngOnInit(): void {
    this.users.technicians().subscribe((t) => {
      this.technicians.set(t);
      this.loaded.set(true);
    });
  }

  confirm(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.ref.close({ technicianId: v.technicianId!, priority: v.priority! });
  }
}
