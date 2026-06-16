import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';


@Component({
  selector: 'app-add-course',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatDialogModule

  ],
  templateUrl: './add-course.html',
  styleUrl: './add-course.css',
})
export class AddCourse {

  courseForm !: FormGroup;

  constructor(
    private fb : FormBuilder,
    private dialogRef : MatDialogRef<AddCourse>,
    @Inject(MAT_DIALOG_DATA) public data : any
  ){
    this.courseForm = this.fb.group({
      name:[data?.name || '' , Validators.required , ],
      description : [data?.description || ''],
      duration : [data?.duration || ''],
      fee : [data?.fee || '']
    })
  }


  onSubmit() {
    if(this.courseForm.valid) {
      const courseData = {
        ...this.courseForm.value,
        id : this.data?.id || Date.now().toString()
      };
      this.dialogRef.close(courseData)
    }
  }


  onCancel() {
    this.dialogRef.close();
  }
}
