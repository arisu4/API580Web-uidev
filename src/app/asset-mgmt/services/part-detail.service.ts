import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartDetailDTO {
  detailId?: number;
  partId?: number;
  pofMethod?: string;
  qualitativePof?: string;
  initialDamageDate?: string;
  initialDamageMean?: number;
  initialDamageSd?: number;
  initialDamageCov?: number;
  externalExposure?: string;
  minimumThicknessOption?: string;
  minimumThicknessExpert?: number;
  cofMethod?: string;
  cofCategoryEconomic?: string;
  cofCategorySafety?: string;
  cofCategoryEnvironmental?: string;
  useExpertCofEconomic?: string;
  expertCofEconomic?: string;
  useExpertCofSafety?: string;
  expertCofSafety?: string;
  useExpertCofEnvironmental?: string;
  expertCofEnvironmental?: string;
  otherCof?: string;
  productionAffected?: string;
  repairCategory?: string;
  prodLossProfile?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartDetailService {
  private apiUrl = `${environment.apiBaseUrl}/api/am/part-detail`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartDetailDTO[]> {
    return this.http.get<PartDetailDTO[]>(this.apiUrl);
  }

  getByPartId(partId: number): Observable<PartDetailDTO[]> {
    return this.http.get<PartDetailDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  getById(id: number): Observable<PartDetailDTO> {
    return this.http.get<PartDetailDTO>(`${this.apiUrl}/${id}`);
  }

  create(partDetail: PartDetailDTO): Observable<PartDetailDTO> {
    return this.http.post<PartDetailDTO>(this.apiUrl, partDetail);
  }

  update(id: number, partDetail: PartDetailDTO): Observable<PartDetailDTO> {
    return this.http.put<PartDetailDTO>(`${this.apiUrl}/${id}`, partDetail);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}