import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UploadResponseDTO } from './facility.service';

export interface PartGeneralDTO {
  generalId?: number;
  partId?: number;
  detailedAssessment?: string;
  reference?: string;
  serviceStartDate?: Date;
  micDiagnosed?: string;
  micCleaning?: string;
  micDeallegsControlled?: string;
  isolatableSection?: string;
  externalKey?: string;
  productService?: string;
  productServiceDescription?: string;
  flowRate?: number;
  minOperatingPressure?: number;
  maxOperatingPressure?: number;
  minActualPressure?: number;
  maxActualPressure?: number;
  minOperatingTemperature?: number;
  maxOperatingTemperature?: number;
  minActualTemperature?: number;
  maxActualTemperature?: number;
  waterPresent?: string;
  sandPresent?: string;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartGeneralService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-general`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartGeneralDTO[]> {
    return this.http.get<PartGeneralDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartGeneralDTO> {
    return this.http.get<PartGeneralDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartGeneralDTO[]> {
    return this.http.get<PartGeneralDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(generalData: PartGeneralDTO): Observable<PartGeneralDTO> {
    return this.http.post<PartGeneralDTO>(this.apiUrl, generalData);
  }

  update(id: number, generalData: PartGeneralDTO): Observable<PartGeneralDTO> {
    return this.http.put<PartGeneralDTO>(`${this.apiUrl}/${id}`, generalData);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  uploadPartGeneral(file: File): Observable<UploadResponseDTO> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    
    return this.http.post<UploadResponseDTO>(`${this.apiUrl}/upload`, formData);
  }
}