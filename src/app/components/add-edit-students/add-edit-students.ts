import { CommonModule, JsonPipe } from '@angular/common';
import { Component, Input, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { Student } from '../../services/student';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, of } from 'rxjs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { takeUntil, catchError, finalize, debounceTime, tap, timestamp } from 'rxjs/operators';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';

// import { MatCardModule } from '@angular/material/card';
@Component({
  selector: 'app-add-edit-student',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatDatepickerModule,
    MatIconModule
  ],
  templateUrl: './add-edit-students.html',
  styleUrl: './add-edit-students.css',
})
export class AddEditStudent implements OnInit, OnDestroy {
  @Input() student: any;
  @Output() prince = new EventEmitter<void>();
  studentForm!: FormGroup;
  courseList: any[] = [];

  statusControl = new FormControl(false);

  isLoading = false;

  // for uploading phhoto
  photoPreview: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;
  defaultPhoto = 'assets/default-avatar.png';

  // these are the behaviour subjects values 

  currentStudentCount: number = 0;
  lastoperationMessge: string = '';
  globalLoadingState: boolean = false;

  refreshHistory: any[] = [];

  //this is my subject 
  private destroy$ = new Subject<void>();

  constructor(
    private studentService: Student,
    private dialogRef: MatDialogRef<AddEditStudent>
  ) { }

  ngOnInit() {
    this.createForm();
    this.loadCourses();
    this.setupFormChanges();
    this.subscribeToBehaviorSubjects();
    this.loadFormDraft();
    this.saveFormDraft();

    if (this.student) {
      setTimeout(() => {
        this.studentForm.patchValue(this.student);
        this.statusControl.setValue(this.student.status === 'active');

        //  Set photo
        if (this.student.photo) {
          this.photoPreview = this.student.photo;
        }
      });
    }
    else {
      this.statusControl.setValue(false);
      this.studentForm.patchValue({
        status: 'inactive'
      });
    }


    // this.studentService.refresh$.pipe(
    //   takeUntil(this.destroy$)
    // ).subscribe(eventData => {
    //   console.log('Refresh event received ', eventData);

    //   this.refreshHistory.unshift(eventData);
    //   if (this.refreshHistory.length > 5) {
    //     this.refreshHistory.pop();
    //   }
    //   if (eventData.action === 'add') {
    //     console.log(` New student added: ${eventData.name}`);
    //   }
    //   else if (eventData.action === 'update') {
    //     console.log(` Student updated: ${eventData.name}`);
    //   }
    //   else if (eventData.action === 'delete') {
    //     console.log(` Student deleted: ${eventData.id}`);
    //   }
    // });
  }

  createForm() {
    this.studentForm = new FormGroup({
      fullName: new FormControl('', [
        Validators.required,
        Validators.pattern('^[a-zA-Z ]*$')
      ]),
      email: new FormControl('', [
        Validators.required,
        Validators.email
      ]),
      contact: new FormControl('', [
        Validators.required,
        Validators.pattern('^[0-9]{10}$')
      ]),
      address: new FormControl('', [
        Validators.minLength(5),
        Validators.pattern('^[a-zA-Z0-9\\s,.-]+$')
      ]),
      admissionDate: new FormControl(''),
      status: new FormControl('inactive'),
      course: new FormControl('', Validators.required),
      photo: new FormControl(''),
    });
  }

  subscribeToBehaviorSubjects() {
    // for loading subscribe  
    this.studentService.loading$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(loading => {
      this.globalLoadingState = true;
      console.log('behaviour subject loading', loading);
    });

    // for student count subscribe 
    this.studentService.studentCount$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(count => {
      this.currentStudentCount = count;
      console.log('Behaviour subject loaded - total students ', count);
    });


    this.studentService.lastOperation$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(message => {
      this.lastoperationMessge = message;
      console.log('last operation message : ', message);
    });

    const currentCount = this.studentService.getCurrentStudentCount();
    const currentLoading = this.studentService.getCurrentLoadingState();
    const finalOperation = this.studentService.getLastOperationMessage();

    console.log(' current values of behaviour subject', {
      count: currentCount,
      loading: currentLoading,
      finalOperation: finalOperation
    });
  }

  //  onPhotoSelected(event: any) {
  //   const file = event.target.files[0];
  //   if (file) {
  //     this.selectedFile = file;

  //     // preview
  //     const reader = new FileReader();
  //     reader.onload = (e) => {
  //       this.photoPreview = e.target?.result || null;
  //     };
  //     reader.readAsDataURL(file);

  //     console.log('Photo selected:', file.name);
  //   }
  // }


  onStatusChange(event: any) {
    const isActive = event.checked;


    // Update the form control value
    this.studentForm.patchValue({
      status: isActive ? 'active' : 'inactive'
    });
    console.log('Status changed to:', isActive ? 'active' : 'inactive');
  }


  setupFormChanges() {
    this.studentForm.valueChanges.pipe(

      debounceTime(500),

      takeUntil(this.destroy$)
    ).subscribe(values => {
      console.log('Form changed (after 500ms pause):', values);

    });
  }



  saveFormDraft() {
    if (this.studentForm.dirty) {
      const formData = {
        fullName: this.studentForm.get('fullName')?.value,
        email: this.studentForm.get('email')?.value,
        contact: this.studentForm.get('contact')?.value,
        address: this.studentForm.get('address')?.value,
        course: this.studentForm.get('course')?.value,
        timestamp: new Date()
      };
      if (Object.values(formData).some(v => v && v !== '')) {
        sessionStorage.setItem('studentFormDraft', JSON.stringify(formData));
        console.log('📝 Form draft auto-saved at', new Date().toLocaleTimeString());


        this.showDraftSavedIndicator();
      }
    }
  }


  loadFormDraft() {

    if (this.student)
      return;

    const draft = sessionStorage.getItem('studentFormDraft');
    if (draft) {
      const formData = JSON.parse(draft);


      const draftTime = new Date(formData.timestamp).getTime();
      const now = new Date().getTime();
      const oneHour = 60 * 60 * 1000;

      if (now - draftTime < oneHour) {
        if (confirm('You have an unsaved draft from ' +
          new Date(formData.timestamp).toLocaleString() +
          '. Would you like to restore it?')) {
          this.studentForm.patchValue(formData);
          console.log('Draft restored from session');
          this.showMessage('Draft restored successfully!');
        }
        else {
          sessionStorage.removeItem('studentFormDraft');
          console.log('Draft discarded');
        }
      }
      else {
        sessionStorage.removeItem('studentFormDraft');
        console.log(' Old draft cleared (more than 1 hour old)');
      }
    }
  }

  loadCourses() {
    this.isLoading = true;

    this.studentService.getAllCourses().pipe(
      tap(courses => {

        console.log('Course list type:', typeof courses[0]);
        console.log('First course value:', courses[0]);
        console.log('Full course list:', JSON.stringify(courses));
      }),

      catchError(error => {
        console.log('Error loading courses:', error);
        return of([]);
      }),

      finalize(() => {
        this.isLoading = false;
      }),

      takeUntil(this.destroy$)

    ).subscribe(courses => {
      this.courseList = courses;
    });
  }
  
OnSubmit() {
 
  Object.keys(this.studentForm.controls).forEach(key => {
    const control = this.studentForm.get(key);
    if (control?.invalid) {
      console.log(`INVALID FIELD: ${key}`, control.errors);
    }
  });

  if (this.studentForm.invalid) {
    Object.keys(this.studentForm.controls).forEach(key => {
      this.studentForm.get(key)?.markAsTouched();
    });
    alert("Please fill all required fields correctly");
    return;
  }

  this.isLoading = true;
  const formData = this.studentForm.value;

  let request$;
  if (this.student && (this.student._id || this.student.id)) {
    console.log('Updating with ID:', this.student._id || this.student.id);
    request$ = this.studentService.updateStudent(this.student._id || this.student.id, formData);
  } else {
    console.log('Adding new student');
    request$ = this.studentService.addStudent(formData);
  }

  request$.pipe(
    catchError(error => {
      console.error('FULL ERROR:', error);
      alert('Error: ' + (error.error?.message || error.message));
      return of(null);
    }),
    finalize(() => this.isLoading = false),
    takeUntil(this.destroy$)
  ).subscribe(response => {
    console.log('Response:', response);
    if (response) {
      this.prince.emit();
    }
  });
}

  showDraftSavedIndicator() {
    const indicator = document.createElement('div');
    indicator.innerText = ' Draft saved';
    indicator.style.position = 'fixed';
    indicator.style.bottom = '20px';
    indicator.style.right = '20px';
    indicator.style.background = '#4caf50';
    indicator.style.color = 'white';
    indicator.style.padding = '10px 20px';
    indicator.style.borderRadius = '5px';
    indicator.style.zIndex = '9999';
    indicator.style.animation = 'fadeOut 2s forwards';

    document.body.appendChild(indicator);

    setTimeout(() => {
      indicator.remove();
    }, 2000);
  }
  closePopup() {
    this.dialogRef.close();
  }
  isFieldInvalid(fieldName: string): boolean {
    const field = this.studentForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
  }

  private showMessage(message: string, type: 'success' | 'error' = 'success') {
    alert(message);

    if (type === 'success') {
      alert('it is successfull' + message)
    }
    else {
      alert('it is not successfull' + message);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    console.log('Component has been destroyed....');
  }
}