import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartMeasurementSandErosionDTO {
  measurementId?: number;
  partId?: number;
  measurementDate?: string;
  sandErosionAllocated?: string;
  sandErosionActive?: string;
  useExpertPofSandErosion?: string;
  expertPofSandErosion?: string;
  initialDamageDateSandErosion?: string;
  initialDamageMeanSandErosion?: number;
  initialDamageSdSandErosion?: number;
  initialDamageCovSandErosion?: number;
  useExpertRateSandErosion?: string;
  expertMeanSandErosion?: number;
  expertSdSandErosion?: number;
  expertCovSandErosion?: number;
  totalMassFlow?: number;
  sandMassFlow?: number;
  gasFractionVolume?: number;
  suppressInspDateSandErosion?: string;
  useExpertInspDateSandErosion?: string;
  expertInspDateSandErosion?: string;
  useExpertInspTaskSandErosion?: string;
  expertInspTaskSandErosion?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartMeasurementSandErosionService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-measurement-sand-erosion`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartMeasurementSandErosionDTO[]> {
    return this.http.get<PartMeasurementSandErosionDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartMeasurementSandErosionDTO> {
    return this.http.get<PartMeasurementSandErosionDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartMeasurementSandErosionDTO[]> {
    return this.http.get<PartMeasurementSandErosionDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(data: PartMeasurementSandErosionDTO): Observable<PartMeasurementSandErosionDTO> {
    return this.http.post<PartMeasurementSandErosionDTO>(this.apiUrl, data);
  }

  update(id: number, data: PartMeasurementSandErosionDTO): Observable<PartMeasurementSandErosionDTO> {
    return this.http.put<PartMeasurementSandErosionDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}