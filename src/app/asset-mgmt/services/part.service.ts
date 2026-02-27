import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PartDTO {
  partId?: number;
  partName: string;
  partDescription: string;
  assetId: number;
  partTypeId: number;
}

export interface PartDisplayData {
  partId?: number;
  partName: string;
  partDescription: string;
  assetId: number;
  assetName: string; // Display name (asset tag)
  partTypeId: number;
  partTypeName: string; // Display name
  facilityId?: number;
  facilityName?: string;
  processUnitId?: number;
  processUnitName?: string;
  circuitOrEquipmentId?: number;
  circuitOrEquipmentName?: string;
}

export interface PartTypeDTO {
  id: number;
  name: string;
  description: string;
}



export interface AssetDTO {
  assetId: number;
  assetTag: string;
  assetName: string;
  coeId: number;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class PartService {
  private apiUrl = `${environment.apiBaseUrl}/api/am/part`;
  private mdApiUrl = `${environment.apiBaseUrl}/api/md`;
  private assetApiUrl = `${environment.apiBaseUrl}/api/am/asset`;

  constructor(private http: HttpClient) { }

  getAllParts(): Observable<PartDisplayData[]> {
	/*
    return forkJoin({
      parts: this.http.get<PartDTO[]>(this.apiUrl),
      partTypes: this.getAllPartTypes(),
      assets: this.getAllAssets()
    }).pipe(
      map(({ parts, partTypes, assets }) => {
        return parts.map(part => this.mapToDisplayData(part, partTypes, assets));
      })
    );
	*/
	return this.http.get<PartDisplayData[]>(this.apiUrl);
  }

  getPartById(id: number): Observable<PartDisplayData> {
    return forkJoin({
      part: this.http.get<PartDTO>(`${this.apiUrl}/${id}`),
      partTypes: this.getAllPartTypes(),
      assets: this.getAllAssets()
    }).pipe(
      map(({ part, partTypes, assets }) => {
        return this.mapToDisplayData(part, partTypes, assets);
      })
    );
  }

  createPart(part: Omit<PartDTO, 'partId'>): Observable<PartDTO> {
    console.log('🌐 PartService.createPart called with:', part);
    console.log('🌐 API URL:', this.apiUrl);
    return this.http.post<PartDTO>(this.apiUrl, part);
  }

  updatePart(id: number, part: Partial<PartDTO>): Observable<PartDTO> {
    return this.http.put<PartDTO>(`${this.apiUrl}/${id}`, part);
  }

  deletePart(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Reference data methods
  getAllPartTypes(): Observable<PartTypeDTO[]> {
    return this.http.get<PartTypeDTO[]>(`${this.mdApiUrl}/part-types`);
  }



  getAllAssets(): Observable<AssetDTO[]> {
    return this.http.get<AssetDTO[]>(this.assetApiUrl);
  }

  // Helper method to map DTO to display data
  private mapToDisplayData(
    part: PartDTO,
    partTypes: PartTypeDTO[],
    assets: AssetDTO[]
  ): PartDisplayData {
    const partType = partTypes.find(pt => pt.id === part.partTypeId);
    const asset = assets.find(a => a.assetId === part.assetId);

    return {
      partId: part.partId,
      partName: part.partName,
      partDescription: part.partDescription,
      assetId: part.assetId,
      assetName: asset?.assetName || `Unknown Asset (ID: ${part.assetId})`,
      partTypeId: part.partTypeId,
      partTypeName: partType?.name || `Unknown Type (ID: ${part.partTypeId})`
    };
  }

  // Helper method to convert display data back to DTO
  displayDataToDTO(displayData: PartDisplayData): PartDTO {
    const dto: PartDTO = {
      partName: displayData.partName,
      partDescription: displayData.partDescription,
      assetId: displayData.assetId,
      partTypeId: displayData.partTypeId
    };
    
    if (displayData.partId) {
      dto.partId = displayData.partId;
    }
    
    return dto;
  }
}
