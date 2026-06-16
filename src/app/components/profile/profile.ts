import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewEncapsulation } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatSelectModule } from "@angular/material/select";
import { Student } from "../../services/student";
import { catchError, Subject, takeUntil, of } from "rxjs";
import { CoutriesServices } from "../../services/coutries-services";

@Component({
  selector: 'app-profile',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatDialogModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit, OnDestroy {

  profileForm!: FormGroup;
  isLoading = true;
  isSaving = false;
  isLoadingStates = false;
  successMessage = '';
  errorMessage = '';
  hidePassword = true;
  currentUser: any = null;

  countries: { name: string; code: string }[] = [];
  states: { name: string; code: string }[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private studentService: Student,
    private dialogRef: MatDialogRef<ProfileComponent>,
    private countryService: CoutriesServices, 
    private cdr : ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.createForm();
    this.loadCountriesThenProfile();
  }

  createForm() {
    this.profileForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.pattern('^[A-Za-z ]+$')]],
      email: ['', [Validators.required, Validators.email]],
      country: [''],
      state: [{ value: '', disabled: true }],
      password: ['', [Validators.minLength(8)]]
    });
  }

  loadCountriesThenProfile() {

    this.isLoading = true;
    const Timeout = setTimeout(() => {
      if (this.isLoading) {
        console.log("Countries timeout - loading profile anyway");
        this.loadProfile();
      }
    }, 3000)
    this.countryService.getCountries().pipe(
      takeUntil(this.destroy$),
      catchError(() => of([]))
    ).subscribe({
      next: (countries) => {
        clearTimeout(Timeout);
        this.countries = countries;
        this.loadProfile();
      },
      error: () => {
        this.loadProfile();
      }
    });
  }


  initials = '';

  loadProfile() {
    this.currentUser = this.studentService.getCurrentUser();

    if (this.currentUser) {
        //  Calculate initials immediately
        this.initials = this.currentUser.fullName
            .split(' ')
            .map((n: string) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
            
        this.profileForm.patchValue({
            fullName: this.currentUser.fullName,
            email: this.currentUser.email,
            country: this.currentUser.country || '',
            state: this.currentUser.state || ''
        });

        if (this.currentUser.country) {
            this.loadStatesForCode(this.currentUser.country, this.currentUser.state);
        }
    }

    this.isLoading = false;

    // Fetch fresh profile from backend
    this.studentService.getUserProfile().pipe(
        takeUntil(this.destroy$),
        catchError(() => of(null))
    ).subscribe(profile => {
        if (profile) {
            this.currentUser = { ...this.currentUser, ...profile };
            this.profileForm.patchValue({
                fullName: profile.fullName,
                email: profile.email,
                country: profile.country || '',
                state: profile.state || ''
            });
            
            //  Update initials again after getting fresh data
            setTimeout(() => {

                this.initials = profile.fullName
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);

                this.cdr.detectChanges();


            } , 0)
          

            // if (profile.country) {
            //     this.loadStatesForCode(profile.country, profile.state);
            // }
        }
    });
}
  
loadStatesForCode(countryCode: string, selectedState?: string) {
    const countryName = this.countryService.getCountryNameByCode(countryCode);
    if (!countryName) return;

    this.isLoadingStates = true;
    this.countryService.getStates(countryName).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (states) => {
        this.states = states;
        this.isLoadingStates = false;
        this.profileForm.get('state')?.enable();
        if (selectedState) {
          this.profileForm.patchValue({ state: selectedState });
        }
      },
      error: () => {
        this.isLoadingStates = false;
        this.states = [];
        this.profileForm.get('state')?.enable();
      }
    });
  }


  onCountryChange(event: any) {
    const countryCode = event.value;
    this.profileForm.get('state')?.setValue('');
    this.states = [];

    if (!countryCode) {
      this.profileForm.get('state')?.disable();
      return;
    }

    const countryName = this.countryService.getCountryNameByCode(countryCode);
    if (!countryName) return;

    this.isLoadingStates = true;
    this.profileForm.get('state')?.disable();

    this.countryService.getStates(countryName).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (states) => {
        this.states = states;
        this.isLoadingStates = false;
        this.profileForm.get('state')?.enable();
      },
      error: () => {
        this.isLoadingStates = false;
        this.states = [];
        this.profileForm.get('state')?.enable();
      }
    });
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = this.profileForm.getRawValue();
    if (!formData.password) {
      delete formData.password;
    }

    this.studentService.updateProfile(formData).pipe(
      takeUntil(this.destroy$),
      catchError(err => {
        this.errorMessage = err.error?.message || 'Failed to update profile';
        this.isSaving = false;
        return of(null);
      })
    ).subscribe(response => {
      if (response) {
        this.successMessage = 'Profile updated successfully';
        this.isSaving = false;
        setTimeout(() => this.dialogRef.close(true), 1500);
      }
    });
  }

  getInitials(): string {
    const name = this.currentUser?.fullName || '';
    return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getCountryNameByCode(code: string): string {
    return this.countryService.getCountryNameByCode(code);
  }

  close() {
    this.dialogRef.close();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}