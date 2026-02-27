import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartMeasurementCo2CorrosionDTO {
  measurementId?: number;
  partId?: number;
  measurementDate?: Date;
  co2CorrosionAllocated?: string;
  co2CorrosionActive?: string;
  useExpertPofCo2Corrosion?: string;
  expertPofCo2Corrosion?: string;
  initialDamageDateCo2Corrosion?: Date;
  initialDamageMeanCo2Corrosion?: number;
  initialDamageSdCo2Corrosion?: number;
  initialDamageCovCo2Corrosion?: number;
  useExpertRateCo2Corrosion?: string;
  expertMeanCo2Corrosion?: number;
  expertSdCo2Corrosion?: number;
  expertCovCo2Corrosion?: number;
  co2H2sPressure?: number;
  co2ContentVolume?: number;
  co2Fugacity?: number;
  co2Scaling?: string;
  ph?: number;
  co2CondensationRate?: number;
  glycolWeightFraction?: number;
  co2H2sFactor?: number;
  co2InhibitorEfficiency?: number;
  waterWetting?: string;
  corrosionType?: string;
  expertLocalRateFactor?: number;
  expertUniformRateFactor?: number;
  suppressInspDateCo2Corrosion?: string;
  useExpertInspDateCo2Corrosion?: string;
  expertInspDateCo2Corrosion?: Date;
  useExpertInspTaskCo2Corrosion?: string;
  expertInspTaskCo2Corrosion?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartMeasurementCo2CorrosionService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-measurement-co2-corrosion`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartMeasurementCo2CorrosionDTO[]> {
    return this.http.get<PartMeasurementCo2CorrosionDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartMeasurementCo2CorrosionDTO> {
    return this.http.get<PartMeasurementCo2CorrosionDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartMeasurementCo2CorrosionDTO[]> {
    return this.http.get<PartMeasurementCo2CorrosionDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(measurementData: PartMeasurementCo2CorrosionDTO): Observable<PartMeasurementCo2CorrosionDTO> {
    return this.http.post<PartMeasurementCo2CorrosionDTO>(this.apiUrl, measurementData);
  }

  update(id: number, measurementData: PartMeasurementCo2CorrosionDTO): Observable<PartMeasurementCo2CorrosionDTO> {
    return this.http.put<PartMeasurementCo2CorrosionDTO>(`${this.apiUrl}/${id}`, measurementData);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}