import { Component, Inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface NoteDialogData {
  title: string;
  label: string;
  required: boolean;
  confirmLabel: string;
  hint?: string;
}

@Component({
  selector: 'app-note-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      @if (data.hint) { <p class="muted">{{ data.hint }}</p> }
      <mat-form-field appearance="outline" class="full">
        <mat-label>{{ data.label }}</mat-label>
        <textarea matInput rows="4" maxlength="500" [formControl]="note"></textarea>
        <mat-hint align="end">{{ note.value?.length ?? 0 }} / 500</mat-hint>
        @if (note.hasError('required')) { <mat-error>Ce champ est obligatoire</mat-error> }
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="ref.close()">Annuler</button>
      <button mat-flat-button color="primary" type="button" (click)="confirm()">{{ data.confirmLabel }}</button>
    </mat-dialog-actions>
  `,
  styles: [`mat-dialog-content { min-width: min(420px, 80vw); } .muted { color: #5b6b7d; margin-top: 0; }`],
})
export class NoteDialogComponent {
  note = new FormControl('', { nonNullable: true });

  constructor(public ref: MatDialogRef<NoteDialogComponent, { note: string }>, @Inject(MAT_DIALOG_DATA) public data: NoteDialogData) {
    if (data.required) this.note.addValidators(Validators.required);
  }

  confirm(): void {
    this.note.markAsTouched();
    const value = this.note.value.trim();
    if (this.data.required && !value) {
      this.note.setErrors({ required: true });
      return;
    }
    this.ref.close({ note: value });
  }
}
