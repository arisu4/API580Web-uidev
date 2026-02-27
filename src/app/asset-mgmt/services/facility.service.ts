import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, shareReplay, of } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FacilityDTO {
  facilityId: number;
  facilityName: string;
  location: string;
  industrySector: number; // Foreign key ID
  facilityType: number; // Foreign key ID
  operatingPhilosophy: string;
  designLife: number;
  installationDate: string;
  installationType: number; // Foreign key ID
  regulatoryRequirements: string;
  rbiProgramVersion: string;
  lastRbiUpdateDate: string;
  manpowerCapacity: number;
  ambientConditions: string;
}

export interface FacilityDisplayData {
  facilityId: number;
  facilityName: string;
  location: string;
  industrySector: string; // Display name
  industrySectorId: number; // Original ID
  facilityType: string; // Display name
  facilityTypeId: number; // Original ID
  operatingPhilosophy: string;
  designLife: number;
  installationDate: string;
  installationType: string; // Display name
  installationTypeId: number; // Original ID
  regulatoryRequirements: string;
  rbiProgramVersion: string;
  lastRbiUpdateDate: string;
  manpowerCapacity: number;
  ambientConditions: string;
}

export interface IndustrySectorDTO {
  id: number;
  name: string;
  description: string;
}

export interface InstallationTypeDTO {
  id: number;
  name: string;
  description: string;
}

export interface FacilityTypeDTO {
  id: number;
  name: string;
  description: string;
}

export interface EntityUploadStatus {
  entityName: string;
  totalRows: number;
  successCount: number;
  updateCount: number;
  errorCount: number;
  errors: string[];
}

export interface UploadResponseDTO {
  message: string;
  entityStatuses: EntityUploadStatus[];
}

@Injectable({
  providedIn: 'root'
})
export class FacilityService {
  private apiUrl = `${environment.apiBaseUrl}/api/am/facility`;
  private mdApiUrl = `${environment.apiBaseUrl}/api/md`;

  // Cache for dropdown data
  private industrySectorsCache$: Observable<IndustrySectorDTO[]> | null = null;
  private installationTypesCache$: Observable<InstallationTypeDTO[]> | null = null;
  private facilityTypesCache$: Observable<FacilityTypeDTO[]> | null = null;

  constructor(private http: HttpClient) { }

  getAllFacilities(): Observable<FacilityDisplayData[]> {
    return forkJoin({
      facilities: this.http.get<FacilityDTO[]>(this.apiUrl),
      industrySectors: this.getAllIndustrySectors(),
      installationTypes: this.getAllInstallationTypes(),
      facilityTypes: this.getAllFacilityTypes()
    }).pipe(
      map(({ facilities, industrySectors, installationTypes, facilityTypes }) => {
        return facilities.map(facility => this.mapToDisplayData(facility, industrySectors, installationTypes, facilityTypes));
      })
    );
  }

  getFacilityById(id: number): Observable<FacilityDisplayData> {
    return forkJoin({
      facility: this.http.get<FacilityDTO>(`${this.apiUrl}/${id}`),
      industrySectors: this.getAllIndustrySectors(),
      installationTypes: this.getAllInstallationTypes(),
      facilityTypes: this.getAllFacilityTypes()
    }).pipe(
      map(({ facility, industrySectors, installationTypes, facilityTypes }) => {
        return this.mapToDisplayData(facility, industrySectors, installationTypes, facilityTypes);
      })
    );
  }

  createFacility(facility: Omit<FacilityDTO, 'facilityId'>): Observable<FacilityDTO> {
    return this.http.post<FacilityDTO>(this.apiUrl, facility);
  }

  updateFacility(id: number, facility: Partial<FacilityDTO>): Observable<FacilityDTO> {
    return this.http.put<FacilityDTO>(`${this.apiUrl}/${id}`, facility);
  }

  deleteFacility(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Upload facilities from Excel file
  // Returns JobHistoryDTO when async processing is enabled
  uploadFacilities(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

   const result =  this.http.post<any>(`${this.apiUrl}/upload`, formData);
   return result;
  }

  // Reference data methods with caching
  getAllIndustrySectors(): Observable<IndustrySectorDTO[]> {
    if (!this.industrySectorsCache$) {
      this.industrySectorsCache$ = this.http.get<IndustrySectorDTO[]>(`${this.mdApiUrl}/industry-sectors`)
        .pipe(shareReplay(1));
    }
    return this.industrySectorsCache$;
  }

  getAllInstallationTypes(): Observable<InstallationTypeDTO[]> {
    if (!this.installationTypesCache$) {
      this.installationTypesCache$ = this.http.get<InstallationTypeDTO[]>(`${this.mdApiUrl}/installation-types`)
        .pipe(shareReplay(1));
    }
    return this.installationTypesCache$;
  }

  getAllFacilityTypes(): Observable<FacilityTypeDTO[]> {
    if (!this.facilityTypesCache$) {
      this.facilityTypesCache$ = this.http.get<FacilityTypeDTO[]>(`${this.mdApiUrl}/facility-types`)
        .pipe(shareReplay(1));
    }
    return this.facilityTypesCache$;
  }

  getFacilityTypeById(id: number): Observable<FacilityTypeDTO> {
    return this.http.get<FacilityTypeDTO>(`${this.mdApiUrl}/facility-types/${id}`);
  }

  createFacilityType(data: Omit<FacilityTypeDTO, 'id'>): Observable<FacilityTypeDTO> {
    return this.http.post<FacilityTypeDTO>(`${this.mdApiUrl}/facility-types`, data).pipe(
      map(result => {
        this.clearFacilityTypesCache(); // Clear cache after create
        return result;
      })
    );
  }

  updateFacilityType(id: number, data: Omit<FacilityTypeDTO, 'id'>): Observable<FacilityTypeDTO> {
    return this.http.put<FacilityTypeDTO>(`${this.mdApiUrl}/facility-types/${id}`, data).pipe(
      map(result => {
        this.clearFacilityTypesCache(); // Clear cache after update
        return result;
      })
    );
  }

  deleteFacilityType(id: number): Observable<void> {
    return this.http.delete<void>(`${this.mdApiUrl}/facility-types/${id}`).pipe(
      map(result => {
        this.clearFacilityTypesCache(); // Clear cache after delete
        return result;
      })
    );
  }

  // Helper method to map DTO to display data
  private mapToDisplayData(
    facility: FacilityDTO, 
    industrySectors: IndustrySectorDTO[], 
    installationTypes: InstallationTypeDTO[],
    facilityTypes: FacilityTypeDTO[]
  ): FacilityDisplayData {
    const industrySector = industrySectors.find(is => is.id === facility.industrySector);
    const installationType = installationTypes.find(it => it.id === facility.installationType);
    const facilityType = facilityTypes.find(ft => ft.id === facility.facilityType);

    return {
      facilityId: facility.facilityId,
      facilityName: facility.facilityName,
      location: facility.location,
      industrySector: industrySector?.name || `${facility.industrySector}`,
      industrySectorId: facility.industrySector,
      facilityType: facilityType?.name || `${facility.facilityType}`,
      facilityTypeId: facility.facilityType,
      operatingPhilosophy: facility.operatingPhilosophy,
      designLife: facility.designLife,
      installationDate: facility.installationDate,
      installationType: installationType?.name || `${facility.installationType}`,
      installationTypeId: facility.installationType,
      regulatoryRequirements: facility.regulatoryRequirements,
      rbiProgramVersion: facility.rbiProgramVersion,
      lastRbiUpdateDate: facility.lastRbiUpdateDate,
      manpowerCapacity: facility.manpowerCapacity,
      ambientConditions: facility.ambientConditions
    };
  }

  // Helper method to convert display data back to DTO
  displayDataToDTO(displayData: FacilityDisplayData): FacilityDTO {
    return {
      facilityId: displayData.facilityId,
      facilityName: displayData.facilityName,
      location: displayData.location,
      industrySector: displayData.industrySectorId,
      facilityType: displayData.facilityTypeId,
      operatingPhilosophy: displayData.operatingPhilosophy,
      designLife: displayData.designLife,
      installationDate: displayData.installationDate,
      installationType: displayData.installationTypeId,
      regulatoryRequirements: displayData.regulatoryRequirements,
      rbiProgramVersion: displayData.rbiProgramVersion,
      lastRbiUpdateDate: displayData.lastRbiUpdateDate,
      manpowerCapacity: displayData.manpowerCapacity,
      ambientConditions: displayData.ambientConditions
    };
  }

  // Cache management methods
  clearDropdownCache(): void {
    console.log('Clearing all dropdown caches for fresh data');
    this.industrySectorsCache$ = null;
    this.installationTypesCache$ = null;
    this.facilityTypesCache$ = null;
  }

  clearIndustrySectorsCache(): void {
    this.industrySectorsCache$ = null;
  }

  clearInstallationTypesCache(): void {
    this.installationTypesCache$ = null;
  }

  clearFacilityTypesCache(): void {
    this.facilityTypesCache$ = null;
  }
}
