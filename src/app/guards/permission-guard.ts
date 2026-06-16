import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { Student } from '../services/student';
import { Permission } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {
  
  constructor(
    private studentService: Student,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    const requiredPermissions = route.data['permissions'] as Permission[];
    
    console.log('🔍 PermissionGuard - Required permissions:', requiredPermissions);
    
    const hasPermission = this.studentService.hasAllPermissions(requiredPermissions);
    
    if (hasPermission) {
      console.log('✅ Permission granted');
      return true;
    }
    
    console.log('❌ Permission denied');
    this.router.navigate(['/unauthorized']);
    return false;
  }
}