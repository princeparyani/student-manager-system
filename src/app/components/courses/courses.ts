import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectorRef, TemplateRef, ViewChild } from '@angular/core';
import { Student } from '../../services/student';
import { catchError, Subject, take, takeUntil, of } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BackButton } from '../back-button/back-button';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';




@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatInputModule,
    MatProgressSpinnerModule,
    BackButton

  ],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses implements OnInit, OnDestroy {


  @ViewChild('courseFormTemplate') courseFormTemplate!: TemplateRef<any>;
  private dialogRef?: MatDialogRef<any>;

  courses: any[] = [];
  isLoading = false;
  showForm = false;
  editingCourse: any = null;
  courseForm !: FormGroup;
  errorMessage = '';
  successMessage = '';

  private destroy$ = new Subject<void>();


  constructor(
    private studentService: Student,
    private dailog: MatDialog,
    private cdr: ChangeDetectorRef,
    private fb: FormBuilder
  ) { }


  ngOnInit() {
    this.createForm();
    this.loadCourses();
  }


  createForm() {
    this.courseForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      duration: [],
      fee: ['']
    });
  }


  loadCourses() {
    this.isLoading = true;

    this.studentService.getCoursesWithDetails().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (newCourses) => {
        console.log("Course Loaded...", newCourses);

        this.courses = newCourses;
        this.isLoading = false;

      },
      error: (err) => {
        console.error('Error loading courses:', err);
        this.isLoading = false;
      }
    })
  }

  get totalEnrolled(): number {
    return this.courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0);
  }

  openAddForm() {
    this.editingCourse = null;
    this.courseForm.reset();
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.openDialog();
  }

  openEditForm(course: any) {
    this.editingCourse = course;
    this.courseForm.patchValue({
      name: course.name,
      description: course.description || '',
      duration: course.duration || '',
      fee: course.fee || ''
    });
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.openDialog();
  }

  openDialog() {
    this.dialogRef = this.dailog.open(this.courseFormTemplate, {
      width: '500px',
      maxWidth: '95vw',
      disableClose: false
    });
  }

  closeForm() {
    this.dialogRef?.close();
    this.editingCourse = null;
    setTimeout(() => {
      this.courseForm.reset();
      this.errorMessage = '';
      this.successMessage = '';
    });
  }


  submit() {
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      return;
    }

    const formData = this.courseForm.value;
    console.log('Submitting:', formData);
    console.log('Editing:', this.editingCourse);

    const request$ = this.editingCourse
      ? this.studentService.updateCourse(this.editingCourse._id, formData)
      : this.studentService.addCourse(formData);

    request$.pipe(
      takeUntil(this.destroy$),
      catchError(err => {
        console.error('Error:', err);
        this.errorMessage = err.error?.message || 'Failed to save course';
        return of(null);
      })
    ).subscribe(response => {
      console.log('Response received:', response);

      if (response) {
        if (this.editingCourse) {
          const index = this.courses.findIndex(c => c._id === this.editingCourse._id);
          console.log('Edit - found at index:', index);
          if (index !== -1) {
            this.courses[index] = {
              ...this.courses[index],
              ...formData,
              _id: this.editingCourse._id
            };
            this.courses = [...this.courses];
            console.log('Courses after edit:', this.courses.length);
          }
        } else {
          const newCourse = { ...response, enrolledCount: 0 };
          this.courses = [...this.courses, newCourse];
          this.cdr.detectChanges();
          this.closeForm();
          console.log('Courses after add:', this.courses.length);
        }

      } else {
        console.log('Response was null - operation failed silently');
      }
    });
  }

  deleteCourse(course: any) {
    if (!confirm(`Delete "${course.name}"? This cannot be undone.`)) return;

    console.log('Deleting course:', course._id);

    this.studentService.deleteCourse(course._id).pipe(
      takeUntil(this.destroy$),
      catchError((err) => {
        console.error('Delete error:', err);
        return of(null);
      })
    ).subscribe(() => {
      this.courses = this.courses.filter(c => c._id !== course._id);
      this.cdr.detectChanges();
    });
  }

  get totalCourses(): number {
    return this.courses.length;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete()
  }

}