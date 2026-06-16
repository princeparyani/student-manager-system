import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, CanActivate, RouterStateSnapshot } from "@angular/router";
import { Student } from "../services/student";
import { Router } from "@angular/router";

@Injectable({
  providedIn: 'root'
})


export class AdminGuard implements CanActivate{

    constructor(
    private studentService : Student,
    private router : Router
    ) {}

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
        if(this.studentService.isLoggedIn() && this.studentService.isAdmin()) {
            console.log('Admin access granted');
            return true;
        }
        console.log('admin access denied - you are redirecting to the home!!!');
        this.router.navigate(['/home']);
        return false;
    }

}