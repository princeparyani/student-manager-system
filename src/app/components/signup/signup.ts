import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { Subject, Subscription, takeUntil, timer } from 'rxjs';
import { Student } from '../../services/student';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { CoutriesServices } from '../../services/coutries-services';
import { OTPService } from '../../services/otp-service';


@Component({
  selector: 'app-signup',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule
  ],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup implements OnInit, OnDestroy {
  signupForm!: FormGroup;
  otpForm!: FormGroup;
  isLoading = false;
  hidePassword = true;
  hideConfirmPassword = true;
  errorMessage = '';
  successMessage = '';

  // for the otp 

  isOtpSent = false;
  isOtpVerified = false;
  otpSentTo = '';
  isSendingOtp = false;
  isVerifyingOTP = false;
  resendTimer = 0;
  timerSubscription: Subscription | null = null;


  // for countries and states 

  countries: { name: string; code: string }[] = [];
  states: { name: string; code: string }[] = [];
  isLoadingCountries = false;
  isLoadingStates = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: Student,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private countryService: CoutriesServices,
    private otpService: OTPService,
  ) { }

  ngOnInit() {
    this.createForm();
    this.loadCountries();
  }

  createForm() {
    this.signupForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.pattern('^[a-zA-Z ]*$')]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
      country: [''],
      state: [{ value: '', disabled: true }]
    }, { validators: this.passMatchValidator });
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
    });

  }


  loadCountries() {
    this.isLoadingCountries = true;
    this.countryService.getCountries().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (countries) => {
        this.countries = countries;
        this.isLoadingCountries = false;
        this.cdr.detectChanges();
        console.log('Countries loaded:', countries.length);
      },
      error: () => {
        this.isLoadingCountries = false;
      }
    });
  }


  onCountryChange(event: any) {
    const countryCode = event.value;
    this.signupForm.get('state')?.setValue('');
    this.states = [];

    if (!countryCode) {
      this.signupForm.get('state')?.disable();
      return;
    }

    const countryName = this.countryService.getCountryNameByCode(countryCode);
    console.log('Country selected:', countryName);

    if (!countryName) return;

    this.isLoadingStates = true;
    this.signupForm.get('state')?.disable();


    this.countryService.getStates(countryName).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (states) => {
        this.states = states;
        this.isLoadingStates = false;
        this.signupForm.get('state')?.enable();
        this.cdr.detectChanges();
        console.log('States loaded:', states.length, 'for', countryName);
      },
      error: () => {
        this.isLoadingStates = false;
        this.states = [];
        this.signupForm.get('state')?.enable();
      }
    });
  }

  passMatchValidator(control: AbstractControl) {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      control.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  sendOtp() {
    const phoneControl = this.signupForm.get('phone');

    if (phoneControl?.invalid) {
      phoneControl?.markAsTouched();
      this.errorMessage = 'Please enter a valid phone number';
      return;
    }

    this.isSendingOtp = true;
    this.errorMessage = '';
    this.successMessage = '';

    const phoneNumber = phoneControl?.value;

    this.otpService.sendOtp(phoneNumber).subscribe({
      next: (response) => {
        this.isOtpSent = true;
        this.otpSentTo = phoneNumber;
        this.successMessage = `OTP sent to ${phoneNumber}`;
        this.startResendTimer();
        this.isSendingOtp = false;
        this.cdr.detectChanges();
        console.log('OTP sent successfully');
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to send OTP';
        this.isSendingOtp = false;
        this.cdr.detectChanges();
      }
    })
  }


  verifyOtp() {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }

    this.isVerifyingOTP = true;
    this.errorMessage = '';
    this.successMessage = '';

    const phoneNumber = this.signupForm.get('phone')?.value;
    const otpCode = this.otpForm.get('otp')?.value;

    this.otpService.verifyOtp(phoneNumber, otpCode).subscribe({
      next: () => {
        this.isOtpVerified = true;
        this.successMessage = 'OTP verified successfully';
        this.isVerifyingOTP = false;
        this.cdr.detectChanges();
        console.log('OTP verified successfully');

        setTimeout(() => {
          this.onSubmit();
        }, 1000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to verify OTP';
        this.isVerifyingOTP = false;
        this.cdr.detectChanges();
      }
    })

  }


  resendOtp() {
    if (this.resendTimer > 0) {
      return;
    }

    const phoneNumber = this.signupForm.get('phone')?.value;
    this.otpService.resendOtp(phoneNumber).subscribe({
      next: (response) => {
        this.successMessage = 'Otp sent successfull',
          this.startResendTimer();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to resend OTP';
        this.cdr.detectChanges();
      }
    })
  }

  startResendTimer() {
    this.resendTimer = 60;

    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }

    this.timerSubscription = timer(0, 1000).subscribe(() => {

      if (this.resendTimer > 0) {
        this.resendTimer--;
        this.cdr.detectChanges();
      } else {
        this.timerSubscription?.unsubscribe();
      }

    })
  }


  editPhoneNumber() {
    this.isOtpSent = false;
    this.isOtpVerified = false;
    this.otpForm.reset();
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
    this.resendTimer = 0;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();
  }



  onSubmit() {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    if (!this.isOtpVerified) {
      this.errorMessage = 'Please verify your phone number first';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const userData = this.signupForm.getRawValue();

    delete userData.confirmPassword;

    this.authService.signUp(userData).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (user) => {
        if (user) {
          this.successMessage = 'Account created successfully';
          setTimeout(() => this.router.navigate(['/login']), 2000);
        } else {
          this.errorMessage = 'There is some error in creating account';
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'There is an error occurred...';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }
}