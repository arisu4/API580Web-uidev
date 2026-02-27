import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartDesignDTO {
  designId?: number;
  partId?: number;
  nominalThickness?: number;
  outsideDiameter?: number;
  length?: number;
  material?: string;
  materialDescription?: string;
  designLife?: number;
  jointEfficiency?: number;
  minDesignPressure?: number;
  maxDesignPressure?: number;
  minDesignTemperature?: number;
  maxDesignTemperature?: number;
  insulated?: string;
  insulationCondition?: string;
  insulationDate?: Date;
  waterRetaining?: string;
  internalCoating?: string;
  internalCoatingCondition?: string;
  internalCoatingDate?: Date;
  externalCoating?: string;
  externalCoatingCondition?: string;
  externalCoatingDate?: Date;
  coatingType?: string;
  liner?: string;
  linerType?: string;
  linerDate?: Date;
  linerCondition?: string;
  linerMaterial?: string;
  linerThickness?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PartDesignService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/part-design`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PartDesignDTO[]> {
    return this.http.get<PartDesignDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<PartDesignDTO> {
    return this.http.get<PartDesignDTO>(`${this.apiUrl}/${id}`);
  }

  getByPartId(partId: number): Observable<PartDesignDTO[]> {
    return this.http.get<PartDesignDTO[]>(`${this.apiUrl}/by-part/${partId}`);
  }

  create(designData: PartDesignDTO): Observable<PartDesignDTO> {
    return this.http.post<PartDesignDTO>(this.apiUrl, designData);
  }

  update(id: number, designData: PartDesignDTO): Observable<PartDesignDTO> {
    return this.http.put<PartDesignDTO>(`${this.apiUrl}/${id}`, designData);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}