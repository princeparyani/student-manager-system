import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { Student } from '../app/services/student';
import { Permission } from '../app/models/user.model';

@Directive({
  selector: '[appHasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private hasView = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private studentService: Student
  ) {}

  @Input() set appHasPermission(permissions: Permission | Permission[]) {
    const permissionsArray = Array.isArray(permissions) ? permissions : [permissions];
    
    const hasPermission = this.studentService.hasAnyPermission(permissionsArray);
    
    if (hasPermission && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasPermission && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}