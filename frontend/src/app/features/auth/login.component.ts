
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <main class="login-page">

      <!-- Décoration de fond -->
      <div class="background-glow glow-one"></div>
      <div class="background-glow glow-two"></div>

      <div class="login-layout">

        <!-- Partie présentation -->
        <section class="intro">

          <div class="brand">
            <div class="brand-logo">
              <svg viewBox="0 0 48 48" fill="none"
                   xmlns="http://www.w3.org/2000/svg">
                <rect width="48" height="48" rx="15" fill="white"
                      fill-opacity="0.13"/>
                <path d="M12 25L20 33L36 15"
                      stroke="white" stroke-width="4"
                      stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M24 8V13M40 24H35M24 40V35M8 24H13"
                      stroke="#69D6FF" stroke-width="2.5"
                      stroke-linecap="round"/>
              </svg>
            </div>

            <div class="brand-name">
              <span>FixIt</span>
              <small>ENSA FÈS</small>
            </div>
          </div>

          <div class="intro-content">
            <div class="eyebrow">
              <span class="status-dot"></span>
              PLATEFORME DE MAINTENANCE
            </div>

            <h1>
              Un problème ?
              <span>On s'en occupe.</span>
            </h1>

            <p class="intro-description">
              Signalez les problèmes de maintenance, suivez leur traitement
              et participez à l'amélioration de votre environnement
              universitaire.
            </p>

            <div class="features">

              <div class="feature">
                <div class="feature-icon">
                  <mat-icon>report_problem</mat-icon>
                </div>
                <div>
                  <strong>Signalement simplifié</strong>
                  <p>Déclarez rapidement un problème.</p>
                </div>
              </div>

              <div class="feature">
                <div class="feature-icon">
                  <mat-icon>track_changes</mat-icon>
                </div>
                <div>
                  <strong>Suivi en temps réel</strong>
                  <p>Consultez l'évolution de vos demandes.</p>
                </div>
              </div>

              <div class="feature">
                <div class="feature-icon">
                  <mat-icon>engineering</mat-icon>
                </div>
                <div>
                  <strong>Maintenance organisée</strong>
                  <p>Une meilleure coordination des équipes.</p>
                </div>
              </div>

            </div>
          </div>

          <div class="intro-footer">
            <span>École Nationale des Sciences Appliquées</span>
            <span>Fès · Maroc</span>
          </div>

        </section>

        <!-- Partie connexion -->
        <section class="form-section">

          <div class="login-card">

            <div class="mobile-brand">
              <div class="mobile-logo">
                <mat-icon>build_circle</mat-icon>
              </div>
              <span>FixIt <small>ENSA FÈS</small></span>
            </div>

            <div class="card-heading">
              <div class="welcome-label">ESPACE UTILISATEUR</div>
              <h2>Bienvenue !</h2>
              <p>Connectez-vous pour accéder à votre espace.</p>
            </div>

            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>

              <mat-form-field appearance="outline" class="full">
                <mat-label>Adresse email</mat-label>
                <mat-icon matPrefix>mail_outline</mat-icon>
                <input
                  matInput
                  type="email"
                  formControlName="email"
                  autocomplete="username"
                  placeholder="exemple@ensaf.ac.ma">

                @if (form.controls.email.touched &&
                     form.controls.email.invalid) {
                  <mat-error>Veuillez saisir une adresse email valide.</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline" class="full">
                <mat-label>Mot de passe</mat-label>
                <mat-icon matPrefix>lock_outline</mat-icon>

                <input
                  matInput
                  [type]="show() ? 'text' : 'password'"
                  formControlName="password"
                  autocomplete="current-password"
                  placeholder="Votre mot de passe">

                <button
                  mat-icon-button
                  matSuffix
                  type="button"
                  (click)="show.set(!show())"
                  [attr.aria-label]="show() ? 'Masquer le mot de passe' : 'Afficher le mot de passe'">
                  <mat-icon>
                    {{ show() ? 'visibility_off' : 'visibility' }}
                  </mat-icon>
                </button>

                @if (form.controls.password.touched &&
                     form.controls.password.invalid) {
                  <mat-error>Veuillez saisir votre mot de passe.</mat-error>
                }
              </mat-form-field>

              <button
                mat-flat-button
                class="full submit-button"
                type="submit"
                [disabled]="loading()">

                @if (loading()) {
                  <mat-spinner diameter="21"></mat-spinner>
                } @else {
                  <span>Se connecter</span>
                  <mat-icon>arrow_forward</mat-icon>
                }
              </button>

            </form>

            <div class="register-link">
              Vous n'avez pas encore de compte ?
              <a routerLink="/register">Créer un compte</a>
            </div>

            <div class="separator">
              <span></span>
              <small>ACCÈS DE DÉMONSTRATION</small>
              <span></span>
            </div>

           
<details class="demo">
  <summary>
    <mat-icon>manage_accounts</mat-icon>
    Consulter les comptes de test
    <mat-icon class="arrow">expand_more</mat-icon>
  </summary>

  <div class="demo-list">

    <div>
      <span class="role admin">Admin</span>
      <code>admin&#64;ensaf.ac.ma</code>
      <small>Admin&#64;123</small>
    </div>

    <div>
      <span class="role tech">Technicien</span>
      <code>tech1&#64;ensaf.ac.ma</code>
      <small>Tech&#64;123</small>
    </div>

    <div>
      <span class="role student">Étudiant</span>
      <code>student1&#64;ensaf.ac.ma</code>
      <small>Student&#64;123</small>
    </div>

    <div>
      <span class="role teacher">Enseignant</span>
      <code>teacher1&#64;ensaf.ac.ma</code>
      <small>Student&#64;123</small>
    </div>

  </div>
</details>


          </div>

          <p class="security-note">
            <mat-icon>verified_user</mat-icon>
            Connexion sécurisée · FixIt ENSA
          </p>

        </section>

      </div>
    </main>
  `,

  styles: [`
    :host {
      display: block;
      min-height: 100%;
      font-family: 'Inter', 'Roboto', sans-serif;
    }

    * {
      box-sizing: border-box;
    }

    .login-page {
      min-height: 100svh;
      position: relative;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #f3f6fb;
      color: #17243b;
    }

    .background-glow {
      position: absolute;
      border-radius: 50%;
      filter: blur(2px);
      pointer-events: none;
    }

    .glow-one {
      width: 430px;
      height: 430px;
      background: #dceaff;
      top: -230px;
      right: -80px;
    }

    .glow-two {
      width: 360px;
      height: 360px;
      background: #e4eaff;
      bottom: -230px;
      left: -100px;
    }

    .login-layout {
      position: relative;
      z-index: 1;
      width: min(1120px, 100%);
      min-height: 650px;
      display: grid;
      grid-template-columns: 1fr 0.95fr;
      overflow: hidden;
      border-radius: 25px;
      background: white;
      box-shadow: 0 24px 75px rgba(30, 51, 86, 0.12);
    }

    /* Présentation */

    .intro {
      background:
        radial-gradient(circle at 85% 15%, rgba(52, 137, 255, .25), transparent 35%),
        linear-gradient(145deg, #101f3e, #142f58 65%, #174577);
      color: white;
      padding: 38px 48px 25px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 13px;
    }

    .brand-logo {
      width: 55px;
      height: 55px;
      display: grid;
      place-items: center;
      border: 1px solid rgba(255,255,255,.2);
      border-radius: 17px;
      background: rgba(255,255,255,.10);
    }

    .brand-logo svg {
      width: 48px;
      height: 48px;
    }

    .brand-name {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }

    .brand-name span {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -1px;
    }

    .brand-name small {
      color: #8fc9ff;
      font-size: 10px;
      letter-spacing: 3px;
      font-weight: 700;
      margin-top: 5px;
    }

    .intro-content {
      max-width: 440px;
      margin: 30px 0;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      color: #a9d5ff;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1.7px;
      margin-bottom: 22px;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #4ee0b2;
      box-shadow: 0 0 12px rgba(78,224,178,.7);
    }

    .intro h1 {
      font-size: clamp(35px, 3.4vw, 47px);
      line-height: 1.12;
      letter-spacing: -1.8px;
      font-weight: 800;
      margin: 0 0 18px;
      color: #fff;
    }

    .intro h1 span {
      display: block;
      color: #6cc6ff;
    }

    .intro-description {
      color: #bdcce0;
      font-size: 14px;
      line-height: 1.8;
      max-width: 390px;
      margin: 0;
    }

    .features {
      display: grid;
      gap: 17px;
      margin-top: 34px;
    }

    .feature {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .feature-icon {
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      border-radius: 13px;
      display: grid;
      place-items: center;
      background: rgba(255,255,255,.10);
      color: #7dd0ff;
    }

    .feature-icon mat-icon {
      font-size: 21px;
      width: 21px;
      height: 21px;
    }

    .feature strong {
      font-size: 13px;
      font-weight: 700;
    }

    .feature p {
      color: #aebfd5;
      font-size: 11px;
      margin: 4px 0 0;
    }

    .intro-footer {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      color: #94aac5;
      font-size: 10px;
      border-top: 1px solid rgba(255,255,255,.13);
      padding-top: 17px;
    }

    /* Formulaire */

    .form-section {
      background: #fff;
      padding: 35px clamp(25px, 4vw, 55px);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
    }

    .login-card {
      width: 100%;
      max-width: 390px;
    }

    .mobile-brand {
      display: none;
    }

    .welcome-label {
      color: #347de0;
      font-size: 10px;
      letter-spacing: 1.7px;
      font-weight: 800;
      margin-bottom: 10px;
    }

    .card-heading h2 {
      font-size: 30px;
      letter-spacing: -1px;
      color: #17243b;
      font-weight: 800;
      margin: 0 0 8px;
    }

    .card-heading p {
      color: #7b8799;
      font-size: 13px;
      margin: 0 0 27px;
    }

    .full {
      width: 100%;
    }

    mat-form-field {
      margin-bottom: 8px;
    }

    mat-form-field mat-icon[matPrefix] {
      color: #8493a8;
      margin-right: 8px;
    }

    .submit-button {
      height: 49px;
      border-radius: 11px;
      background: linear-gradient(100deg, #2563d9, #3189ed);
      color: white;
      font-size: 14px;
      font-weight: 700;
      margin-top: 8px;
      box-shadow: 0 7px 17px rgba(37, 99, 217, .20);
    }

    .submit-button mat-icon {
      margin-left: 10px;
      vertical-align: middle;
    }

    .submit-button:hover:not(:disabled) {
      filter: brightness(1.07);
      transform: translateY(-1px);
    }

    .register-link {
      text-align: center;
      font-size: 12px;
      color: #8490a1;
      margin: 19px 0 23px;
    }

    .register-link a {
      color: #286ed7;
      font-weight: 700;
      text-decoration: none;
      margin-left: 3px;
    }

    .register-link a:hover {
      text-decoration: underline;
    }

    .separator {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 15px;
    }

    .separator span {
      height: 1px;
      background: #e9edf3;
      flex: 1;
    }

    .separator small {
      color: #9aa5b4;
      font-size: 9px;
      letter-spacing: 1px;
      white-space: nowrap;
      font-weight: 700;
    }

    .demo {
      border: 1px solid #e9eef5;
      border-radius: 12px;
      overflow: hidden;
      background: #fbfcfe;
    }

    .demo summary {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 13px;
      color: #52647d;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      list-style: none;
    }

    .demo summary::-webkit-details-marker {
      display: none;
    }

    .demo summary mat-icon {
      color: #4788e5;
      font-size: 19px;
      width: 19px;
      height: 19px;
    }

    .demo summary .arrow {
      margin-left: auto;
    }

    .demo[open] summary {
      border-bottom: 1px solid #e9eef5;
    }

    .demo-list {
      padding: 5px 13px;
    }

    .demo-list > div {
      display: grid;
      grid-template-columns: 85px 1fr auto;
      align-items: center;
      gap: 7px;
      padding: 9px 0;
      border-bottom: 1px solid #eef1f5;
    }

    .demo-list > div:last-child {
      border-bottom: none;
    }

    .role {
      font-size: 9px;
      font-weight: 700;
      padding: 5px 7px;
      border-radius: 5px;
      width: fit-content;
    }

    .admin { background: #f0eaff; color: #8052c9; }
    .tech { background: #e5f2ff; color: #2675c7; }
    .student { background: #e5f8ef; color: #24895a; }
    .teacher { background: #fff1df; color: #bd7825; }

    .demo-list code {
      color: #526078;
      font-size: 10px;
      overflow-wrap: anywhere;
    }

    .demo-list small {
      color: #8491a2;
      font-size: 9px;
    }

    .security-note {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      margin: 18px 0 0;
      color: #9aa6b6;
      font-size: 10px;
    }

    .security-note mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
      color: #39a982;
    }

    /* Écrans compacts et mobiles */

    @media (max-width: 850px) {
      .login-page {
        padding: 18px;
      }

      .login-layout {
        grid-template-columns: 0.9fr 1.1fr;
      }

      .intro {
        padding: 30px 25px 22px;
      }

      .form-section {
        padding: 28px 25px;
      }

      .intro h1 {
        font-size: 34px;
      }

      .features {
        gap: 13px;
      }
    }

    @media (max-width: 650px) {
      .login-page {
        padding: 0;
        align-items: flex-start;
        overflow: auto;
      }

      .login-layout {
        display: flex;
        flex-direction: column;
        min-height: 100svh;
        border-radius: 0;
        box-shadow: none;
      }

      .intro {
        padding: 23px 25px 20px;
      }

      .brand {
        display: none;
      }

      .intro-content {
        margin: 8px 0 15px;
      }

      .eyebrow {
        margin-bottom: 13px;
      }

      .intro h1 {
        font-size: 30px;
        margin-bottom: 10px;
      }

      .intro-description {
        font-size: 12px;
        line-height: 1.6;
      }

      .features {
        display: none;
      }

      .intro-footer {
        padding-top: 12px;
      }

      .form-section {
        padding: 26px 23px;
      }

      .mobile-brand {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 25px;
        color: #1c3760;
        font-size: 20px;
        font-weight: 800;
      }

      .mobile-brand small {
        display: block;
        font-size: 9px;
        letter-spacing: 2px;
        color: #4386e4;
      }

      .mobile-logo {
        width: 39px;
        height: 39px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        background: #e9f2ff;
        color: #286ed7;
      }

      .card-heading h2 {
        font-size: 27px;
      }

      .login-card {
        max-width: 430px;
      }
    }

    /* Optimisation des écrans avec peu de hauteur */
    @media (min-width: 651px) and (max-height: 760px) {
      .login-page {
        padding: 12px;
      }

      .login-layout {
        min-height: 0;
      }

      .intro {
        padding-top: 25px;
        padding-bottom: 18px;
      }

      .intro-content {
        margin: 18px 0;
      }

      .intro h1 {
        font-size: 35px;
      }

      .features {
        gap: 11px;
        margin-top: 20px;
      }

      .feature-icon {
        width: 36px;
        height: 36px;
      }

      .form-section {
        padding-top: 18px;
        padding-bottom: 18px;
      }

      .card-heading p {
        margin-bottom: 17px;
      }

      mat-form-field {
        margin-bottom: 2px;
      }

      .register-link {
        margin: 12px 0 15px;
      }

      .security-note {
        margin-top: 12px;
      }
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  show = signal(false);
  loading = signal(false);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    const { email, password } = this.form.getRawValue();

    this.auth.login(email.trim(), password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => this.loading.set(false),
    });
  }
}
