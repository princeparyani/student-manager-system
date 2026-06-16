// app.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth-guard';
import { Login } from './components/login/login.component';
import { Signup } from './components/signup/signup';
import { Layout } from './components/layout/layout';
import { Home } from './components/home/home';
import { StudentList } from './components/student-list/student-list';
import { Courses } from './components/courses/courses';
import { Todo } from './components/todo/todo';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./components/login/login.component').then(m => m.Login)
  },
  {
    path: 'signup',
    loadComponent: () => import('./components/signup/signup').then(m => m.Signup)
  },
  {
    path: '',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      { path: 'home', loadComponent: () => import('./components/home/home').then(m => m.Home) },
      { path: 'student-list', loadComponent: () => import('./components/student-list/student-list').then(m => m.StudentList) },
      { path: 'courses', component: Courses },
      { path: 'todo', component: Todo },
      { path: '', redirectTo: '/login', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '/login' }
];