/**
 * Anomaly management service calls
 * 
 * Change history
 * ===============
 * 12 Dec, 2025: Excel upload
 * 14 Nov, 2025: Approve/reject report
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Anomaly } from '../../core/model/inspection';

import { UploadResponseDTO } from '../../asset-mgmt/services/facility.service';

@Injectable({
  providedIn: 'root'
})
export class AnomalyService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/anomalies`;
  
  constructor(private http: HttpClient) { }

  getAnomalies(): Observable<Anomaly[]> {
  	return this.http.get<Anomaly[]>(this.apiUrl);
  }
  
  closeAnomaly(anomalyId: number, reason: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${anomalyId}/close`, 
  	{
  		reason: reason
  	});
  }
  
  // Upload DLR list from Excel file
  uploadAnomalies(file: File): Observable<UploadResponseDTO> {
    const formData = new FormData();
    formData.append('file', file);

   const result =  this.http.post<UploadResponseDTO>(`${this.apiUrl}/upload`, formData);
   return result;
  }
  
}
