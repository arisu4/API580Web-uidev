import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UserRoleDTO {
  userId: number;
  roleId: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {
  private apiUrl = `${environment.apiBaseUrl}/api/um/userrole`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<UserRoleDTO[]> {
    return this.http.get<UserRoleDTO[]>(this.apiUrl);
  }

  getByUserId(userId: number): Observable<UserRoleDTO[]> {
    return this.http.get<UserRoleDTO[]>(`${this.apiUrl}/user/${userId}`);
  }

  getByRoleId(roleId: number): Observable<UserRoleDTO[]> {
    return this.http.get<UserRoleDTO[]>(`${this.apiUrl}/role/${roleId}`);
  }

  create(data: UserRoleDTO): Observable<UserRoleDTO> {
    return this.http.post<UserRoleDTO>(this.apiUrl, data);
  }

  delete(userId: number, roleId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}/${roleId}`);
  }

  // Utility method to assign multiple roles to a user
  assignRolesToUser(userId: number, roleIds: number[]): Observable<UserRoleDTO[]> {
    const assignments = roleIds.map(roleId => ({ userId, roleId }));
    return new Observable(observer => {
      const results: UserRoleDTO[] = [];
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
    });
  }
}
