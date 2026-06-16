import { Component, Input, OnInit, OnDestroy, signal, computed, Inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';

import { PerformanceService } from '../../services/performance-services';
import { Grade, Attendance  , StudentPerformanceData} from '../../models/performance-model';
import { AddGradeComponent } from '../add-grade/add-grade';
import { BackButton } from '../back-button/back-button';



@Component({
  selector: 'app-student-performance',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatProgressBarModule,
    MatChipsModule,
    MatDialogModule,
    BackButton
  ],
  templateUrl: './student-performance.html',
  styleUrls: ['./student-performance.css']
})
export class StudentPerformanceComponent implements OnInit, OnDestroy {
  // Data signals
  grades = signal<Grade[]>([]);
  attendance = signal<Attendance[]>([]);
  
  // Computed values
  averageScore = computed(() => {
    const grades = this.grades();
    if (grades.length === 0) return 0;
    const total = grades.reduce((sum, g) => sum + g.percentage, 0);
    return total / grades.length;
  });

  attendancePercentage = computed(() => {
    const att = this.attendance();
    if (att.length === 0) return 0;
    const present = att.filter(a => a.status === 'present').length;
    return (present / att.length) * 100;
  });

  overallGrade = computed(() => {
    const avg = this.averageScore();
    if (avg >= 90) return 'A';
    if (avg >= 80) return 'B';
    if (avg >= 70) return 'C';
    if (avg >= 60) return 'D';
    return 'F';
  });

  subjectPerformance = computed(() => {
    const grades = this.grades();
    const subjects = new Map();
    
    grades.forEach(g => {
      if (!subjects.has(g.subject)) {
        subjects.set(g.subject, { grades: [], highest: 0, lowest: 100 });
      }
      const data = subjects.get(g.subject);
      data.grades.push(g.percentage);
      data.highest = Math.max(data.highest, g.percentage);
      data.lowest = Math.min(data.lowest, g.percentage);
    });

    return Array.from(subjects.entries()).map(([name, data]) => ({
      name,
      average: data.grades.reduce((a: number, b: number) => a + b, 0) / data.grades.length,
      highest: data.highest,
      lowest: data.lowest
    }));
  });

  recommendations = computed(() => {
    const recs: string[] = [];
    const avg = this.averageScore();
    const attendance = this.attendancePercentage();

    if (avg < 60) {
      recs.push('Student needs extra tutoring in core subjects');
    }
    if (attendance < 75) {
      recs.push('Attendance is below 75%. Please schedule a meeting with parents');
    }

    this.subjectPerformance().forEach(subj => {
      if (subj.average < 70) {
        recs.push(`Performance in ${subj.name} needs improvement`);
      }
    });

    return recs;
  });

  private destroy$ = new Subject<void>();

  constructor(
    private performanceService: PerformanceService,
    private dialog: MatDialog,
    private cdr : ChangeDetectorRef,@Inject(MAT_DIALOG_DATA) public data: StudentPerformanceData
    
  ) {}

  ngOnInit() {
    this.loadData();
  }

 loadData() {
  if (this.data?.studentId) {
    console.log(' Loading data for student:', this.data.studentId);
    
    this.performanceService.getGrades(this.data.studentId).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (grades) => {
        console.log(' Grades loaded:', grades);
        this.grades.set(grades); 
      },
      error: (err) => console.error(' Error loading grades:', err)
    });

    this.performanceService.getAttendance(this.data.studentId).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (attendance) => {
        console.log('Attendance loaded:', attendance);
        this.attendance.set(attendance);
      },
      error: (err) => console.error(' Error loading attendance:', err)
    });
  }
}


openAddGrade() {
  console.log(' Opening add grade dialog');
  
  const dialogRef = this.dialog.open(AddGradeComponent, {
    width: '600px',
    disableClose: true,
    data: null
  });

  dialogRef.afterClosed().subscribe(result => {
    if (!result || !this.data?.studentId) return;
    
    const gradeData = {
      ...result,
      studentId: this.data.studentId,
      examDate: result.examDate || new Date()
    };
    
    this.performanceService.addGrade(gradeData).subscribe({
      next: (newGrade) => {
        console.log(' Grade added:', newGrade);
        
        
        const currentGrades = this.grades();
        const updatedGrades = [...currentGrades, newGrade];
        this.grades.set(updatedGrades);
        

        this.cdr.detectChanges();
        
        console.log(' Updated grades count:', this.grades().length);
        alert('Grade added successfully!');
      },
      error: (err) => {
        console.error(' Error:', err);
        alert('Failed to add grade');
      }
    });
  });
}

editGrade(grade: Grade) {
  const dialogRef = this.dialog.open(AddGradeComponent, {
    width: '600px',
    data: grade,
    disableClose: true
  });

  dialogRef.afterClosed().subscribe(result => {
    if (!result || !grade._id) return;
    

    const percentage = (result.score / result.maxScore) * 100;
    const calculatedGrade = this.calculateGrade(percentage);
    

    const updatedGrade = {
      ...grade,
      ...result,
      percentage,
      grade: calculatedGrade
    };
    
    this.performanceService.updateGrade(grade._id, result).subscribe({
      next: () => {
        console.log(' Grade updated successfully');
        
     
        const currentGrades = this.grades();
        const updatedGrades = currentGrades.map(g => 
          g._id === grade._id ? updatedGrade : g
        );
        this.grades.set(updatedGrades);
        
        this.cdr.detectChanges();
        alert('Grade updated successfully!');
      },
      error: (err) => {
        console.error(' Error updating grade:', err);
        alert('Failed to update grade.');
      }
    });
  });
}

 deleteGrade(id: string) {
  if (!confirm('Are you sure you want to delete this grade?')) return;
  
  this.performanceService.deleteGrade(id).subscribe({
    next: () => {
      console.log(' Grade deleted successfully');
      

      const currentGrades = this.grades();
      const updatedGrades = currentGrades.filter(g => g._id !== id);
      this.grades.set(updatedGrades);
      
      this.cdr.detectChanges();
      alert(' Grade deleted successfully!');
    },
    error: (err) => {
      console.error(' Error deleting grade:', err);
      alert('Failed to delete grade.');
    }
  });
}


  private calculateGrade(percentage: number): 'A' | 'B' | 'C' | 'D' | 'F' {
  if (percentage >= 90) return 'A';
  if (percentage >= 80) return 'B';
  if (percentage >= 70) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
}

  getProgressColor(value: number): string {
    if (value >= 80) return 'primary';
    if (value >= 60) return 'accent';
    return 'warn';
  }

  getGradeColor(grade: string): string {
    switch(grade) {
      case 'A': return '#4caf50';
      case 'B': return '#2196f3';
      case 'C': return '#ff9800';
      case 'D': return '#f44336';
      case 'F': return '#d32f2f';
      default: return '#666';
    }
  }

  getGradeBadgeColor(grade: string): string {
    switch(grade) {
      case 'A': return '#4caf50';
      case 'B': return '#2196f3';
      case 'C': return '#ff9800';
      case 'D': return '#f44336';
      case 'F': return '#d32f2f';
      default: return '#666';
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}