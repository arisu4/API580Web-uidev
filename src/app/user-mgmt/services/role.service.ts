import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface RoleDTO {
  id?: number;
  roleName: string;
  description: string;
}

export interface RoleCreateDTO {
  roleName: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private apiUrl = `${environment.apiBaseUrl}/api/um/role`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<RoleDTO[]> {
    return this.http.get<RoleDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<RoleDTO> {
    return this.http.get<RoleDTO>(`${this.apiUrl}/${id}`);
  }

  create(data: RoleCreateDTO): Observable<RoleDTO> {
    return this.http.post<RoleDTO>(this.apiUrl, data);
  }

  update(id: number, data: RoleDTO): Observable<RoleDTO> {
    return this.http.put<RoleDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
