import { Component, OnDestroy, OnInit } from '@angular/core';
import { Student } from '../../services/student';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { MatCardModule } from '@angular/material/card';           
import { MatInputModule } from '@angular/material/input';        
import { MatButtonModule } from '@angular/material/button';       
import { MatIconModule } from '@angular/material/icon'; 
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'; 
import { MatFormFieldModule } from '@angular/material/form-field'; 
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone : true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule
  ],
  templateUrl: './login.components.html',
  styleUrl: './login.components.css',
})
export class Login implements OnInit , OnDestroy {

  loginForm !: FormGroup;
  isLoading = false;
  hidePassword = true;
  errorMessage = '';


  private destroy$ = new Subject<void>();

  constructor(private fb : FormBuilder , private studentService : Student  , private router : Router) {

   
  }


  ngOnInit() {
  
   this.createForm();
}

  createForm() {
  this.loginForm = this.fb.group({
    email : ['' , [Validators.required , Validators.email]],
    password : ['' , [Validators.required , Validators.minLength(8)]]
  });
}


 onSubmit() {
  // first i will check form valid or it is invalid 

  if(this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    return;
  }

  this.isLoading = true;
  this.errorMessage = '';

  const crediantials = this.loginForm.value;

  this.studentService.login(crediantials).subscribe({
    next : (user) => {
      if(user)  {
        console.log("login successful , redirecting to home");
        this.router.navigate(['/home'])
      }
      else {
        this.errorMessage = 'this form is invalid or incorrect';
      }
      this.isLoading = false;
    },

    error : (error) => {
      this.errorMessage = error.message || 'login Failed';
      this.isLoading = false;
    }
  })
  
}

ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

