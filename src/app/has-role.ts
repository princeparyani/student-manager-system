import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { UserRole } from '../app/models/user.model';
import { Student } from './services/student';

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective {
  private hasView = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private studentService: Student
  ) {}

  @Input() set appHasRole(roles: UserRole | UserRole[]) {
    const userRole = this.studentService.getCurrentUserRole();
    const rolesArray = Array.isArray(roles) ? roles : [roles];
    
    const hasRole = userRole ? rolesArray.includes(userRole) : false;
    
    if (hasRole && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasRole && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}