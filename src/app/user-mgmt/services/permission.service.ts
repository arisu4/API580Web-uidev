import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PermissionDTO {
  id?: number;
  permissionName: string;
  description: string;
  resource?: string;
  action?: string;
  systemModule?: string;
  permissionLevel?: string;
  isActive?: boolean;
}

export interface PermissionCreateDTO {
  permissionName: string;
  description: string;
  resource?: string;
  action?: string;
  systemModule?: string;
  permissionLevel?: string;
  isActive?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private apiUrl = `${environment.apiBaseUrl}/api/um/permission`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PermissionDTO[]> {
    return this.http.get<PermissionDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PermissionDTO> {
    return this.http.get<PermissionDTO>(`${this.apiUrl}/${id}`);
  }

  create(data: PermissionCreateDTO): Observable<PermissionDTO> {
    return this.http.post<PermissionDTO>(this.apiUrl, data);
  }

  update(id: number, data: PermissionDTO): Observable<PermissionDTO> {
    return this.http.put<PermissionDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
