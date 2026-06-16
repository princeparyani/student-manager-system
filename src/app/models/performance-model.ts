export interface Grade {
  id: string;
  _id?: string;
  studentId: string;
  subject: string;
  score: number;
  maxScore: number;
  percentage: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  examDate: Date;
  examType: 'quiz' | 'midterm' | 'final' | 'assignment';
  remarks?: string;
}


export interface Attendance {
  id: string;
  _id?: string;
  studentId: string;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'holiday';
  subject?: string;
}

export interface PerformanceSummary {
  studentId: string;
  averageScore: number;
  attendancePercentage: number;
  totalClasses: number;
  attendedClasses: number;
  grades: Grade[];
  attendance: Attendance[];
  subjectWisePerformance: {
    [subject: string]: {
      average: number;
      highest: number;
      lowest: number;
      grades: Grade[];
    };
  };
}


export interface PerformanceReport {
  studentName: string;
  studentEmail: string;
  course: string;
  summary: PerformanceSummary;
  recommendations: string[];
}

export interface StudentPerformanceData {
  studentId: string;
  studentName: string;
  course: string;
}