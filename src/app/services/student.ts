import { HttpClient } from '@angular/common/http';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, Subject, BehaviorSubject, of } from 'rxjs';
import { tap, map, catchError } from 'rxjs/operators';
import { User1, UserRole, Permission, ROLE_PERMISSIONS } from '../models/user.model';

export interface User {
  id?: string;
  fullName: string;
  email: string;
  password: string;
  confirmPassword?: string;
  role: 'admin' | 'user';
  createdAt?: Date;
  lastLogin?: Date;
  isActive?: boolean;
}

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt?: Date;
  dueDate?: Date;
  priority: 'low' | 'medium' | 'high';
  assignedTo?: string;
}

export interface Student {
  id: string;
  fullName: string;
  email: string;
  contact: string;
  course: string;
  status: 'active' | 'inactive';
  admissionDate?: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class Student {
  private baseUrl = 'http://localhost:5000/api';

  // Subjects
  private refreshSubject = new Subject<any>();
  refresh$ = this.refreshSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private studentCountSubject = new BehaviorSubject<number>(0);
  studentCount$ = this.studentCountSubject.asObservable();

  private lastOperationSubject = new BehaviorSubject<string>('No operations performed....');
  lastOperation$ = this.lastOperationSubject.asObservable();

  // Auth subjects
  private loggedInStatus = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.loggedInStatus.asObservable();

  private currentUserSubject = new BehaviorSubject<any | null>(this.getUserFromStorage());
  currentUser$ = this.currentUserSubject.asObservable();

  private theme = new BehaviorSubject<'light' | 'dark'>('light');
  theme$ = this.theme.asObservable();

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: object) {
    const savedUser = this.getUserFromStorage();
    if (savedUser) {
      console.log('Restore user from storage ...', savedUser.fullName);
      this.loggedInStatus.next(true);
    }
  }

  // ============ COURSES ============
  getAllCourses(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/courses`).pipe(
      map(courses => {
        if (courses && courses.length > 0 && courses[0].name) {
          return courses.map((course: any) => course.name);
        }
        return courses || [];
      }),
      catchError(() => of([]))
    );
  }

  getCoursesWithDetails(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/courses/stats`).pipe(
      catchError(() => of([]))
    );
  }

  addCourse(courseData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/courses`, courseData).pipe(
      tap(response => {
        this.refreshSubject.next({
          action: 'add_course',
          name: response.name,
          message: `New course added: ${response.name}`
        });
      })
    );
  }

  updateCourse(id: string, courseData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/courses/${id}`, courseData).pipe(
      tap(() => {
        this.refreshSubject.next({
          action: 'update_course',
          message: `Course updated: ${courseData.name}`
        });
      })
    );
  }

  deleteCourse(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/courses/${id}`).pipe(
      tap(() => {
        this.refreshSubject.next({
          action: 'delete_course',
          message: 'Course deleted successfully'
        });
      })
    );
  }

  // ============ STUDENTS ============
  addStudent(studentData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/students`, studentData).pipe(
      map(response => ({ ...response, addedAt: new Date() })),
      tap(response => {
        this.refreshSubject.next({
          action: 'add',
          name: response.fullName,
          id: response._id,
          time: new Date(),
          message: `Added ${response.fullName}`
        });
        this.updateStudentCount();
      })
    );
  }

  getStudentsList(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/students`).pipe(
      map(students => students.map((student: any) => ({ ...student, id: student._id }))),
      tap(students => {
        this.studentCountSubject.next(students.length);
      })
    );
  }

  updateStudent(id: string, payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/students/${id}`, payload).pipe(
      tap(() => {
        this.refreshSubject.next({
          action: 'update',
          name: payload.fullName,
          id: id,
          time: new Date(),
          message: `Updated ${payload.fullName}`
        });
      })
    );
  }

  onDelete(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/students/${id}`).pipe(
      tap(() => {
        this.refreshSubject.next({
          action: 'delete',
          id: id,
          time: new Date(),
          message: `Deleted student with ID ${id}`
        });
        this.updateStudentCount();
      })
    );
  }

  searchStudents(term: string, filter: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/students/search`, {
      params: { filter, term }
    }).pipe(
      map(students => students.map((student: any) => ({ ...student, id: student._id }))),
      tap(students => {
        this.studentCountSubject.next(students.length);
      })
    );
  }

  // ============ TODOS ============
  getTodos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/todos`);
  }

  addTodo(todoData: any): Observable<any> {
    const newTodo = {
      ...todoData,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    return this.http.post<any>(`${this.baseUrl}/todos`, newTodo).pipe(
      tap(response => {
        this.refreshSubject.next({
          action: 'add_todo',
          message: `New task added: ${response.title}`
        });
      })
    );
  }

  updateTodo(id: string, updates: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/todos/${id}`, updates).pipe(
      tap(() => {
        this.refreshSubject.next({
          action: 'update_todo',
          message: 'Task updated'
        });
      })
    );
  }

  deleteTodo(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/todos/${id}`).pipe(
      tap(() => {
        this.refreshSubject.next({
          action: 'delete_todo',
          message: 'Task deleted'
        });
      })
    );
  }

  // ============ AUTH ============
  signUp(userData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/register`, {
      fullName: userData.fullName,
      email: userData.email,
      password: userData.password,
      country: userData.country,
      state: userData.state,
      role: 'student'
    }).pipe(
      tap(response => {
        if (this.isBrowser()) {
          localStorage.setItem('currentUser', JSON.stringify(response));
        }
        this.loggedInStatus.next(true);
        this.currentUserSubject.next(response);
        this.refreshSubject.next({
          action: 'signup',
          name: response.fullName,
          message: `New user registered: ${response.fullName}`
        });
      })
    );
  }

  login(credentials: LoginCredentials): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/login`, credentials).pipe(
      tap(response => {
        if (this.isBrowser()) {
          localStorage.setItem('currentUser', JSON.stringify(response));
          console.log('User saved with token:', response.fullName);
        }
        this.loggedInStatus.next(true);
        this.currentUserSubject.next(response);
        this.refreshSubject.next({
          action: 'login',
          name: response.fullName,
          message: `User logged in: ${response.fullName} (${response.role})`
        });
      })
    );
  }

  logout() {
    const user = this.getCurrentUser();
    if (this.isBrowser()) {
      localStorage.removeItem('currentUser');
    }
    this.loggedInStatus.next(false);
    this.currentUserSubject.next(null);
    if (user && this.isBrowser()) {
      this.refreshSubject.next({
        action: 'logout',
        name: user.fullName,
        message: `Logged out: ${user.fullName}`
      });
    }
  }

  // ============ PROFILE ============
  getUserProfile(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/auth/profile`, {
      headers: this.getAuthHeaders()
    });
  }

  updateProfile(profileData: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/auth/profile`, profileData, {
      headers: this.getAuthHeaders()
    }).pipe(
      tap(response => {
        if (this.isBrowser()) {
          const currentUser = this.getCurrentUser();
          const updatedUser = { ...currentUser, ...response };
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
          this.currentUserSubject.next(updatedUser);
        }
      })
    );
  }

  // ============ UTILITY METHODS ============
  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private setUserInStorage(user: any) {
    if (this.isBrowser()) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    }
  }

  private getUserFromStorage(): any | null {
    if (this.isBrowser()) {
      const user = localStorage.getItem('currentUser');
      return user ? JSON.parse(user) : null;
    }
    return null;
  }

  getCurrentUser(): any | null {
    return this.currentUserSubject.getValue();
  }

  isLoggedIn(): boolean {
    if (this.isBrowser()) {
      return !!localStorage.getItem('currentUser');
    }
    return false;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  }

  public setLoading(state: boolean): void {
    this.loadingSubject.next(state);
  }

  private updateStudentCount() {
    this.getStudentsList().subscribe(students =>
      this.studentCountSubject.next(students.length)
    );
  }

  refreshStudentList() {
    this.refreshSubject.next({
      action: 'refresh',
      time: new Date(),
      message: 'Manual refresh triggered'
    });
  }

  // Theme methods
  toggleTheme() {
    const current = this.theme.value;
    const next = current === 'light' ? 'dark' : 'light';
    this.theme.next(next);
    if (this.isBrowser()) {
      localStorage.setItem('theme', next);
    }
  }

  //  getAuthHeaders with proper return type
  private getAuthHeaders(): { Authorization: string } | {} {
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) {
      return {};
    }
    
    try {
      const user = JSON.parse(userStr);
      const token = user.token;
      if (token) {
        return { Authorization: `Bearer ${token}` };
      }
      return {};
    } catch {
      return {};
    }
  }

  // ============ ROLE & PERMISSION METHODS ============
  getCurrentUserRole(): UserRole | null {
    const user = this.getCurrentUser();
    if (!user) return null;
    if (user.role === 'user') return 'student';
    if (user.role === 'admin') return 'admin';
    return null;
  }

  hasRole(role: UserRole): boolean {
    const userRole = this.getCurrentUserRole();
    return userRole === role;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    const userRole = this.getCurrentUserRole();
    return userRole ? roles.includes(userRole) : false;
  }

  hasPermission(permission: Permission): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    if (user.role === 'admin') return true;
    const userRole = this.getCurrentUserRole();
    if (!userRole) return false;
    const permissions = ROLE_PERMISSIONS[userRole];
    return permissions.includes(permission);
  }

  hasAnyPermission(permissions: Permission[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    if (user.role === 'admin') return true;
    const userRole = this.getCurrentUserRole();
    if (!userRole) return false;
    const userPermissions = ROLE_PERMISSIONS[userRole];
    return permissions.some(p => userPermissions.includes(p));
  }

  hasAllPermissions(permissions: Permission[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    if (user.role === 'admin') return true;
    const userRole = this.getCurrentUserRole();
    if (!userRole) return false;
    const userPermissions = ROLE_PERMISSIONS[userRole];
    return permissions.every(p => userPermissions.includes(p));
  }

  getCurrentLoadingState(): boolean {
    return this.loadingSubject.getValue();
  }

  getCurrentStudentCount(): number {
    return this.studentCountSubject.getValue();
  }

  getLastOperationMessage(): string {
    return this.lastOperationSubject.getValue();
  }

  getCurrentTheme() {
    return this.theme.value;
  }
}