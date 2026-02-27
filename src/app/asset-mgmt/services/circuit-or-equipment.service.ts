import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CircuitOrEquipmentDTO {
  coeId: number;
  coeName: string;
  coeType: number;
  processUnitIds: number[];
  description: string;
}

export interface CircuitOrEquipmentCreateDTO {
  coeName: string;
  coeType: number;
  processUnitIds: number[];
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CircuitOrEquipmentService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/circuit-or-equipment`;

  constructor(private http: HttpClient) {}

  getAllCircuits(): Observable<CircuitOrEquipmentDTO[]> {
    return this.http.get<CircuitOrEquipmentDTO[]>(`${this.apiUrl}/circuit`);
  }

  getAllEquipment(): Observable<CircuitOrEquipmentDTO[]> {
    return this.http.get<CircuitOrEquipmentDTO[]>(`${this.apiUrl}/equipment`);
  }

  getAll(): Observable<CircuitOrEquipmentDTO[]> {
    return this.http.get<CircuitOrEquipmentDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<CircuitOrEquipmentDTO> {
    return this.http.get<CircuitOrEquipmentDTO>(`${this.apiUrl}/${id}`);
  }

  getByType(typeId: number): Observable<CircuitOrEquipmentDTO[]> {
    return this.http.get<CircuitOrEquipmentDTO[]>(`${this.apiUrl}/by-type/${typeId}`);
  }

  create(data: CircuitOrEquipmentCreateDTO): Observable<CircuitOrEquipmentDTO> {
    return this.http.post<CircuitOrEquipmentDTO>(this.apiUrl, data);
  }

  update(id: number, data: CircuitOrEquipmentDTO): Observable<CircuitOrEquipmentDTO> {
    return this.http.put<CircuitOrEquipmentDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
