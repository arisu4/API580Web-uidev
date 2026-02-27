import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface Permission {
  id: number;
  permissionName: string;
  description: string;
  systemModule: string;
  permissionLevel: string;
  resource: string | null;
  action: string | null;
  isActive: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private apiUrl = `${environment.apiBaseUrl}/api/um/userprofile/permissions`;
  private userPermissionsSubject = new BehaviorSubject<Permission[]>([]);
  public userPermissions$ = this.userPermissionsSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Load current user's permissions from backend
   */
loadUserPermissions(): Observable<Permission[]> {
  console.warn('Permissions API not available, using demo permissions');

  const demoPermissions: Permission[] = [
    {
      id: 1,
      permissionName: 'ALL_ACCESS',
      description: 'Demo full access',
      systemModule: '*',
      permissionLevel: 'ALL',
      resource: '*',
      action: '*',
      isActive: true
    }
  ];

  this.userPermissionsSubject.next(demoPermissions);
  return of(demoPermissions);
}


  /**
   * Get current permissions from cache
   */
  getCurrentPermissions(): Permission[] {
    return this.userPermissionsSubject.value;
  }

  /**
   * Clear permissions (on logout)
   */
  clearPermissions(): void {
    this.userPermissionsSubject.next([]);
  }

  /**
   * Check if user has permission for a specific module
   */
  hasModulePermission(module: string): boolean {
    const permissions = this.getCurrentPermissions();
    const moduleUpper = module?.toUpperCase();
    console.log('Checking module permission for:', module);
    console.log('Available permissions:', permissions);
    const result = permissions.some(p => 
      p.isActive && 
      (p.systemModule?.toUpperCase() === moduleUpper || p.systemModule === "*")
    );
    console.log('Has permission:', result);
    return result;
  }

  /**
   * Check if user has permission for a specific resource in a module
   */
  hasResourcePermission(module: string, resource: string): boolean {
    const permissions = this.getCurrentPermissions();
    const moduleUpper = module?.toUpperCase();
    const resourceUpper = resource?.toUpperCase();
    console.log('Checking module +resource permission for:', module, '/' ,resource);
    console.log('Available permissions:', permissions);
    const result = permissions.some(p => 
      p.isActive && 
      (p.systemModule?.toUpperCase() === moduleUpper || p.systemModule === "*") &&
      (p.resource === "*" || p.resource?.toUpperCase() === resourceUpper)
    );
    console.log('Has resource permission:', result);
    return result;
  }

  /**
   * Check if user has permission for a specific action on a resource
   */
  hasActionPermission(module: string, resource: string, action: string): boolean {
    const permissions = this.getCurrentPermissions();
    const moduleUpper = module?.toUpperCase();
    const resourceUpper = resource?.toUpperCase();
    const actionUpper = action?.toUpperCase();
    console.log('Checking module +resource +action permission for:', module, '/' ,resource, '/', action);
    console.log('Available permissions:', permissions);

    const result = permissions.some(p => 
        p.isActive &&
        (p.systemModule?.toUpperCase() === moduleUpper || p.systemModule === "*") &&
        (p.resource === "*" || p.resource?.toUpperCase() === resourceUpper) &&
        (p.action === "*" || p.action?.toUpperCase() === actionUpper)
    );
    console.log('Has action permission:', result);
    return result;
  }
}
     
