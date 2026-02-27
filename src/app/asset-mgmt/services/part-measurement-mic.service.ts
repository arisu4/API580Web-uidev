import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartMeasurementMicDTO {
  measurementId?: number;
  partId?: number;
  measurementDate?: string;
  micAllocated?: string;
  micActive?: string;
  useExpertPofMic?: string;
  expertPofMic?: string;
  suppressInspDateMic?: string;
  useExpertInspDateMic?: string;
  expertInspDateMic?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartMeasurementMicService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-measurement-mic`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartMeasurementMicDTO[]> {
    return this.http.get<PartMeasurementMicDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartMeasurementMicDTO> {
    return this.http.get<PartMeasurementMicDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartMeasurementMicDTO[]> {
    return this.http.get<PartMeasurementMicDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(data: PartMeasurementMicDTO): Observable<PartMeasurementMicDTO> {
    return this.http.post<PartMeasurementMicDTO>(this.apiUrl, data);
  }

  update(id: number, data: PartMeasurementMicDTO): Observable<PartMeasurementMicDTO> {
    return this.http.put<PartMeasurementMicDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}