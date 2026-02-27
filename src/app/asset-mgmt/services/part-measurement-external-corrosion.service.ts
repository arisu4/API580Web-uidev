import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartMeasurementExternalCorrosionDTO {
  measurementId?: number;
  partId?: number;
  measurementDate?: Date;
  externalCorrosionAllocated?: string;
  externalCorrosionActive?: string;
  useExpertPofExternalCorrosion?: string;
  expertPofExternalCorrosion?: string;
  initialDamageDateExternalCorrosion?: Date;
  initialDamageMeanExternalCorrosion?: number;
  initialDamageSdExternalCorrosion?: number;
  initialDamageCovExternalCorrosion?: number;
  useExpertRateExternalCorrosion?: string;
  expertMeanExternalCorrosion?: number;
  expertSdExternalCorrosion?: number;
  expertCovExternalCorrosion?: number;
  suppressInspDateExternalCorrosion?: string;
  useExpertInspDateExternalCorrosion?: string;
  expertInspDateExternalCorrosion?: Date;
  useExpertInspTaskExternalCorrosion?: string;
  expertInspTaskExternalCorrosion?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartMeasurementExternalCorrosionService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-measurement-external-corrosion`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartMeasurementExternalCorrosionDTO[]> {
    return this.http.get<PartMeasurementExternalCorrosionDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartMeasurementExternalCorrosionDTO> {
    return this.http.get<PartMeasurementExternalCorrosionDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartMeasurementExternalCorrosionDTO[]> {
    return this.http.get<PartMeasurementExternalCorrosionDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(measurementData: PartMeasurementExternalCorrosionDTO): Observable<PartMeasurementExternalCorrosionDTO> {
    return this.http.post<PartMeasurementExternalCorrosionDTO>(this.apiUrl, measurementData);
  }

  update(id: number, measurementData: PartMeasurementExternalCorrosionDTO): Observable<PartMeasurementExternalCorrosionDTO> {
    return this.http.put<PartMeasurementExternalCorrosionDTO>(`${this.apiUrl}/${id}`, measurementData);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}