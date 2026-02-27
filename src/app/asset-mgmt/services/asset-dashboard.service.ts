import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AssetTotals {
  totalFacilities: number;
  totalSystems: number;
  totalEquipments: number;
  totalCorrosionLoops: number;
  totalTags: number;
  totalParts: number;
}

export interface FacilityDistribution {
  facilityName: string;
  systems: number;
  equipments: number;
  corrosionLoops: number;
  tags: number;
  parts: number;
}

export interface ProcessUnitDistribution {
  facilityName: string;
  unitName: string;
  equipments: number;
  corrosionLoops: number;
  tags: number;
  parts: number;
}

export interface AssetDashboard {
  totals: AssetTotals;
  facilityDistribution: FacilityDistribution[];
  processUnitDistribution: ProcessUnitDistribution[];
}

/**
 * Service for Asset Dashboard data
 * 
 * Change History
 * ==============
 * 03 Jan, 2026: Created for asset dashboard backend integration
 */
@Injectable({
  providedIn: 'root'
})
export class AssetDashboardService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/am/dashboard`;

  constructor(private http: HttpClient) { }

  /**
   * Get comprehensive dashboard statistics from backend
   * Returns totals and facility-wise distribution
   */
  getDashboardStatistics(): Observable<AssetDashboard> {
    return this.http.get<AssetDashboard>(this.apiUrl);
  }
}
