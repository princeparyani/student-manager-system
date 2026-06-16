import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Grade, Attendance, PerformanceSummary, PerformanceReport } from '../models/performance-model';

@Injectable({
  providedIn: 'root'
})
export class PerformanceService {
  private baseUrl = 'http://localhost:5000/api/performance';

  constructor(private http: HttpClient) {}

  //grade
  getGrades(studentId: string): Observable<Grade[]> {
    return this.http.get<Grade[]>(`${this.baseUrl}/grades/${studentId}`);
  }

 addGrade(grade: Omit<Grade, 'id' | 'percentage' | 'grade'>): Observable<Grade> {
  const percentage = (grade.score / grade.maxScore) * 100;
  const calculatedGrade = this.calculateGrade(percentage);
  
  const newGrade = {
    ...grade,
    id: Date.now().toString(),
    percentage,
    grade: calculatedGrade
  };
  
  console.log('📤 Adding grade to server:', newGrade);
  return this.http.post<Grade>(`${this.baseUrl}/grades`, newGrade);
}

  updateGrade(id: string, grade: Partial<Grade>): Observable<Grade> {
    return this.http.patch<Grade>(`${this.baseUrl}/grades/${id}`, grade);
  }

  deleteGrade(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/grades/${id}`);
  }

  //attendance
  getAttendance(studentId: string): Observable<Attendance[]> {
    return this.http.get<Attendance[]>(`${this.baseUrl}/attendance?studentId=${studentId}`);
  }

  markAttendance(attendance: Omit<Attendance, 'id'>): Observable<Attendance> {
    const newAttendance = {
      ...attendance,
      id: Date.now().toString()
    };
    return this.http.post<Attendance>(`${this.baseUrl}/attendance`, newAttendance);
  }

  updateAttendance(id: string, attendance: Partial<Attendance>): Observable<Attendance> {
    return this.http.patch<Attendance>(`${this.baseUrl}/attendance/${id}`, attendance);
  }

 //performance
  getPerformanceSummary(studentId: string): Observable<PerformanceSummary> {
    return this.http.get<PerformanceSummary>(`${this.baseUrl}/performance-summary?studentId=${studentId}`);
  }

  generatePerformanceReport(studentId: string, studentName: string, studentEmail: string, course: string): Observable<PerformanceReport> {
    return this.getGrades(studentId).pipe(
      map(grades => {
       
        let attendance: Attendance[] = [];
        this.getAttendance(studentId).subscribe(data => attendance = data);
        
        const summary = this.calculatePerformanceSummary(studentId, grades, attendance);
        return {
          studentName,
          studentEmail,
          course,
          summary,
          recommendations: this.generateRecommendations(summary)
        };
      })
    );
  }


  private calculateGrade(percentage: number): 'A' | 'B' | 'C' | 'D' | 'F' {
    if (percentage >= 90) return 'A';
    if (percentage >= 80) return 'B';
    if (percentage >= 70) return 'C';
    if (percentage >= 60) return 'D';
    return 'F';
  }

// added student id
  private calculatePerformanceSummary(studentId: string, grades: Grade[], attendance: Attendance[]): PerformanceSummary {
    const totalScore = grades.reduce((sum, g) => sum + g.percentage, 0);
    const averageScore = grades.length > 0 ? totalScore / grades.length : 0;

    const totalClasses = attendance.length;
    const attendedClasses = attendance.filter(a => a.status === 'present').length;
    const attendancePercentage = totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;

    // Calculate subject-wise performance
    const subjectWise: any = {};
    grades.forEach(grade => {
      if (!subjectWise[grade.subject]) {
        subjectWise[grade.subject] = {
          average: 0,
          highest: 0,
          lowest: 100,
          grades: []
        };
      }
      
      subjectWise[grade.subject].grades.push(grade);
      subjectWise[grade.subject].highest = Math.max(subjectWise[grade.subject].highest, grade.percentage);
      subjectWise[grade.subject].lowest = Math.min(subjectWise[grade.subject].lowest, grade.percentage);
    });

    // Calculate averages
    Object.keys(subjectWise).forEach(subject => {
      const subjectGrades = subjectWise[subject].grades;
      const total = subjectGrades.reduce((sum: number, g: Grade) => sum + g.percentage, 0);
      subjectWise[subject].average = total / subjectGrades.length;
    });

// using student id
    return {
      studentId: studentId,  
      averageScore,
      attendancePercentage,
      totalClasses,
      attendedClasses,
      grades,
      attendance,
      subjectWisePerformance: subjectWise
    };
  }

  private generateRecommendations(summary: PerformanceSummary): string[] {
    const recommendations: string[] = [];

    if (summary.averageScore < 60) {
      recommendations.push('Student needs extra tutoring in core subjects');
    }

    if (summary.attendancePercentage < 75) {
      recommendations.push('Attendance is below 75%. Please schedule a meeting with parents');
    }

    // Add subject-specific recommendations
    Object.entries(summary.subjectWisePerformance).forEach(([subject, data]: [string, any]) => {
      if (data.average < 70) {
        recommendations.push(`Performance in ${subject} needs improvement. Consider additional practice.`);
      }
    });

    return recommendations;
  }
}