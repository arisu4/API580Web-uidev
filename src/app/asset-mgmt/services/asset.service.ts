import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AssetDTO {
  assetId?: number;
  assetTag: string;
  assetName: string;
  coeId?: number;
  coeName?: string; // Added field for COE name from backend
  description?: string;
}

export interface AssetCreateDTO {
  assetTag: string;
  assetName: string;
  coeId?: number;
  coeName?: string; // Optional for create operations
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/asset`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<AssetDTO[]> {
    return this.http.get<AssetDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<AssetDTO> {
    return this.http.get<AssetDTO>(`${this.apiUrl}/${id}`);
  }

  create(data: AssetCreateDTO): Observable<AssetDTO> {
    return this.http.post<AssetDTO>(this.apiUrl, data);
  }

  update(id: number, data: AssetDTO): Observable<AssetDTO> {
    return this.http.put<AssetDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getAssetsByCircuitOrEquipment(coeId: number): Observable<AssetDTO[]> {
    return this.http.get<AssetDTO[]>(`${this.apiUrl}/by-coe/${coeId}`);
  }
}
