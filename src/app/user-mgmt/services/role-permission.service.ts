import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface RolePermissionDTO {
  roleId: number;
  permissionId: number;
}

@Injectable({
  providedIn: 'root'
})
export class RolePermissionService {
  private apiUrl = `${environment.apiBaseUrl}/api/um/rolepermission`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<RolePermissionDTO[]> {
    return this.http.get<RolePermissionDTO[]>(this.apiUrl);
  }

  getByRoleId(roleId: number): Observable<RolePermissionDTO[]> {
    return this.http.get<RolePermissionDTO[]>(`${this.apiUrl}/role/${roleId}`);
  }

  getByPermissionId(permissionId: number): Observable<RolePermissionDTO[]> {
    return this.http.get<RolePermissionDTO[]>(`${this.apiUrl}/permission/${permissionId}`);
  }

  create(data: RolePermissionDTO): Observable<RolePermissionDTO> {
    return this.http.post<RolePermissionDTO>(this.apiUrl, data);
  }

  delete(roleId: number, permissionId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${roleId}/${permissionId}`);
  }

  // Utility method to assign multiple permissions to a role
  // This will first clear existing permissions then assign new ones
  assignPermissionsToRole(roleId: number, permissionIds: number[]): Observable<RolePermissionDTO[]> {
    return new Observable(observer => {
      // First, get existing permissions for this role
      this.getByRoleId(roleId).subscribe({
        next: (existingPermissions) => {
          // Create delete operations for existing permissions
          const deleteOperations = existingPermissions.map(rp => 
            this.delete(rp.roleId, rp.permissionId)
          );
          
          // Execute all delete operations
          if (deleteOperations.length > 0) {
            let deleteCompleted = 0;
            let hasDeleteError = false;
            
            deleteOperations.forEach(deleteOp => {
              deleteOp.subscribe({
                next: () => {
                  deleteCompleted++;
                  if (deleteCompleted === deleteOperations.length && !hasDeleteError) {
                    this.createNewPermissions(roleId, permissionIds, observer);
                  }
                },
                error: (error) => {
                  if (!hasDeleteError) {
                    hasDeleteError = true;
                    observer.error(error);
                  }
                }
              });
            });
          } else {
            // No existing permissions to delete, directly create new ones
            this.createNewPermissions(roleId, permissionIds, observer);
          }
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }

  private createNewPermissions(roleId: number, permissionIds: number[], observer: any): void {
    const assignments = permissionIds.map(permissionId => ({ roleId, permissionId }));
    const results: RolePermissionDTO[] = [];
    let completed = 0;
    
    if (assignments.length === 0) {
      observer.next([]);
      observer.complete();
      return;
    }
    
    assignments.forEach(assignment => {
      this.create(assignment).subscribe({
        next: (result) => {
          results.push(result);
          completed++;
          if (completed === assignments.length) {
            observer.next(results);
            observer.complete();
          }
        },
        error: (error) => {
          observer.error(error);
        }
      });
    });
  }
}
