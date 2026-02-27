/**
 * CML management service calls
 * 
 * Change history
 * ===============
 * 06 Dec, 2025: Created
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CML } from '../../core/model/cml';

@Injectable({
  providedIn: 'root'
})
export class CMLService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/corrosionmonitoringlocation`;
  
  constructor(private http: HttpClient) { }

  getCMLList(): Observable<CML[]> {
  	return this.http.get<CML[]>(this.apiUrl);
  }
  
  saveCML(cmlItem: CML): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}`, cmlItem);
  }

  deleteCML(cmlId : number): Observable<void> {
	return this.http.delete<void>(`${this.apiUrl}/${cmlId}`);
  }
  
}
