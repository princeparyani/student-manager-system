


export type UserRole = 'admin' | 'teacher' | 'student';

export type Permission = 
  | 'view_students'
  | 'add_student'
  | 'edit_student'
  | 'delete_student'
  | 'view_courses'
  | 'add_course'
  | 'edit_course'
  | 'delete_course'
  | 'view_grades'
  | 'add_grades'
  | 'edit_grades'
  | 'delete_grades'
  | 'view_attendance'
  | 'mark_attendance'
  | 'view_reports'
  | 'manage_users';

export interface User1 {
  id?: string;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  permissions: Permission[];
  createdAt?: Date;
  lastLogin?: Date;
  isActive?: boolean;
  profilePicture?: string;
}

// Role-based permission mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'view_students', 'add_student', 'edit_student', 'delete_student',
    'view_courses', 'add_course', 'edit_course', 'delete_course',
    'view_grades', 'add_grades', 'edit_grades', 'delete_grades',
    'view_attendance', 'mark_attendance',
    'view_reports', 'manage_users'
  ],
  
  teacher: [
    'view_students', 'add_student', 'edit_student',
    'view_courses', 
    'view_grades', 'add_grades', 'edit_grades',
    'view_attendance', 'mark_attendance',
    'view_reports'
  ],
  
  student: [
    'view_courses',
    'view_grades',
    'view_attendance'
  ]
};