import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartMeasurementOtherDegradationDTO {
  measurementId?: number;
  partId?: number;
  measurementDate?: string;
  otherDegradationActive?: string;
  otherDegradationType?: string;
  expertPof?: string;
  expertMean?: number;
  expertSd?: number;
  expertCov?: number;
  suppressInspDateOther?: string;
  useExpertInspDateOther?: string;
  expertInspDateOther?: string;
  useExpertInspTaskOther?: string;
  expertInspTaskOther?: string;
  initialDamageDate?: string;
  initialDamageMean?: number;
  initialDamageSd?: number;
  initialDamageCov?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PartMeasurementOtherDegradationService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-measurement-other-degradation`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartMeasurementOtherDegradationDTO[]> {
    return this.http.get<PartMeasurementOtherDegradationDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartMeasurementOtherDegradationDTO> {
    return this.http.get<PartMeasurementOtherDegradationDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartMeasurementOtherDegradationDTO[]> {
    return this.http.get<PartMeasurementOtherDegradationDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(data: PartMeasurementOtherDegradationDTO): Observable<PartMeasurementOtherDegradationDTO> {
    return this.http.post<PartMeasurementOtherDegradationDTO>(this.apiUrl, data);
  }

  update(id: number, data: PartMeasurementOtherDegradationDTO): Observable<PartMeasurementOtherDegradationDTO> {
    return this.http.put<PartMeasurementOtherDegradationDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}