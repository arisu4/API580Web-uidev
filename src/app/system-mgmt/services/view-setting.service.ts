import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ViewSettingDTO {
  id?: number;
  viewName: string;
  userId: number | null;
  setting: string; // JSON string
}

export interface ColumnConfig {
  key: string;
  displayName: string;
  visible: boolean;
  order: number;
  width?: string;
}

export interface ViewConfig {
  viewName: string;
  columns: ColumnConfig[];
  pageSize?: number;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class ViewSettingService {

  
  private apiUrl = `${environment.apiBaseUrl}/api/sy/view-settings`;

  // Cache for view configurations - key format: "viewName|userId"
  private viewConfigCache = new Map<string, Observable<ViewConfig>>();
  private rawViewSettingCache = new Map<string, Observable<string>>();

  constructor(private http: HttpClient) { }

  /**
   * Get all view settings
   */
  getAll(): Observable<ViewSettingDTO[]> {
    return this.http.get<ViewSettingDTO[]>(this.apiUrl);
  }

  /**
   * Get view setting by ID
   */
  getById(id: number): Observable<ViewSettingDTO> {
    return this.http.get<ViewSettingDTO>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get all view settings for a specific user
   */
  getByUserId(userId: number): Observable<ViewSettingDTO[]> {
    return this.http.get<ViewSettingDTO[]>(`${this.apiUrl}/user/${userId}`);
  }

  /**
   * Get view setting by view name and user ID
   */
  getByViewNameAndUserId(viewName: string, userId: number): Observable<ViewSettingDTO> {
    return this.http.get<ViewSettingDTO>(`${this.apiUrl}/user/${userId}/view/${viewName}`);
  }

  /**
   * Get all view settings for a specific view name
   */
  getByViewName(viewName: string): Observable<ViewSettingDTO[]> {
    return this.http.get<ViewSettingDTO[]>(`${this.apiUrl}/view/${viewName}`);
  }

  /**
   * Get all unique view names
   */
  getAllUniqueViewNames(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/view-names`);
  }

  /**
   * Get view setting by view name and user ID with fallback logic (cached)
   */
  getViewSettingByUser(viewName: string, userId: number | null): Observable<string> {
    const cacheKey = `${viewName}|${userId}`;
    
    if (!this.rawViewSettingCache.has(cacheKey)) {
      const params = userId !== null 
        ? `view-name=${viewName}&user-id=${userId}`
        : `view-name=${viewName}&user-id=null`;
      
      const cached$ = this.http.get(`${this.apiUrl}/view-setting-by-user?${params}`, 
        { responseType: 'text' }).pipe(shareReplay(1));
      
      this.rawViewSettingCache.set(cacheKey, cached$);
    }
    
    return this.rawViewSettingCache.get(cacheKey)!;
  }

  /**
   * Create a new view setting
   */
  create(dto: ViewSettingDTO): Observable<ViewSettingDTO> {
    return this.http.post<ViewSettingDTO>(this.apiUrl, dto);
  }

  /**
   * Update an existing view setting
   */
  update(id: number, dto: ViewSettingDTO): Observable<ViewSettingDTO> {
    return this.http.put<ViewSettingDTO>(`${this.apiUrl}/${id}`, dto);
  }

  /**
   * Save or update view setting for a user and view name
   */
  saveOrUpdate(dto: ViewSettingDTO): Observable<ViewSettingDTO> {
    return this.http.post<ViewSettingDTO>(`${this.apiUrl}/save-or-update`, dto);
  }

  /**
   * Delete view setting by ID
   */
  deleteById(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Delete view setting by view name and user ID
   */
  deleteByViewNameAndUserId(viewName: string, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/user/${userId}/view/${viewName}`);
  }

  // Helper methods for facility view configuration

  /**
   * Get default facility view configuration
   */
  getHardcodedFacilityViewConfig(): ViewConfig {
    return {
      viewName: 'facility',
      columns: [
        { key: 'facilityName', displayName: 'Facility Name', visible: true, order: 1, width: '200px' },
        { key: 'location', displayName: 'Location', visible: true, order: 2, width: '150px' },
        { key: 'industrySector', displayName: 'Industry Sector', visible: true, order: 3, width: '150px' },
        { key: 'facilityType', displayName: 'Facility Type', visible: true, order: 4, width: '150px' },
        { key: 'installationType', displayName: 'Installation Type', visible: true, order: 5, width: '150px' },
        { key: 'designLife', displayName: 'Design Life (Years)', visible: true, order: 6, width: '120px' },
        { key: 'manpowerCapacity', displayName: 'Manpower Capacity', visible: true, order: 7, width: '140px' },
        { key: 'operatingPhilosophy', displayName: 'Operating Philosophy', visible: false, order: 8, width: '150px' },
        { key: 'installationDate', displayName: 'Installation Date', visible: false, order: 9, width: '130px' },
        { key: 'regulatoryRequirements', displayName: 'Regulatory Requirements', visible: false, order: 10, width: '180px' },
        { key: 'rbiProgramVersion', displayName: 'RBI Program Version', visible: false, order: 11, width: '150px' },
        { key: 'lastRbiUpdateDate', displayName: 'Last RBI Update Date', visible: false, order: 12, width: '150px' },
        { key: 'ambientConditions', displayName: 'Ambient Conditions', visible: false, order: 13, width: '150px' },
        { key: 'actions', displayName: 'Actions', visible: true, order: 14, width: '120px' }
      ],
      pageSize: 10,
      sortColumn: 'facilityName',
      sortDirection: 'asc'
    };
  }

  /**
   * Get hardcoded process unit view configuration
   */
  getHardcodedProcessUnitViewConfig(): ViewConfig {
    return {
      viewName: 'processunit',
      columns: [
        { key: 'unitId', displayName: 'ID', visible: false, order: 1, width: '100px' },
        { key: 'unitName', displayName: 'System Name', visible: true, order: 2, width: '200px' },
        { key: 'description', displayName: 'Description', visible: true, order: 3, width: '250px' },
        { key: 'areaName', displayName: 'Area Name', visible: true, order: 4, width: '150px' },
        { key: 'facilityId', displayName: 'Facility ID', visible: false, order: 5, width: '100px' },
        { key: 'facilityName', displayName: 'Facility Name', visible: true, order: 6, width: '150px' },
        { key: 'operatingConditionPressure', displayName: 'Operating Condition Pressure', visible: true, order: 7, width: '150px' },
        { key: 'operatingConditionTemperature', displayName: 'Operating Condition Temperature', visible: true, order: 8, width: '150px' },
        { key: 'actions', displayName: 'Actions', visible: true, order: 9, width: '120px' }
      ],
      pageSize: 10,
      sortColumn: 'unitName',
      sortDirection: 'asc'
    };
  }

   getHardcodedEquipmentViewConfig(): ViewConfig {
    return {
      viewName: 'equipment',
      columns: [
        { key: 'coeId', displayName: 'Equipment ID', visible: true, order: 1, width: '120px' },
        { key: 'coeName', displayName: 'Equipment Name', visible: true, order: 2, width: '200px' },
        { key: 'coeType', displayName: 'Type', visible: true, order: 3, width: '120px' },
        { key: 'processUnitIds', displayName: 'Systems', visible: true, order: 4, width: '200px' },
        { key: 'description', displayName: 'Description', visible: true, order: 5, width: '250px' },
        { key: 'actions', displayName: 'Actions', visible: true, order: 6, width: '120px' }
      ],
      pageSize: 10,
      sortColumn: 'coeName',
      sortDirection: 'asc'
    };
  }
  getHardcodedCorrosionLoopViewConfig(): ViewConfig {
    return {
      viewName: 'corrosionloop',
      columns: [
        { key: 'coeId', displayName: ' ID', visible: true, order: 1, width: '120px' },
        { key: 'coeName', displayName: 'Loop Name', visible: true, order: 2, width: '200px' },
        { key: 'coeType', displayName: 'Type', visible: true, order: 3, width: '120px' },
        { key: 'processUnitIds', displayName: 'Systems', visible: true, order: 4, width: '200px' },
        { key: 'description', displayName: 'Description', visible: true, order: 5, width: '250px' },
        { key: 'actions', displayName: 'Actions', visible: true, order: 6, width: '120px' }
      ],
      pageSize: 10,
      sortColumn: 'coeName',
      sortDirection: 'asc'
    };
  }

  getHardcodedTagViewConfig(): ViewConfig {
    return {
      viewName: 'tag',
      columns: [
        { key: 'assetId', displayName: 'Tag ID', visible: false, order: 1, width: '100px' },
        { key: 'tagName', displayName: 'Tag Name', visible: true, order: 2, width: '200px' },
        { key: 'tagDescription', displayName: 'Description', visible: true, order: 3, width: '250px' },
        { key: 'assetName', displayName: 'Asset Name', visible: true, order: 4, width: '180px' },
        { key: 'actions', displayName: 'Actions', visible: true, order: 8, width: '120px' }
      ],
      pageSize: 10,
      sortColumn: 'tagName',
      sortDirection: 'asc'
    };
  }
  getHardcodedPartViewConfig(): ViewConfig {
    return {
      viewName: 'part',
      columns: [
        { key: 'partId', displayName: 'Part ID', visible: false, order: 1, width: '100px' },
        { key: 'partName', displayName: 'Part Name', visible: true, order: 2, width: '200px' },
        { key: 'partDescription', displayName: 'Description', visible: true, order: 3, width: '250px' },
        { key: 'assetName', displayName: 'Tag Name', visible: true, order: 4, width: '180px' },
        { key: 'partTypeName', displayName: 'Part Type', visible: true, order: 5, width: '150px' },
        { key: 'assetId', displayName: 'Tag ID', visible: false, order: 6, width: '100px' },
        { key: 'partTypeId', displayName: 'Part Type ID', visible: false, order: 7, width: '100px' },
        { key: 'actions', displayName: 'Actions', visible: true, order: 8, width: '120px' }
      ],
      pageSize: 10,
      sortColumn: 'partName',
      sortDirection: 'asc'
    };
  }
 
 
   getEffectiveViewConfig(view: string, userId: number | null): Observable<ViewConfig> {
        const cacheKey = `effective|${view}|${userId}`;
        
        if (!this.viewConfigCache.has(cacheKey)) {
            const cached$ = new Observable<ViewConfig>(observer => {
                this.getViewSettingByUser(view, userId).subscribe({
                    next: (settingJson) => {
                        try {
                            if (settingJson && settingJson.trim() !== '[]' && settingJson.trim() !== '') {
                                const userConfig = JSON.parse(settingJson);
                                const effectiveConfig = {
                                    viewName: view,
                                    columns: userConfig
                                };
                                observer.next(effectiveConfig);
                                observer.complete();
                                return;
                            }
                        } catch (error) {
                            console.error('Error parsing effective view configuration:', error);
                        }
                        
                        // Try fallback to global setting if user setting not found
                        if (userId !== null) {
                            this.getViewSettingByUser(view, null).subscribe({
                                next: (globalSettingJson) => {
                                    try {
                                        if (globalSettingJson && globalSettingJson.trim() !== '[]' && globalSettingJson.trim() !== '') {
                                            const globalConfig = JSON.parse(globalSettingJson);
                                            const effectiveConfig = {
                                                viewName: view,
                                                columns: globalConfig
                                            };
                                            observer.next(effectiveConfig);
                                            observer.complete();
                                            return;
                                        }
                                    } catch (error) {
                                        console.error('Error parsing global view configuration:', error);
                                    }
                                    
                                    // Fallback to hardcoded
                                    this.provideFallbackConfig(view, observer);
                                },
                                error: (error) => {
                                    console.error('Error loading global view configuration:', error);
                                    this.provideFallbackConfig(view, observer);
                                }
                            });
                        } else {
                            this.provideFallbackConfig(view, observer);
                        }
                    },
                    error: (error) => {
                        console.error('Error loading effective view configuration:', error);
                        this.provideFallbackConfig(view, observer);
                    }
                });
            }).pipe(shareReplay(1));
            
            this.viewConfigCache.set(cacheKey, cached$);
        }
        
        return this.viewConfigCache.get(cacheKey)!;
    }

    private provideFallbackConfig(view: string, observer: any): void {
        if (view === 'facility') {
            observer.next(this.getHardcodedFacilityViewConfig());
        } else if (view === 'processunit') {
            observer.next(this.getHardcodedProcessUnitViewConfig());
        } else if (view === 'equipment') {
            observer.next(this.getHardcodedEquipmentViewConfig());
        } else if (view === 'corrosionloop') {
            observer.next(this.getHardcodedCorrosionLoopViewConfig());
        } else if (view === 'part') {
            observer.next(this.getHardcodedPartViewConfig());
        } else {
            observer.error(`No configuration available for view: ${view}`);
        }
        observer.complete();
    }

    
  /**
   * Save view configuration for a user
   */
  saveViewConfig(view:string, userId: number | null, config: ViewConfig): Observable<ViewSettingDTO> {
    const dto: ViewSettingDTO = {
      viewName: view,
      userId: userId,
      setting: JSON.stringify(config.columns)
    };
    
    // Clear cache for this view/user combination after save
    return this.saveOrUpdate(dto).pipe(
      map(result => {
        this.clearViewConfigCache(view, userId);
        return result;
      })
    );
  }

  // Cache management methods
  clearAllViewConfigCache(): void {
    console.log('Clearing all view configuration caches');
    this.viewConfigCache.clear();
    this.rawViewSettingCache.clear();
  }

  clearViewConfigCache(viewName?: string, userId?: number | null): void {
    if (viewName !== undefined) {
      console.log(`Clearing view configuration cache for view: ${viewName}, user: ${userId}`);
      
      // Clear specific view config caches
      const keysToDelete: string[] = [];
      this.viewConfigCache.forEach((_, key) => {
        if (key.includes(`|${viewName}|`)) {
          keysToDelete.push(key);
        }
      });
      keysToDelete.forEach(key => this.viewConfigCache.delete(key));

      // Clear raw setting caches
      const rawKeysToDelete: string[] = [];
      this.rawViewSettingCache.forEach((_, key) => {
        if (key.includes(`${viewName}|`)) {
          rawKeysToDelete.push(key);
        }
      });
      rawKeysToDelete.forEach(key => this.rawViewSettingCache.delete(key));
    } else {
      this.clearAllViewConfigCache();
    }
  }

  // Method to warm up cache for common views
  preloadViewConfigs(viewNames: string[], userId: number | null): void {
    console.log('Preloading view configurations:', viewNames);
    viewNames.forEach(viewName => {
      this.getEffectiveViewConfig(viewName, userId).subscribe();
    });
  }
}
