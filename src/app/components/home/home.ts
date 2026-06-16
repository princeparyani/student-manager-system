import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router , RouterLink , RouterLinkActive , RouterOutlet } from '@angular/router';
import { Student } from '../../services/student';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { AddEditStudent } from '../add-edit-students/add-edit-students';
import { MatCardModule } from '@angular/material/card';
import { BackButton } from '../back-button/back-button';
import { NgxChartsModule } from '@swimlane/ngx-charts'; 
import { validateHeaderName } from 'http';


@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressBarModule,
    BackButton,
    NgxChartsModule
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})

export class Home implements OnInit ,  OnDestroy {


  userName : string = '';

  totalStudents : number = 0

  totalCourses : number = 0;

  activeStudents : number = 0;

  inactiveStudents : number = 0;

  courseStates : any = {};


  chartData : any[] = [];
  view: [number, number] = [700, 400];


  // chart options 


  showLegend : boolean = true;
  showLabels : boolean = true;
  explodeSlides : boolean = false;
  doughnut : boolean = false;
  gradient : boolean = true;
  animations : boolean = true;
  colorScheme: any = {
    domain: ['#3f51b5', '#ff4081', '#4caf50', '#ff9800', '#9c27b0', '#f44336', '#2196f3', '#8bc34a']
  }; 

  private destroy$ = new Subject<void>();

constructor(
  private studentService : Student, 
  private dialog : MatDialog,
  private cdr : ChangeDetectorRef
) {}




themeService = inject(Student);


  ngOnInit() {
    this.loadDashboard();
    this.getUserName();
  }


  loadDashboard() {
    this.studentService.getStudentsList().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next : (students) => {
        this.totalStudents = students.length;
        this.activeStudents = students.filter(s => s.status === 'active').length;
        this.inactiveStudents = students.filter(s => s.status !== 'inactive').length;
        this.cdr.detectChanges();
        console.log('daashboard loaded immediately');


        this.courseStates = students.reduce((acc : any , s) => {
          acc[s.course] = (acc[s.course] || 0) + 1;
          return acc;
        }, {});

        this.chartData = Object.entries(this.courseStates).map(([name , value]) => ({
          name : name,
          value : value

        }));
        
      },
      error : (err) => {
        console.error('Error loading students');
      }
    })


    this.studentService.getAllCourses().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next : (courses) => {
        this.totalCourses = courses.length;
        this.cdr.detectChanges();
      }
    })
  }


  getUserName() {
    const UserStorage = localStorage.getItem('currentUser');

    if(UserStorage) {
      const user = JSON.parse(UserStorage);
      this.userName = user.fullName || 'User';
    }
  }


  openAddStudent() {
    const dialogRef = this.dialog.open(AddEditStudent, {
      width: '90vw',
      maxWidth: '1200px',
      height: '90vh',
      disableClose: true
    });
  }

  onSelect(event : any) {
    console.log('chart selected' , event);
  }


  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete()
  }
}
