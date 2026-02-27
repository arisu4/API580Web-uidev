import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartMeasurementExternalSccDTO {
  measurementId?: number;
  partId?: number;
  measurementDate?: string;
  externalSccAllocated?: string;
  externalSccActive?: string;
  useExpertPofExternalScc?: string;
  expertPofExternalScc?: string;
  suppressInspDateExternalScc?: string;
  useExpertInspDateExternalScc?: string;
  expertInspDateExternalScc?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartMeasurementExternalSccService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-measurement-external-scc`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartMeasurementExternalSccDTO[]> {
    return this.http.get<PartMeasurementExternalSccDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartMeasurementExternalSccDTO> {
    return this.http.get<PartMeasurementExternalSccDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartMeasurementExternalSccDTO[]> {
    return this.http.get<PartMeasurementExternalSccDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(data: PartMeasurementExternalSccDTO): Observable<PartMeasurementExternalSccDTO> {
    return this.http.post<PartMeasurementExternalSccDTO>(this.apiUrl, data);
  }

  update(id: number, data: PartMeasurementExternalSccDTO): Observable<PartMeasurementExternalSccDTO> {
    return this.http.put<PartMeasurementExternalSccDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}