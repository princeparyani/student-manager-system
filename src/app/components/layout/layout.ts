import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Student } from '../../services/student';
import { HasRoleDirective } from '../../has-role';
import { BackButton } from '../back-button/back-button';
import { ProfileComponent } from '../profile/profile';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';


@Component({
  selector: 'app-layout',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    MatIconModule,
    RouterLinkActive,
    MatSlideToggleModule,
    HasRoleDirective,
    BackButton,
    MatDialogModule

  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout implements OnInit {

  currentUser: any = null;


  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dialogref: MatDialog
  ) { }

  private studentService = inject(Student);
  themeService = inject(Student);


  ngOnInit() {
    this.currentUser = this.studentService.getCurrentUser();

    this.studentService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.cdr.detectChanges();
    });
  }

  openProfile() {
    const dialogRef = this.dialogref.open(ProfileComponent, {
      width: '500px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'profile-dialog-panel',
      disableClose: false,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.currentUser = this.studentService.getCurrentUser();
        this.cdr.detectChanges();
      }
    });
  }


  getPageTitle(): string {
    const url = this.router.url;

    if (url.includes('/home')) {
      return 'Dashboard';
    }
    else if (url.includes('/student-list')) {
      return 'student list';
    }
    else if (url.includes('/courses')) {
      return 'courses'
    }
    else if (url.includes('/todo')) {
      return 'todo'
    }
    else if (url.includes('/student-performance')) {
      return 'Student Performance';
    }
    return 'Dashboard';
  }

  get isAdmin(): boolean {
    return this.studentService.isAdmin();
  }


  logout() {
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);

  }



  toggleTheme() {
    console.log('Toggle clicked - Current theme:', this.themeService.getCurrentTheme());
    this.themeService.toggleTheme();
    this.cdr.detectChanges();
    console.log('theme loaded immediaately...');
    console.log('Theme after toggle:', this.themeService.getCurrentTheme());
  }
}
