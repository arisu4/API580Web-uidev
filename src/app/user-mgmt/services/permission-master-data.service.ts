import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SystemModuleDTO {
  id?: number;
  moduleName: string;
  moduleCode: string;
  description?: string;
  isActive?: boolean;
}

export interface PermissionLevelDTO {
  id?: number;
  levelName: string;
  levelOrder: number;
  description?: string;
  isActive?: boolean;
}

export interface ResourceDTO {
  id?: number;
  resourceName: string;
  resourceCode: string;
  systemModuleId: number;
  description?: string;
  isActive?: boolean;
}

export interface ActionDTO {
  id?: number;
  actionName: string;
  actionCode: string;
  description?: string;
  isActive?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionMasterDataService {
  private readonly baseUrl = environment.apiBaseUrl || 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // System Module methods
  getSystemModules(): Observable<SystemModuleDTO[]> {
    return this.http.get<SystemModuleDTO[]>(`${this.baseUrl}/api/md/system-modules`);
  }

  getSystemModuleById(id: number): Observable<SystemModuleDTO> {
    return this.http.get<SystemModuleDTO>(`${this.baseUrl}/api/md/system-modules/${id}`);
  }

  createSystemModule(data: SystemModuleDTO): Observable<SystemModuleDTO> {
    return this.http.post<SystemModuleDTO>(`${this.baseUrl}/api/md/system-modules`, data);
  }

  updateSystemModule(id: number, data: SystemModuleDTO): Observable<SystemModuleDTO> {
    return this.http.put<SystemModuleDTO>(`${this.baseUrl}/api/md/system-modules/${id}`, data);
  }

  deleteSystemModule(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/md/system-modules/${id}`);
  }

  // Permission Level methods
  getPermissionLevels(): Observable<PermissionLevelDTO[]> {
    return this.http.get<PermissionLevelDTO[]>(`${this.baseUrl}/api/md/permission-levels`);
  }

  getPermissionLevelById(id: number): Observable<PermissionLevelDTO> {
    return this.http.get<PermissionLevelDTO>(`${this.baseUrl}/api/md/permission-levels/${id}`);
  }

  createPermissionLevel(data: PermissionLevelDTO): Observable<PermissionLevelDTO> {
    return this.http.post<PermissionLevelDTO>(`${this.baseUrl}/api/md/permission-levels`, data);
  }

  updatePermissionLevel(id: number, data: PermissionLevelDTO): Observable<PermissionLevelDTO> {
    return this.http.put<PermissionLevelDTO>(`${this.baseUrl}/api/md/permission-levels/${id}`, data);
  }

  deletePermissionLevel(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/md/permission-levels/${id}`);
  }

  // Resource methods
  getResources(): Observable<ResourceDTO[]> {
    return this.http.get<ResourceDTO[]>(`${this.baseUrl}/api/md/resources`);
  }

  getResourceById(id: number): Observable<ResourceDTO> {
    return this.http.get<ResourceDTO>(`${this.baseUrl}/api/md/resources/${id}`);
  }

  createResource(data: ResourceDTO): Observable<ResourceDTO> {
    return this.http.post<ResourceDTO>(`${this.baseUrl}/api/md/resources`, data);
  }

  updateResource(id: number, data: ResourceDTO): Observable<ResourceDTO> {
    return this.http.put<ResourceDTO>(`${this.baseUrl}/api/md/resources/${id}`, data);
  }

  deleteResource(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/md/resources/${id}`);
  }

  // Action methods
  getActions(): Observable<ActionDTO[]> {
    return this.http.get<ActionDTO[]>(`${this.baseUrl}/api/md/actions`);
  }

  getActionById(id: number): Observable<ActionDTO> {
    return this.http.get<ActionDTO>(`${this.baseUrl}/api/md/actions/${id}`);
  }

  createAction(data: ActionDTO): Observable<ActionDTO> {
    return this.http.post<ActionDTO>(`${this.baseUrl}/api/md/actions`, data);
  }

  updateAction(id: number, data: ActionDTO): Observable<ActionDTO> {
    return this.http.put<ActionDTO>(`${this.baseUrl}/api/md/actions/${id}`, data);
  }

  deleteAction(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/api/md/actions/${id}`);
  }
}