import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CircuitOrEquipmentTypeDTO {
  id: number;
  name: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class CircuitOrEquipmentTypeService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/md/circuit-or-equipment-types`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CircuitOrEquipmentTypeDTO[]> {
    return this.http.get<CircuitOrEquipmentTypeDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<CircuitOrEquipmentTypeDTO> {
    return this.http.get<CircuitOrEquipmentTypeDTO>(`${this.apiUrl}/${id}`);
  }

  create(data: Omit<CircuitOrEquipmentTypeDTO, 'id'>): Observable<CircuitOrEquipmentTypeDTO> {
    return this.http.post<CircuitOrEquipmentTypeDTO>(this.apiUrl, data);
  }

  update(id: number, data: Omit<CircuitOrEquipmentTypeDTO, 'id'>): Observable<CircuitOrEquipmentTypeDTO> {
    return this.http.put<CircuitOrEquipmentTypeDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
