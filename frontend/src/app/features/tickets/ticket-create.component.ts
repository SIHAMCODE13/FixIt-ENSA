import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { PRIORITY_LABELS, PRIORITY_ORDER } from '../../core/labels';
import { Building, Category, Priority, Room } from '../../core/models';
import { ReferenceService } from '../../core/services/reference.service';
import { TicketService } from '../../core/services/ticket.service';

const MAX_PHOTO = 5 * 1024 * 1024;

@Component({
  selector: 'app-ticket-create',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule,
  ],
  template: `
    <div class="page narrow">
      <div class="page-header">
        <div>
          <h1>Nouveau signalement</h1>
          <p>Décrivez le problème pour que l'équipe technique puisse intervenir rapidement.</p>
        </div>
      </div>

      <form class="panel" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Titre</mat-label>
          <input matInput formControlName="title" maxlength="150" placeholder="Ex. : Prise électrique défectueuse">
          @if (form.controls.title.touched && form.controls.title.invalid) { <mat-error>Le titre est obligatoire</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Description</mat-label>
          <textarea matInput rows="5" formControlName="description" maxlength="4000"></textarea>
          @if (form.controls.description.touched && form.controls.description.invalid) { <mat-error>La description est obligatoire</mat-error> }
        </mat-form-field>

        <div class="grid">
          <mat-form-field appearance="outline">
            <mat-label>Catégorie</mat-label>
            <mat-select formControlName="categoryId">
              @for (c of categories(); track c.id) { <mat-option [value]="c.id">{{ c.name }}</mat-option> }
            </mat-select>
            @if (form.controls.categoryId.touched && form.controls.categoryId.invalid) { <mat-error>Choisissez une catégorie</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Priorité</mat-label>
            <mat-select formControlName="priority">
              @for (p of priorities; track p) { <mat-option [value]="p">{{ priorityLabels[p] }}</mat-option> }
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Bâtiment</mat-label>
            <mat-select formControlName="buildingId" (selectionChange)="onBuilding($event.value)">
              @for (b of buildings(); track b.id) { <mat-option [value]="b.id">{{ b.name }}</mat-option> }
            </mat-select>
            @if (form.controls.buildingId.touched && form.controls.buildingId.invalid) { <mat-error>Choisissez un bâtiment</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Salle</mat-label>
            <mat-select formControlName="roomId">
              @for (r of rooms(); track r.id) { <mat-option [value]="r.id">{{ r.name }}</mat-option> }
            </mat-select>
            @if (!form.controls.buildingId.value) { <mat-hint>Choisissez d'abord un bâtiment</mat-hint> }
            @if (form.controls.roomId.touched && form.controls.roomId.invalid) { <mat-error>Choisissez une salle</mat-error> }
          </mat-form-field>
        </div>

        <div class="photo">
          <input #file type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden (change)="onFile($event)">
          <button mat-stroked-button type="button" (click)="file.click()"><mat-icon>photo_camera</mat-icon> {{ photo ? 'Changer la photo' : 'Ajouter une photo' }}</button>
          @if (photo) {
            <button mat-button type="button" (click)="removePhoto(file)">Retirer</button>
          }
          <span class="muted">JPEG, PNG, WEBP ou GIF — 5 Mo maximum</span>
        </div>
        @if (preview()) {
          <img class="preview" [src]="preview()" alt="Aperçu de la photo sélectionnée">
        }

        <div class="actions">
          <a mat-button routerLink="/tickets">Annuler</a>
          <button mat-flat-button color="primary" type="submit" [disabled]="loading()">
            @if (loading()) { <mat-spinner diameter="20" /> } @else { Envoyer le signalement }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .narrow { max-width: 820px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); column-gap: 16px; }
    .photo { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 4px 0 12px; }
    .preview { display: block; max-width: 100%; max-height: 280px; border-radius: 8px; border: 1px solid var(--line); margin-bottom: 12px; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
  `],
})
export class TicketCreateComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private refs = inject(ReferenceService);
  private svc = inject(TicketService);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  priorities = PRIORITY_ORDER;
  priorityLabels = PRIORITY_LABELS;
  categories = signal<Category[]>([]);
  buildings = signal<Building[]>([]);
  rooms = signal<Room[]>([]);
  preview = signal<string | null>(null);
  loading = signal(false);
  photo: File | null = null;

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', [Validators.required, Validators.maxLength(4000)]],
    categoryId: [null as number | null, Validators.required],
    buildingId: [null as number | null, Validators.required],
    roomId: [null as number | null, Validators.required],
    priority: ['MEDIUM' as Priority],
  });

  ngOnInit(): void {
    this.refs.categories().subscribe((c) => this.categories.set(c));
    this.refs.buildings().subscribe((b) => this.buildings.set(b));
  }

  ngOnDestroy(): void {
    this.revokePreview();
  }

  onBuilding(buildingId: number): void {
    this.form.controls.roomId.reset(null);
    this.rooms.set([]);
    if (buildingId) this.refs.rooms(buildingId).subscribe((r) => this.rooms.set(r));
  }

  onFile(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.snack.open('Le fichier doit être une image.', 'Fermer', { duration: 4000 });
      input.value = '';
      return;
    }
    if (file.size > MAX_PHOTO) {
      this.snack.open('La photo dépasse 5 Mo.', 'Fermer', { duration: 4000 });
      input.value = '';
      return;
    }
    this.revokePreview();
    this.photo = file;
    this.preview.set(URL.createObjectURL(file));
  }

  removePhoto(input: HTMLInputElement): void {
    input.value = '';
    this.photo = null;
    this.revokePreview();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const data = new FormData();
    data.append('title', v.title!.trim());
    data.append('description', v.description!.trim());
    data.append('categoryId', String(v.categoryId));
    data.append('buildingId', String(v.buildingId));
    data.append('roomId', String(v.roomId));
    data.append('priority', v.priority ?? 'MEDIUM');
    if (this.photo) data.append('photo', this.photo);

    this.loading.set(true);
    this.svc.create(data).subscribe({
      next: (t) => {
        this.snack.open(`Signalement #${t.id} envoyé.`, 'OK', { duration: 4000 });
        this.router.navigate(['/tickets', t.id]);
      },
      error: () => this.loading.set(false),
    });
  }

  private revokePreview(): void {
    const p = this.preview();
    if (p) URL.revokeObjectURL(p);
    this.preview.set(null);
  }
}
