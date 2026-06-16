import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';

@Component({
  selector: 'app-add-grade',
  standalone: true,
  providers: [provideNativeDateAdapter()],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDatepickerModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit' : 'Add' }} Grade</h2>
    
    <mat-dialog-content>
      <form [formGroup]="gradeForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Subject</mat-label>
          <input matInput formControlName="subject" placeholder="e.g., Mathematics">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Exam Type</mat-label>
          <mat-select formControlName="examType">
            <mat-option value="quiz">Quiz</mat-option>
            <mat-option value="midterm">Midterm Exam</mat-option>
            <mat-option value="final">Final Exam</mat-option>
            <mat-option value="assignment">Assignment</mat-option>
          </mat-select>
        </mat-form-field>

        <div class="scores-row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Score</mat-label>
            <input matInput type="number" formControlName="score" min="0">
          </mat-form-field>

          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Max Score</mat-label>
            <input matInput type="number" formControlName="maxScore" min="0" value="100">
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Exam Date</mat-label>
          <input matInput [matDatepicker]="picker" formControlName="examDate">
          <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Remarks (Optional)</mat-label>
          <textarea matInput formControlName="remarks" rows="2"></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="primary" (click)="onSubmit()" [disabled]="gradeForm.invalid">
        {{ data ? 'Update' : 'Add' }} Grade
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .full-width { width: 100%; margin-bottom: 16px; }
    .scores-row { display: flex; gap: 16px; }
    .half-width { flex: 1; }
  `]
})
export class AddGradeComponent {
  gradeForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddGradeComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.gradeForm = this.fb.group({
      subject: [data?.subject || '', Validators.required],
      examType: [data?.examType || 'quiz', Validators.required],
      score: [data?.score || '', [Validators.required, Validators.min(0)]],
      maxScore: [data?.maxScore || 100, [Validators.required, Validators.min(1)]],
      examDate: [data?.examDate || new Date(), Validators.required],
      remarks: [data?.remarks || '']
    });
  }

  onSubmit() {
    if (this.gradeForm.valid) {
      this.dialogRef.close(this.gradeForm.value);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}