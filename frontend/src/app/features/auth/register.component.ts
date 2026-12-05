import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { ProfileType } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <div class="wrap">
      <section class="card">
        <h2>Créer un compte</h2>
        <p class="muted">Réservé aux étudiants et enseignants de l'ENSA Fès.</p>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <mat-form-field appearance="outline" class="full">
            <mat-label>Nom complet</mat-label>
            <input matInput formControlName="fullName" autocomplete="name">
            @if (form.controls.fullName.touched && form.controls.fullName.invalid) { <mat-error>Le nom est obligatoire</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Adresse email</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email">
            @if (form.controls.email.touched && form.controls.email.invalid) { <mat-error>Email valide requis</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Vous êtes</mat-label>
            <mat-select formControlName="profileType">
              <mat-option value="STUDENT">Étudiant</mat-option>
              <mat-option value="TEACHER">Enseignant</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Téléphone (facultatif)</mat-label>
            <input matInput formControlName="phone" autocomplete="tel">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full">
            <mat-label>Mot de passe</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password">
            <mat-hint>6 caractères minimum</mat-hint>
            @if (form.controls.password.touched && form.controls.password.invalid) { <mat-error>6 caractères minimum</mat-error> }
          </mat-form-field>

          <button mat-flat-button color="primary" class="full submit" type="submit" [disabled]="loading()">
            @if (loading()) { <mat-spinner diameter="20" /> } @else { Créer mon compte }
          </button>
        </form>
        <p class="alt">Déjà inscrit ? <a routerLink="/login">Se connecter</a></p>
      </section>
    </div>
  `,
  styles: [`
    .wrap { min-height: 100vh; display: flex; background: var(--ink); padding: 16px; }
    .card { background: var(--surface); margin: auto; padding: 32px; border-radius: 12px; width: min(460px, 100%); }
    .card h2 { font-size: 1.4rem; }
    .muted { color: var(--ink-soft); margin: 4px 0 20px; }
    .submit { height: 48px; margin-top: 12px; }
    .alt { text-align: center; margin: 18px 0 0; }
  `],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    profileType: ['STUDENT' as ProfileType, Validators.required],
    phone: [''],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const v = this.form.getRawValue();
    this.auth
      .register({ fullName: v.fullName.trim(), email: v.email.trim(), password: v.password, phone: v.phone.trim() || null, profileType: v.profileType })
      .subscribe({
        next: () => this.router.navigate(['/dashboard']),
        error: () => this.loading.set(false),
      });
  }
}
