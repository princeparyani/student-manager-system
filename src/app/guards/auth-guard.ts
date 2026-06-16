import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Student } from '../services/student';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(
    private studentService: Student,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    console.log(' AuthGuard created');
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    console.log(' AuthGuard checking access to:', state.url);
    
    const isLoggedIn = this.studentService.isLoggedIn();
    console.log('Is logged in?', isLoggedIn);
    
    if (isLoggedIn) {
      console.log(' Access granted');
      return true;
    }
    
    console.log(' Not logged in - redirecting to login');
    
    // Redirect to login page
    if (isPlatformBrowser(this.platformId)) {
      this.router.navigate(['/login']);
    }
    
    return false;
  }
}