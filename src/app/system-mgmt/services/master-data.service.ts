import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MasterDataRecord {
  id?: number | string; // Optional - primary key name varies by table (id, cofCatCode, riskLevelCode, etc.)
  [key: string]: any; // Dynamic properties based on table structure
}

export interface TableColumn {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'date';
  sortable?: boolean;
  filterable?: boolean;
}

export interface MasterTableConfig {
  tableName: string;
  displayName: string;
  apiEndpoint: string;
  columns: TableColumn[];
  primaryKey: string;
}

@Injectable({
  providedIn: 'root'
})
export class MasterDataService {
  private readonly baseUrl = environment.apiBaseUrl || 'http://localhost:8080';

  // Table configurations with their respective columns based on actual REST API
  private tableConfigs: { [key: string]: MasterTableConfig } = {
    'md_fluid_service': {
      tableName: 'md_fluid_service',
      displayName: 'Fluid Service',
      apiEndpoint: '/api/md/fluid-services',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'fluidName', label: 'Fluid Name', type: 'string', sortable: true, filterable: true },
        { key: 'corrosivityLevel', label: 'Corrosivity Level', type: 'string', sortable: true, filterable: true },
        { key: 'flammabilityLevel', label: 'Flammability Level', type: 'string', filterable: true },
        { key: 'toxicityLevel', label: 'Toxicity Level', type: 'string', filterable: true }
      ]
    },
    'md_corrosion_type': {
      tableName: 'md_corrosion_type',
      displayName: 'Corrosion Type',
      apiEndpoint: '/api/md/corrosion-types',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'corrosionName', label: 'Corrosion Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_inspection_method': {
      tableName: 'md_inspection_method',
      displayName: 'Inspection Method',
      apiEndpoint: '/api/md/inspection-methods',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'methodName', label: 'Method Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_part_type': {
      tableName: 'md_part_type',
      displayName: 'Part Type',
      apiEndpoint: '/api/md/part-types',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'name', label: 'Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_insulation_type': {
      tableName: 'md_insulation_type',
      displayName: 'Insulation Type',
      apiEndpoint: '/api/md/insulation-types',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'name', label: 'Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_installation_type': {
      tableName: 'md_installation_type',
      displayName: 'Installation Type',
      apiEndpoint: '/api/md/installation-types',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'name', label: 'Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_circuit_or_equipment_type': {
      tableName: 'md_circuit_or_equipment_type',
      displayName: 'Circuit/Equipment Type',
      apiEndpoint: '/api/md/circuit-or-equipment-types',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'name', label: 'Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_risk_category': {
      tableName: 'md_risk_category',
      displayName: 'Risk Category',
      apiEndpoint: '/api/md/risk-categories',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'categoryName', label: 'Category Name', type: 'string', sortable: true, filterable: true },
        { key: 'riskLevel', label: 'Risk Level', type: 'number', sortable: true }
      ]
    },
    'md_industry_sector': {
      tableName: 'md_industry_sector',
      displayName: 'Industry Sector',
      apiEndpoint: '/api/md/industry-sectors',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'name', label: 'Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_process_fluid_type': {
      tableName: 'md_process_fluid_type',
      displayName: 'Process Fluid Type',
      apiEndpoint: '/api/md/process-fluid-types',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'name', label: 'Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_am_facility_type': {
      tableName: 'md_am_facility_type',
      displayName: 'Facility Type',
      apiEndpoint: '/api/md/facility-types',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'name', label: 'Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true }
      ]
    },
    'md_um_system_module': {
      tableName: 'md_um_system_module',
      displayName: 'System Module',
      apiEndpoint: '/api/md/system-modules',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'moduleName', label: 'Module Name', type: 'string', sortable: true, filterable: true },
        { key: 'moduleCode', label: 'Module Code', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true },
        { key: 'isActive', label: 'Active', type: 'boolean', sortable: true }
      ]
    },
    'md_um_permission_level': {
      tableName: 'md_um_permission_level',
      displayName: 'Permission Level',
      apiEndpoint: '/api/md/permission-levels',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'levelName', label: 'Level Name', type: 'string', sortable: true, filterable: true },
        { key: 'levelOrder', label: 'Level Order', type: 'number', sortable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true },
        { key: 'isActive', label: 'Active', type: 'boolean', sortable: true }
      ]
    },
    'md_um_resource': {
      tableName: 'md_um_resource',
      displayName: 'Resource',
      apiEndpoint: '/api/md/resources',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'resourceName', label: 'Resource Name', type: 'string', sortable: true, filterable: true },
        { key: 'resourceCode', label: 'Resource Code', type: 'string', sortable: true, filterable: true },
        { key: 'systemModuleId', label: 'System Module ID', type: 'number', sortable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true },
        { key: 'isActive', label: 'Active', type: 'boolean', sortable: true }
      ]
    },
    'md_um_action': {
      tableName: 'md_um_action',
      displayName: 'Action',
      apiEndpoint: '/api/md/actions',
      primaryKey: 'id',
      columns: [
        { key: 'id', label: 'ID', type: 'number', sortable: true },
        { key: 'actionName', label: 'Action Name', type: 'string', sortable: true, filterable: true },
        { key: 'actionCode', label: 'Action Code', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true },
        { key: 'isActive', label: 'Active', type: 'boolean', sortable: true }
      ]
    },
    'pof_category': {
      tableName: 'pof_category',
      displayName: 'POF Category',
      apiEndpoint: '/api/ra/pof-categories',
      primaryKey: 'pofCatId',
      columns: [
        { key: 'pofCatId', label: 'Category ID', type: 'number', sortable: true },
        { key: 'levelName', label: 'Level Name', type: 'string', sortable: true, filterable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true },
        { key: 'minFailureFreq', label: 'Min Failure Frequency', type: 'number', sortable: true },
        { key: 'maxFailureFreq', label: 'Max Failure Frequency', type: 'number', sortable: true }
      ]
    },
    'cof_category': {
      tableName: 'cof_category',
      displayName: 'COF Category',
      apiEndpoint: '/api/ra/cof-categories',
      primaryKey: 'cofCatCode',
      columns: [
        { key: 'cofCatCode', label: 'Category Code', type: 'string', sortable: true },
        { key: 'description', label: 'Description', type: 'string', filterable: true },
        { key: 'economicRuleDesc', label: 'Economic Rule', type: 'string', filterable: true },
        { key: 'minEconomicCost', label: 'Min Economic Cost', type: 'number', sortable: true },
        { key: 'maxEconomicCost', label: 'Max Economic Cost', type: 'number', sortable: true },
        { key: 'safetyRuleDesc', label: 'Safety Rule', type: 'string', filterable: true },
        { key: 'maxFatalities', label: 'Max Fatalities', type: 'number', sortable: true },
        { key: 'environRuleDesc', label: 'Environment Rule', type: 'string', filterable: true },
        { key: 'maxSpillVolumeUnits', label: 'Max Spill Volume', type: 'string', filterable: true }
      ]
    },
    'risk_level': {
      tableName: 'risk_level',
      displayName: 'Risk Level',
      apiEndpoint: '/api/ra/risk-levels',
      primaryKey: 'riskLevelCode',
      columns: [
        { key: 'riskLevelCode', label: 'Risk Level Code', type: 'string', sortable: true },
        { key: 'pofCatId', label: 'POF Category ID', type: 'number', sortable: true, filterable: true },
        { key: 'cofCatCode', label: 'COF Category Code', type: 'string', sortable: true, filterable: true },
        { key: 'riskDescription', label: 'Risk Description', type: 'string', sortable: true, filterable: true }
      ]
    }
  };

  constructor(private http: HttpClient) {}

  // Get table configuration
  getTableConfig(tableId: string): MasterTableConfig | null {
    return this.tableConfigs[tableId] || null;
  }

  // Get all table configurations
  getAllTableConfigs(): { [key: string]: MasterTableConfig } {
    return this.tableConfigs;
  }

  // Get data for a specific table
  getTableData(tableId: string, searchTerm?: string, sortBy?: string, sortDirection?: string): Observable<MasterDataRecord[]> {
    const config = this.getTableConfig(tableId);
    if (!config) {
      throw new Error(`Table configuration not found for: ${tableId}`);
    }

    let params = new HttpParams();
    if (searchTerm) {
      params = params.set('search', searchTerm);
    }
    if (sortBy) {
      params = params.set('sortBy', sortBy);
    }
    if (sortDirection) {
      params = params.set('sortDirection', sortDirection);
    }

    return this.http.get<MasterDataRecord[]>(`${this.baseUrl}${config.apiEndpoint}`, { params });
  }

  // Create new record
  createRecord(tableId: string, data: any): Observable<MasterDataRecord> {
    const config = this.getTableConfig(tableId);
    if (!config) {
      throw new Error(`Table configuration not found for: ${tableId}`);
    }

    return this.http.post<MasterDataRecord>(`${this.baseUrl}${config.apiEndpoint}`, data);
  }

  // Update record
  updateRecord(tableId: string, id: number | string, data: any): Observable<MasterDataRecord> {
    const config = this.getTableConfig(tableId);
    if (!config) {
      throw new Error(`Table configuration not found for: ${tableId}`);
    }

    return this.http.put<MasterDataRecord>(`${this.baseUrl}${config.apiEndpoint}/${id}`, data);
  }

  // Delete record
  deleteRecord(tableId: string, id: number | string): Observable<void> {
    const config = this.getTableConfig(tableId);
    if (!config) {
      throw new Error(`Table configuration not found for: ${tableId}`);
    }

    return this.http.delete<void>(`${this.baseUrl}${config.apiEndpoint}/${id}`);
  }

  // Get record by ID
  getRecordById(tableId: string, id: number | string): Observable<MasterDataRecord> {
    const config = this.getTableConfig(tableId);
    if (!config) {
      throw new Error(`Table configuration not found for: ${tableId}`);
    }

    return this.http.get<MasterDataRecord>(`${this.baseUrl}${config.apiEndpoint}/${id}`);
  }
}
