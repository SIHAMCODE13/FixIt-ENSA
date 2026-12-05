import { Component, Inject, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { PROFILE_LABELS, ROLE_LABELS } from '../../core/labels';
import { ProfileType, Role, User } from '../../core/models';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-user-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <h2 mat-dialog-title>{{ user ? 'Modifier le compte' : 'Nouveau compte' }}</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="form">
        <mat-form-field appearance="outline">
          <mat-label>Nom complet</mat-label>
          <input matInput formControlName="fullName">
          @if (form.controls.fullName.touched && form.controls.fullName.invalid) { <mat-error>Le nom est obligatoire</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Adresse email</mat-label>
          <input matInput type="email" formControlName="email">
          @if (form.controls.email.touched && form.controls.email.invalid) { <mat-error>Email valide requis</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>{{ user ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe' }}</mat-label>
          <input matInput type="password" formControlName="password" autocomplete="new-password">
          @if (form.controls.password.touched && form.controls.password.invalid) { <mat-error>6 caractères minimum</mat-error> }
        </mat-form-field>
        <div class="two">
          <mat-form-field appearance="outline">
            <mat-label>Rôle</mat-label>
            <mat-select formControlName="role">
              @for (r of roles; track r) { <mat-option [value]="r">{{ roleLabels[r] }}</mat-option> }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Profil</mat-label>
            <mat-select formControlName="profileType">
              @for (p of profiles; track p) { <mat-option [value]="p">{{ profileLabels[p] }}</mat-option> }
            </mat-select>
          </mat-form-field>
        </div>
        <mat-form-field appearance="outline">
          <mat-label>Téléphone</mat-label>
          <input matInput formControlName="phone">
        </mat-form-field>
        @if (user) {
          <mat-slide-toggle formControlName="active">Compte actif</mat-slide-toggle>
        }
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="ref.close()">Annuler</button>
      <button mat-flat-button color="primary" type="button" (click)="save()" [disabled]="saving()">
        @if (saving()) { <mat-spinner diameter="20" /> } @else { Enregistrer }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .form { display: flex; flex-direction: column; min-width: min(460px, 78vw); }
    .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 480px) { .two { grid-template-columns: 1fr; } }
  `],
})
export class UserDialogComponent {
  private fb = inject(FormBuilder);
  private users = inject(UserService);

  roles: Role[] = ['ADMIN', 'TECHNICIAN', 'STUDENT'];
  profiles: ProfileType[] = ['STUDENT', 'TEACHER', 'STAFF'];
  roleLabels = ROLE_LABELS;
  profileLabels = PROFILE_LABELS;
  saving = signal(false);

  form = this.fb.group({
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    role: ['STUDENT' as Role, Validators.required],
    profileType: ['STUDENT' as ProfileType, Validators.required],
    phone: [''],
    active: [true],
  });

  constructor(public ref: MatDialogRef<UserDialogComponent, boolean>, @Inject(MAT_DIALOG_DATA) public user: User | null) {
    if (user) {
      this.form.patchValue({
        fullName: user.fullName, email: user.email, role: user.role,
        profileType: user.profileType, phone: user.phone ?? '', active: user.active,
      });
      this.form.controls.email.disable();
      this.form.controls.password.addValidators(Validators.minLength(6));
    } else {
      this.form.controls.password.addValidators([Validators.required, Validators.minLength(6)]);
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    const request = this.user
      ? this.users.update(this.user.id, {
          fullName: v.fullName!.trim(), role: v.role!, profileType: v.profileType!,
          phone: v.phone?.trim() || null, active: v.active ?? true, password: v.password || null,
        })
      : this.users.create({
          fullName: v.fullName!.trim(), email: v.email!.trim(), password: v.password,
          role: v.role!, profileType: v.profileType!, phone: v.phone?.trim() || null,
        });
    request.subscribe({
      next: () => this.ref.close(true),
      error: () => this.saving.set(false),
    });
  }
}
