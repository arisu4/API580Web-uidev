import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// Interface matching the API specification
export interface ProcessUnitDTO {
  unitId?: number;  // Optional for create operations
  unitName: string;
  description?: string;
  areaName?: string;
  facilityId: number;
  operatingConditionPressure?: string;
  operatingConditionTemperature?: string;
}

// Extended interface for display purposes (existing component data)
export interface ProcessUnitData extends ProcessUnitDTO {
  facilityName?: string;
  operatingConditions?: string;
  unitType?: string;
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
export class ProcessUnitService {
  private apiUrl = `${environment.apiBaseUrl}/api/am/process-unit`;

  constructor(private http: HttpClient) { }

  getAllProcessUnits(): Observable<ProcessUnitData[]> {
    return this.http.get<ProcessUnitData[]>(this.apiUrl);
  }

  getProcessUnitById(id: number): Observable<ProcessUnitData> {
    return this.http.get<ProcessUnitData>(`${this.apiUrl}/${id}`);
  }

  getProcessUnitsByFacility(facilityId: number): Observable<ProcessUnitData[]> {
    return this.http.get<ProcessUnitData[]>(`${this.apiUrl}/facility/${facilityId}`);
  }

  createProcessUnit(processUnit: Omit<ProcessUnitDTO, 'unitId'>): Observable<ProcessUnitData> {
    return this.http.post<ProcessUnitData>(this.apiUrl, processUnit);
  }

  updateProcessUnit(id: number, processUnit: Partial<ProcessUnitDTO>): Observable<ProcessUnitData> {
    return this.http.put<ProcessUnitData>(`${this.apiUrl}/${id}`, processUnit);
  }

  deleteProcessUnit(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
