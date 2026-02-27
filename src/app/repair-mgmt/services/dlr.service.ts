/**
 * DLR management service calls
 * 
 * Change history
 * ===============
 * 11 Dec, 2025: Upload Excel
 * 04 Dec, 2025: Created
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { DLRItem } from '../../core/model/dlr';

import { UploadResponseDTO } from '../../asset-mgmt/services/facility.service';

@Injectable({
  providedIn: 'root'
})
export class DLRService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/dlr`;
  
  constructor(private http: HttpClient) { }

  getDLRList(): Observable<DLRItem[]> {
  	return this.http.get<DLRItem[]>(this.apiUrl);
  }
  
  saveDLR(dlrItem: DLRItem): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}`, dlrItem);
  }

  deleteDLR(dlrId : number): Observable<void> {
	return this.http.delete<void>(`${this.apiUrl}/${dlrId}`);
  }
  
  // Upload DLR list from Excel file
  uploadDLRList(file: File): Observable<UploadResponseDTO> {
    const formData = new FormData();
    formData.append('file', file);

   const result =  this.http.post<UploadResponseDTO>(`${this.apiUrl}/upload`, formData);
   return result;
  }

  
}
