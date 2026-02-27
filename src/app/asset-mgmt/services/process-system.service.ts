import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// Interface matching the API specification
export interface ProcessSystemDTO {
  systemId?: number;  // Optional for create operations
  systemName: string;
  description?: string;
  areaName?: string;
  facilityId: number;
  operatingConditionPressure?: string;
  operatingConditionTemperature?: string;
}

// Extended interface for display purposes (existing component data)
export interface ProcessSystemData extends ProcessSystemDTO {
  facilityName?: string;
  operatingConditions?: string;
  systemType?: string;
  capacity?: string;
  operatingPressure?: number;
  operatingTemperature?: number;
  installationDate?: string;
  lastInspectionDate?: string;
  nextInspectionDate?: string;
  operationalStatus?: string;
  riskLevel?: string;
  createdDate?: string;
  lastModifiedDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProcessSystemService {
  private apiUrl = `${environment.apiBaseUrl}/api/am/process-system`;

  constructor(private http: HttpClient) { }

  getAllProcessSystems(): Observable<ProcessSystemData[]> {
    return this.http.get<ProcessSystemData[]>(this.apiUrl);
  }

  getProcessSystemById(id: number): Observable<ProcessSystemData> {
    return this.http.get<ProcessSystemData>(`${this.apiUrl}/${id}`);
  }

  getProcessSystemsByFacility(facilityId: number): Observable<ProcessSystemData[]> {
    return this.http.get<ProcessSystemData[]>(`${this.apiUrl}/facility/${facilityId}`);
  }

  createProcessSystem(processSystem: Omit<ProcessSystemDTO, 'systemId'>): Observable<ProcessSystemData> {
    return this.http.post<ProcessSystemData>(this.apiUrl, processSystem);
  }

  updateProcessSystem(id: number, processSystem: Partial<ProcessSystemDTO>): Observable<ProcessSystemData> {
    return this.http.put<ProcessSystemData>(`${this.apiUrl}/${id}`, processSystem);
  }

  deleteProcessSystem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}