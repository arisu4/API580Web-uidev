import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartMeasurementWaterCorrosionDTO {
  measurementId?: number;
  partId?: number;
  measurementDate?: string;
  waterCorrosionAllocated?: string;
  waterCorrosionActive?: string;
  useExpertPofWaterCorrosion?: string;
  expertPofWaterCorrosion?: string;
  initialDamageDateWaterCorrosion?: string;
  initialDamageMeanWaterCorrosion?: number;
  initialDamageSdWaterCorrosion?: number;
  initialDamageCovWaterCorrosion?: number;
  useExpertRateWaterCorrosion?: string;
  expertMeanWaterCorrosion?: number;
  expertSdWaterCorrosion?: number;
  expertCovWaterCorrosion?: number;
  clConcentrationWeight?: number;
  suppressInspDateWaterCorrosion?: string;
  useExpertInspDateWaterCorrosion?: string;
  expertInspDateWaterCorrosion?: string;
  useExpertInspTaskWaterCorrosion?: string;
  expertInspTaskWaterCorrosion?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartMeasurementWaterCorrosionService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-measurement-water-corrosion`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartMeasurementWaterCorrosionDTO[]> {
    return this.http.get<PartMeasurementWaterCorrosionDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartMeasurementWaterCorrosionDTO> {
    return this.http.get<PartMeasurementWaterCorrosionDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartMeasurementWaterCorrosionDTO[]> {
    return this.http.get<PartMeasurementWaterCorrosionDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(data: PartMeasurementWaterCorrosionDTO): Observable<PartMeasurementWaterCorrosionDTO> {
    return this.http.post<PartMeasurementWaterCorrosionDTO>(this.apiUrl, data);
  }

  update(id: number, data: PartMeasurementWaterCorrosionDTO): Observable<PartMeasurementWaterCorrosionDTO> {
    return this.http.put<PartMeasurementWaterCorrosionDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}