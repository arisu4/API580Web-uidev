import { Injectable } from '@angular/core';
import { Observable, forkJoin, lastValueFrom, of } from 'rxjs';
import { FacilityService, FacilityDTO, IndustrySectorDTO, InstallationTypeDTO, UploadResponseDTO, EntityUploadStatus } from './facility.service';
import { ProcessUnitService, ProcessUnitDTO } from './process-unit.service';
import { CircuitOrEquipmentService, CircuitOrEquipmentCreateDTO } from './circuit-or-equipment.service';
import { CircuitOrEquipmentTypeService, CircuitOrEquipmentTypeDTO } from './circuit-or-equipment-type.service';

export interface ImportResult {
  totalRows: number;
  successCount: number;
  updateCount?: number;
  errorCount: number;
  errors: string[];
  warnings: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ExcelImportService {
  
  constructor(
    private facilityService: FacilityService,
    private processUnitService: ProcessUnitService,
    private circuitOrEquipmentService: CircuitOrEquipmentService,
    private circuitOrEquipmentTypeService: CircuitOrEquipmentTypeService
  ) {}

  /**
   * Import facilities and process units from Excel file using CRUD APIs
   * 
   * Worksheets processed:
   * - "Facility": Contains facility data
   * - "System": Contains process unit data
   * 
   * Logic:
   * Facilities:
   * - If facility_id exists in database: updates the existing record
   * - If facility_id does not exist in database: creates new record with auto-generated ID
   * - If no facility_id provided: checks if facility_name exactly matches existing facility
   *   - If facility_name matches exactly: updates the existing record
   *   - If no exact facility_name match: creates new record with auto-generated ID
   * 
   * Process Units:
   * - If unit_id exists in database: updates the existing record
   * - If unit_id does not exist but unit_name matches within same facility: updates the record matching process name
   * - Otherwise: creates new process unit record with auto-generated ID
   * - Facility lookup: First by facility_id, then by facility_name (exact match only)
   * - When importing both facilities and process units: process units get updated facility list including newly created facilities
   * - Facility name matching: Updates existing facility if exact name match found, creates new if no match
   */
  async importFacilitiesFromExcel(file: File): Promise<UploadResponseDTO> {
    try {
      const XLSX = await import('xlsx');
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      
      // Debug: Log all available sheet names
      console.log('Available sheet names in workbook:', workbook.SheetNames);
      console.log('Looking for sheets: Facility, System, corrosion loop');
      
      // Initialize result structure
      const result: UploadResponseDTO = {
        message: '',
        entityStatuses: []
      };

      // Find sheet names (case-insensitive)
      const facilitySheetName = workbook.SheetNames.find((name: string) => 
        name.toLowerCase().trim() === 'facility'
      );
      const systemSheetName = workbook.SheetNames.find((name: string) => 
        name.toLowerCase().trim() === 'system'
      );
      const corrosionLoopSheetName = workbook.SheetNames.find((name: string) => 
        name.toLowerCase().trim() === 'corrosion loop' || 
        name.toLowerCase().trim() === 'corrosionloop' ||
        name.toLowerCase().trim() === 'circuit' ||
        name.trim() === 'Corrosion Loop'
      );
      
      console.log('Sheet name matches:', {
        facility: facilitySheetName,
        system: systemSheetName,
        corrosionLoop: corrosionLoopSheetName
      });

      // Process Facility sheet if it exists
      if (facilitySheetName) {
        console.log(`Processing Facility sheet: "${facilitySheetName}"...`);
        const facilityResult = await this.processFacilitySheet(workbook, XLSX);
        const facilityStatus: EntityUploadStatus = {
          entityName: 'Facility',
          totalRows: facilityResult.totalRows,
          successCount: facilityResult.successCount,
          updateCount: facilityResult.updateCount || 0,
          errorCount: facilityResult.errorCount,
          errors: facilityResult.errors
        };
        result.entityStatuses.push(facilityStatus);
        console.log(`Facility sheet processed: ${facilityResult.successCount}/${facilityResult.totalRows} successful`);
      }

      // Process System sheet if it exists (after facilities to ensure foreign keys can be resolved)
      if (systemSheetName) {
        console.log(`Processing System sheet: "${systemSheetName}"...`);
        const processUnitResult = await this.processSystemSheet(workbook, XLSX);
        const processUnitStatus: EntityUploadStatus = {
          entityName: 'System',
          totalRows: processUnitResult.totalRows,
          successCount: processUnitResult.successCount,
          updateCount: processUnitResult.updateCount || 0,
          errorCount: processUnitResult.errorCount,
          errors: processUnitResult.errors
        };
        result.entityStatuses.push(processUnitStatus);
        console.log(`System sheet processed: ${processUnitResult.successCount}/${processUnitResult.totalRows} successful`);
      }

      // Process corrosion loop sheet if it exists (after systems to ensure foreign keys can be resolved)
      if (corrosionLoopSheetName) {
        console.log(`Processing corrosion loop sheet: "${corrosionLoopSheetName}"...`);
        const corrosionLoopResult = await this.processCorrosionLoopSheet(workbook, XLSX, corrosionLoopSheetName);
        const corrosionLoopStatus: EntityUploadStatus = {
          entityName: 'Corrosion Loop',
          totalRows: corrosionLoopResult.totalRows,
          successCount: corrosionLoopResult.successCount,
          updateCount: corrosionLoopResult.updateCount || 0,
          errorCount: corrosionLoopResult.errorCount,
          errors: corrosionLoopResult.errors
        };
        result.entityStatuses.push(corrosionLoopStatus);
        console.log(`Corrosion loop sheet processed: ${corrosionLoopResult.successCount}/${corrosionLoopResult.totalRows} successful`);
      }

      // Validate that at least one sheet was processed
      const totalRows = result.entityStatuses.reduce((sum, status) => sum + status.totalRows, 0);
      if (totalRows === 0) {
        throw new Error('No valid sheets found. Please ensure the file contains "Facility", "System", and/or "corrosion loop" worksheets.');
      }
      
      // Generate final message
      const components: string[] = [];
      result.entityStatuses.forEach(status => {
        if (status.totalRows > 0) {
          const created = status.successCount;
          const updated = status.updateCount;
          const errors = status.errorCount;
          
          if (updated > 0) {
            components.push(`${created} created, ${updated} updated ${status.entityName.toLowerCase()}s`);
          } else {
            components.push(`${created}/${status.totalRows} ${status.entityName.toLowerCase()}s`);
          }
          
          if (errors > 0) {
            components.push(`${errors} ${status.entityName.toLowerCase()} errors`);
          }
        }
      });
      
      if (components.length > 0) {
        result.message = `Import completed: ${components.join(', ')}`;
      } else {
        result.message = 'No data to import';
      }
      
      return result;
      
    } catch (error) {
      // Return error response in new format
      const errorResult: UploadResponseDTO = {
        message: `Failed to import data: ${error instanceof Error ? error.message : 'Unknown error'}`,
        entityStatuses: [{
          entityName: 'General',
          totalRows: 0,
          successCount: 0,
          updateCount: 0,
          errorCount: 1,
          errors: [`File processing error: ${error instanceof Error ? error.message : 'Unknown error'}`]
        }]
      };
      return errorResult;
    }
  }

  /**
   * Process the Facility worksheet
   */
  private async processFacilitySheet(workbook: any, XLSX: any): Promise<ImportResult> {
    const worksheet = workbook.Sheets['Facility'];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length < 2) {
      throw new Error('Facility sheet must have at least 1 header row and 1 data row');
    }
    
    // Parse the Excel data
    const headers = jsonData[0] as string[];
    const dataRows = jsonData.slice(1);
    
    // Create column mapping
    const columnMapping = this.createFacilityColumnMapping(headers);
    
    // Get reference data
    const [industrySectors, installationTypes] = await Promise.all([
      lastValueFrom(this.facilityService.getAllIndustrySectors()),
      lastValueFrom(this.facilityService.getAllInstallationTypes())
    ]);
    
    // Process each data row
    const result: ImportResult = {
      totalRows: dataRows.length,
      successCount: 0,
      updateCount: 0,
      errorCount: 0,
      errors: [],
      warnings: []
    };
    
    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i] as (string | number)[];
      try {
        const operationType = await this.processFacilityRow(row, columnMapping, industrySectors, installationTypes, i + 2);
        if (operationType === 'update') {
          result.updateCount!++;
        } else {
          result.successCount++;
        }
      } catch (error) {
        const errorMessage = `Facility Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        result.errorCount++;
        result.errors.push(errorMessage);
      }
    }
    
    return result;
  }

  /**
   * Process the System worksheet for process units
   */
  private async processSystemSheet(workbook: any, XLSX: any): Promise<ImportResult> {
    const worksheet = workbook.Sheets['System'];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length < 2) {
      return {
        totalRows: 0,
        successCount: 0,
        errorCount: 0,
        errors: [],
        warnings: ['System sheet is empty or has no data rows']
      };
    }
    
    // Parse the Excel data
    const headers = jsonData[0] as string[];
    const dataRows = jsonData.slice(1);
    
    // Create column mapping
    const columnMapping = this.createProcessUnitColumnMapping(headers);
    
    // Get fresh facility list (including any newly imported facilities from the same operation)
    console.log('Fetching updated facility list for process unit import...');
    const facilities = await lastValueFrom(this.facilityService.getAllFacilities());
    console.log(`Found ${facilities.length} facilities for process unit lookup`);
    
    // Process each data row
    const result: ImportResult = {
      totalRows: dataRows.length,
      successCount: 0,
      updateCount: 0,
      errorCount: 0,
      errors: [],
      warnings: []
    };
    
    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i] as (string | number)[];
      try {
        const operationType = await this.processProcessUnitRow(row, columnMapping, facilities, i + 2);
        if (operationType === 'update') {
          result.updateCount!++;
        } else {
          result.successCount++;
        }
      } catch (error) {
        const errorMessage = `System Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        result.errorCount++;
        result.errors.push(errorMessage);
      }
    }
    
    return result;
  }

  /**
   * Process the corrosion loop worksheet for circuits/equipment
   */
  private async processCorrosionLoopSheet(workbook: any, XLSX: any, sheetName: string): Promise<ImportResult> {
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length < 2) {
      return {
        totalRows: 0,
        successCount: 0,
        errorCount: 0,
        errors: [],
        warnings: ['Corrosion loop sheet is empty or has no data rows']
      };
    }
    
    // Parse the Excel data
    const headers = jsonData[0] as string[];
    const dataRows = jsonData.slice(1);
    
    // Create column mapping
    const columnMapping = this.createCorrosionLoopColumnMapping(headers);
    
    // Get process units for foreign key resolution
    console.log('Fetching process units for corrosion loop import...');
    const processUnits = await lastValueFrom(this.processUnitService.getAllProcessUnits());
    console.log(`Found ${processUnits.length} process units for corrosion loop lookup`);
    
    // Get corrosion loop type (coe_type for 'cl')
    console.log('Fetching circuit/equipment types for corrosion loop import...');
    const coeTypes = await lastValueFrom(this.circuitOrEquipmentTypeService.getAll());
    const clType = coeTypes.find(type => type.name.toLowerCase() === 'cl');
    
    if (!clType) {
      return {
        totalRows: dataRows.length,
        successCount: 0,
        updateCount: 0,
        errorCount: dataRows.length,
        errors: [`Corrosion loop type 'cl' not found in circuit/equipment types. Available types: ${coeTypes.map(t => t.name).join(', ')}`],
        warnings: []
      };
    }
    
    console.log(`Found corrosion loop type 'cl' with ID: ${clType.id}`);
    
    // Process each data row
    const result: ImportResult = {
      totalRows: dataRows.length,
      successCount: 0,
      updateCount: 0,
      errorCount: 0,
      errors: [],
      warnings: []
    };
    
    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i] as (string | number)[];
      try {
        const operationType = await this.processCorrosionLoopRow(row, columnMapping, processUnits, clType.id, i + 2);
        if (operationType === 'update') {
          result.updateCount!++;
        } else {
          result.successCount++;
        }
      } catch (error) {
        const errorMessage = `Corrosion Loop Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`;
        result.errorCount++;
        result.errors.push(errorMessage);
      }
    }
    
    return result;
  }

  /**
   * Create column mapping for facility data
   */
  private createFacilityColumnMapping(headers: string[]): { [key: string]: number } {
    const mapping: { [key: string]: number } = {};
    
    // Map common header variations to standard field names
    const headerMappings: { [key: string]: string[] } = {
      'facilityId': ['Facility ID', 'FacilityID', 'ID'],
      'facilityName': ['Facility Name', 'FacilityName', 'Name'],
      'location': ['Geographical Location', 'Location', 'Geo Location'],
      'industrySector': ['Industry Sector', 'IndustrySector', 'Sector'],
      'operatingPhilosophy': ['Operating Philosophy', 'OperatingPhilosophy', 'Philosophy'],
      'designLife': ['Design Life', 'DesignLife', 'Life'],
      'installationDate': ['Service Start Date', 'Installation Date', 'Start Date', 'ServiceStartDate'],
      'installationType': ['Installation Type', 'InstallationType', 'Type'],
      'regulatoryRequirements': ['Regulatory Requirements', 'RegulatoryRequirements', 'Requirements'],
      'rbiProgramVersion': ['RBI Program Version', 'RBIProgramVersion', 'Program Version'],
      'lastRbiUpdateDate': ['Last RBI Update Date', 'LastRBIUpdateDate', 'Update Date'],
      'manpowerCapacity': ['No Of Persons Living Onsite', 'Manpower Capacity', 'ManpowerCapacity', 'Persons'],
      'ambientConditions': ['Ambient Condition', 'AmbientConditions', 'Conditions']
    };
    
    headers.forEach((header, index) => {
      const normalizedHeader = header.trim();
      
      // Find matching field
      for (const [field, variations] of Object.entries(headerMappings)) {
        if (variations.some(variation => 
          normalizedHeader.toLowerCase() === variation.toLowerCase() ||
          normalizedHeader.toLowerCase().includes(variation.toLowerCase())
        )) {
          mapping[field] = index;
          break;
        }
      }
    });
    
    return mapping;
  }

  /**
   * Process a single facility row
   * If facility_id exists in database: updates the existing record
   * If facility_id does not exist in database: creates new record with auto-generated ID (ignores supplied facility_id)
   * If no facility_id provided: checks facility_name against existing facilities
   *   - If facility_name matches existing facility: updates the existing record
   *   - If facility_name doesn't match: creates new record with auto-generated ID
   */
  private async processFacilityRow(
    row: (string | number)[], 
    columnMapping: { [key: string]: number },
    industrySectors: IndustrySectorDTO[],
    installationTypes: InstallationTypeDTO[],
    rowNumber: number
  ): Promise<'create' | 'update'> {
    
    // Extract facility data
    const facilityData: any = {};
    
    // Map basic fields
    if (columnMapping['facilityName'] !== undefined) {
      facilityData.facilityName = this.getCellValue(row, columnMapping['facilityName']);
    }
    if (columnMapping['location'] !== undefined) {
      facilityData.location = this.getCellValue(row, columnMapping['location']);
    }
    if (columnMapping['operatingPhilosophy'] !== undefined) {
      facilityData.operatingPhilosophy = this.getCellValue(row, columnMapping['operatingPhilosophy']);
    }
    if (columnMapping['designLife'] !== undefined) {
      facilityData.designLife = parseInt(this.getCellValue(row, columnMapping['designLife'])) || 0;
    }
    if (columnMapping['installationDate'] !== undefined) {
      facilityData.installationDate = this.formatDate(this.getCellValue(row, columnMapping['installationDate']));
    }
    if (columnMapping['regulatoryRequirements'] !== undefined) {
      facilityData.regulatoryRequirements = this.getCellValue(row, columnMapping['regulatoryRequirements']);
    }
    if (columnMapping['rbiProgramVersion'] !== undefined) {
      facilityData.rbiProgramVersion = this.getCellValue(row, columnMapping['rbiProgramVersion']);
    }
    if (columnMapping['lastRbiUpdateDate'] !== undefined) {
      facilityData.lastRbiUpdateDate = this.formatDate(this.getCellValue(row, columnMapping['lastRbiUpdateDate']));
    }
    if (columnMapping['manpowerCapacity'] !== undefined) {
      facilityData.manpowerCapacity = parseInt(this.getCellValue(row, columnMapping['manpowerCapacity'])) || 0;
    }
    if (columnMapping['ambientConditions'] !== undefined) {
      facilityData.ambientConditions = this.getCellValue(row, columnMapping['ambientConditions']);
    }

    // Map industry sector
    if (columnMapping['industrySector'] !== undefined) {
      const sectorName = this.getCellValue(row, columnMapping['industrySector']);
      const sector = industrySectors.find(s => 
        s.name.toLowerCase() === sectorName.toLowerCase() ||
        s.description.toLowerCase() === sectorName.toLowerCase()
      );
      if (sector) {
        facilityData.industrySector = sector.id;
      } else {
        // Try to find a partial match
        const partialMatch = industrySectors.find(s => 
          s.name.toLowerCase().includes(sectorName.toLowerCase()) ||
          sectorName.toLowerCase().includes(s.name.toLowerCase())
        );
        if (partialMatch) {
          facilityData.industrySector = partialMatch.id;
        } else {
          // Default to first available or create warning
          facilityData.industrySector = industrySectors.length > 0 ? industrySectors[0].id : 1;
          console.warn(`Industry sector '${sectorName}' not found, using default`);
        }
      }
    }

    // Map installation type
    if (columnMapping['installationType'] !== undefined) {
      const typeName = this.getCellValue(row, columnMapping['installationType']);
      const installType = installationTypes.find(t => 
        t.name.toLowerCase() === typeName.toLowerCase() ||
        t.description.toLowerCase() === typeName.toLowerCase()
      );
      if (installType) {
        facilityData.installationType = installType.id;
      } else {
        // Try to find a partial match
        const partialMatch = installationTypes.find(t => 
          t.name.toLowerCase().includes(typeName.toLowerCase()) ||
          typeName.toLowerCase().includes(t.name.toLowerCase())
        );
        if (partialMatch) {
          facilityData.installationType = partialMatch.id;
        } else {
          // Default to first available or create warning
          facilityData.installationType = installationTypes.length > 0 ? installationTypes[0].id : 1;
          console.warn(`Installation type '${typeName}' not found, using default`);
        }
      }
    }

    // Validate required fields
    if (!facilityData.facilityName || facilityData.facilityName.trim() === '') {
      throw new Error('Facility Name is required');
    }

    // Check if this is an update (has Facility ID) or lookup by name
    const facilityId = columnMapping['facilityId'] !== undefined ? 
      parseInt(this.getCellValue(row, columnMapping['facilityId'])) : null;

    if (facilityId && facilityId > 0) {
      // Check if facility exists in database by ID first
      try {
        await lastValueFrom(this.facilityService.getFacilityById(facilityId));
        // Facility exists in database, update the existing record
        console.log(`Updating existing facility with ID: ${facilityId}`);
        await lastValueFrom(this.facilityService.updateFacility(facilityId, facilityData));
        return 'update';
      } catch (error) {
        // Facility doesn't exist in database (likely 404 error)
        // Create new facility with auto-generated ID, ignoring the supplied facility_id
        console.log(`Facility ID ${facilityId} not found in database, creating new facility`);
        await lastValueFrom(this.facilityService.createFacility(facilityData));
        return 'create';
      }
    } else {
      // No facility ID provided - check if facility exists by exact name match
      try {
        // Get all facilities to check for exact name match
        const allFacilities = await lastValueFrom(this.facilityService.getAllFacilities());
        
        // Try exact name match only
        const existingFacility = allFacilities.find(f => 
          f.facilityName.toLowerCase() === facilityData.facilityName.toLowerCase()
        );
        
        if (existingFacility) {
          // Found matching facility by exact name, update it
          console.log(`Updating existing facility by exact name match: "${facilityData.facilityName}" (ID: ${existingFacility.facilityId})`);
          await lastValueFrom(this.facilityService.updateFacility(existingFacility.facilityId, facilityData));
          return 'update';
        } else {
          // No matching facility found, create new one
          console.log(`No matching facility name found, creating new facility: "${facilityData.facilityName}"`);
          await lastValueFrom(this.facilityService.createFacility(facilityData));
          return 'create';
        }
      } catch (error) {
        // If we can't get facilities for comparison, just create new one
        console.log(`Error during facility lookup, creating new facility: "${facilityData.facilityName}"`);
        await lastValueFrom(this.facilityService.createFacility(facilityData));
        return 'create';
      }
    }
  }

  /**
   * Get cell value safely
   */
  private getCellValue(row: (string | number)[], index: number): string {
    if (index < 0 || index >= row.length) {
      return '';
    }
    const value = row[index];
    return value !== null && value !== undefined ? value.toString().trim() : '';
  }

  /**
   * Format date for API
   */
  private formatDate(dateValue: string): string {
    if (!dateValue) return '';
    
    try {
      // Handle various date formats
      let date: Date;
      
      // Check if it's already in YYYY-MM-DD format
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        return dateValue;
      }
      
      // Try to parse common date formats
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateValue)) {
        // MM/DD/YYYY or DD/MM/YYYY format
        const parts = dateValue.split('/');
        date = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
      } else if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(dateValue)) {
        // MM-DD-YYYY or DD-MM-YYYY format
        const parts = dateValue.split('-');
        date = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
      } else {
        // Try to parse as-is
        date = new Date(dateValue);
      }
      
      if (isNaN(date.getTime())) {
        return '';
      }
      
      // Format as YYYY-MM-DD
      return date.toISOString().split('T')[0];
      
    } catch (error) {
      console.warn(`Failed to parse date: ${dateValue}`);
      return '';
    }
  }

  /**
   * Create column mapping for process unit data
   */
  private createProcessUnitColumnMapping(headers: string[]): { [key: string]: number } {
    const mapping: { [key: string]: number } = {};
    
    console.log('Process unit headers received:', headers);
    
    // Map System sheet header variations to standard field names
    // Expected format: System ID,System Name,Description,Area Name,Facility Name,Operating Condition Pressure,Operating Condition Temperature
    const headerMappings: { [key: string]: string[] } = {
      'unitId': ['System ID', 'SystemID', 'Unit ID', 'UnitID', 'ID'],
      'unitName': ['System Name', 'SystemName', 'Unit Name', 'UnitName', 'Name'],
      'description': ['Description', 'Unit Description', 'System Description'],
      'areaName': ['Area Name', 'AreaName', 'Area'],
      'facilityName': ['Facility Name', 'FacilityName', 'Facility'],
      'operatingConditionPressure': ['Operating Condition Pressure', 'Operating Pressure', 'Pressure'],
      'operatingConditionTemperature': ['Operating Condition Temperature', 'Operating Temperature', 'Temperature']
    };
    
    headers.forEach((header, index) => {
      // Handle potential null/undefined headers and clean up whitespace/special characters
      const normalizedHeader = (header || '').toString().trim().replace(/\s+/g, ' ');
      
      // Find matching field (exact match only for more precise mapping)
      for (const [field, variations] of Object.entries(headerMappings)) {
        if (variations.some(variation => 
          normalizedHeader.toLowerCase() === variation.toLowerCase()
        )) {
          mapping[field] = index;
          console.log(`Process unit column mapping: "${normalizedHeader}" (index ${index}) -> ${field}`);
          break;
        }
      }
    });
    
    console.log('Final process unit column mapping:', mapping);
    
    // Validate that required columns are found
    const requiredFields = ['facilityName', 'unitName'];
    const missingFields = requiredFields.filter(field => mapping[field] === undefined);
    
    if (missingFields.length > 0) {
      console.error('Missing required columns:', missingFields);
      console.error('Available headers:', headers);
      console.error('Expected headers:', ['System ID', 'System Name', 'Description', 'Area Name', 'Facility Name', 'Operating Condition Pressure', 'Operating Condition Temperature']);
    }
    
    return mapping;
  }

  /**
   * Create column mapping for corrosion loop data
   */
  private createCorrosionLoopColumnMapping(headers: string[]): { [key: string]: number } {
    const mapping: { [key: string]: number } = {};
    
    console.log('Corrosion loop headers received:', headers);
    
    // Map corrosion loop sheet header variations to standard field names
    // Expected format: Corrosion Loop ID,Corrosion Loop Name,Description,System Name
    const headerMappings: { [key: string]: string[] } = {
      'coeId': ['Corrosion Loop ID', 'CorrosionLoopID', 'COE ID', 'COEID', 'Circuit ID', 'ID'],
      'coeName': ['Corrosion Loop Name', 'CorrosionLoopName', 'COE Name', 'COEName', 'Circuit Name', 'Name'],
      'description': ['Description', 'Loop Description', 'Circuit Description'],
      'systemName': ['System Name', 'SystemName', 'Unit Name', 'UnitName', 'Process Unit']
    };
    
    headers.forEach((header, index) => {
      // Handle potential null/undefined headers and clean up whitespace/special characters
      const normalizedHeader = (header || '').toString().trim().replace(/\s+/g, ' ');
      
      // Find matching field (exact match only for more precise mapping)
      for (const [field, variations] of Object.entries(headerMappings)) {
        if (variations.some(variation => 
          normalizedHeader.toLowerCase() === variation.toLowerCase()
        )) {
          mapping[field] = index;
          console.log(`Corrosion loop column mapping: "${normalizedHeader}" (index ${index}) -> ${field}`);
          break;
        }
      }
    });
    
    console.log('Final corrosion loop column mapping:', mapping);
    
    // Validate that required columns are found
    const requiredFields = ['coeName', 'systemName'];
    const missingFields = requiredFields.filter(field => mapping[field] === undefined);
    
    if (missingFields.length > 0) {
      console.error('Missing required columns:', missingFields);
      console.error('Available headers:', headers);
      console.error('Expected headers:', ['Corrosion Loop ID', 'Corrosion Loop Name', 'Description', 'System Name']);
    }
    
    return mapping;
  }

  /**
   * Process a single process unit row from System sheet
   * 
   * CSV Format: System ID,System Name,Description,Area Name,Facility Name,Operating Condition Pressure,Operating Condition Temperature
   * 
   * Logic:
   * - If System ID (unit_id) is present and exists in database: updates the existing record
   * - If System ID is not present (null) or doesn't exist: lookup by System Name (unit_name)
   *   - If System Name matches existing unit in the same facility: updates the existing record  
   *   - If no matching System Name: creates new process unit record with auto-generated ID
   * - Facility foreign key resolved by exact match on Facility Name
   */
  private async processProcessUnitRow(
    row: (string | number)[], 
    columnMapping: { [key: string]: number },
    facilities: any[],
    rowNumber: number
  ): Promise<'create' | 'update'> {
    
    console.log(`Processing System row ${rowNumber}:`, row);
    
    // Extract process unit data from System sheet
    const processUnitData: any = {};
    
    // Map System Name to unitName
    if (columnMapping['unitName'] !== undefined) {
      processUnitData.unitName = this.getCellValue(row, columnMapping['unitName']);
    }
    
    // Map other fields
    if (columnMapping['description'] !== undefined) {
      processUnitData.description = this.getCellValue(row, columnMapping['description']);
    }
    if (columnMapping['areaName'] !== undefined) {
      processUnitData.areaName = this.getCellValue(row, columnMapping['areaName']);
    }
    if (columnMapping['operatingConditionPressure'] !== undefined) {
      processUnitData.operatingConditionPressure = this.getCellValue(row, columnMapping['operatingConditionPressure']);
    }
    if (columnMapping['operatingConditionTemperature'] !== undefined) {
      processUnitData.operatingConditionTemperature = this.getCellValue(row, columnMapping['operatingConditionTemperature']);
    }

    // Validate required fields first
    if (!processUnitData.unitName || processUnitData.unitName.trim() === '') {
      throw new Error('System Name is required');
    }

    // Resolve facility foreign key by Facility Name (exact match)
    let facilityId: number | null = null;
    
    if (columnMapping['facilityName'] !== undefined) {
      const facilityName = this.getCellValue(row, columnMapping['facilityName']);
      console.log(`Row ${rowNumber}: Looking up facility: "${facilityName}"`);
      
      if (!facilityName || facilityName.trim() === '') {
        throw new Error('Facility Name is required and cannot be empty');
      }
      
      // Find facility by exact name match
      const facility = facilities.find(f => 
        f.facilityName.toLowerCase().trim() === facilityName.toLowerCase().trim()
      );
      
      if (facility) {
        facilityId = facility.facilityId;
        console.log(`Row ${rowNumber}: Found facility "${facilityName}" with ID: ${facilityId}`);
      } else {
        const availableFacilities = facilities.map(f => `"${f.facilityName}" (ID: ${f.facilityId})`).join(', ');
        throw new Error(`Facility "${facilityName}" not found. Available facilities: ${availableFacilities}`);
      }
    } else {
      const availableColumns = Object.keys(columnMapping).join(', ');
      throw new Error(`Facility Name column not found in System sheet. Available mapped columns: ${availableColumns}. Please ensure the header is exactly "Facility Name".`);
    }
    
    processUnitData.facilityId = facilityId;

    // Check if System ID (unit_id) is provided
    const unitId = columnMapping['unitId'] !== undefined ? 
      this.parseIntegerSafely(this.getCellValue(row, columnMapping['unitId'])) : null;

    if (unitId && unitId > 0) {
      // System ID provided - check if it exists in database
      try {
        await lastValueFrom(this.processUnitService.getProcessUnitById(unitId));
        console.log(`Row ${rowNumber}: Updating existing process unit with System ID: ${unitId}`);
        await lastValueFrom(this.processUnitService.updateProcessUnit(unitId, processUnitData));
        return 'update';
      } catch (error) {
        console.log(`Row ${rowNumber}: System ID ${unitId} not found in database, creating new process unit`);
        await lastValueFrom(this.processUnitService.createProcessUnit(processUnitData));
        return 'create';
      }
    } else {
      // No System ID provided or invalid - lookup by System Name within the same facility
      try {
        const existingUnits = await lastValueFrom(this.processUnitService.getProcessUnitsByFacility(facilityId!));
        const existingUnit = existingUnits.find(unit => 
          unit.unitName && processUnitData.unitName &&
          unit.unitName.toLowerCase().trim() === processUnitData.unitName.toLowerCase().trim()
        );
        
        if (existingUnit && existingUnit.unitId) {
          console.log(`Row ${rowNumber}: Updating existing process unit by System Name: "${processUnitData.unitName}" (ID: ${existingUnit.unitId})`);
          await lastValueFrom(this.processUnitService.updateProcessUnit(existingUnit.unitId, processUnitData));
          return 'update';
        } else {
          console.log(`Row ${rowNumber}: Creating new process unit: "${processUnitData.unitName}"`);
          await lastValueFrom(this.processUnitService.createProcessUnit(processUnitData));
          return 'create';
        }
      } catch (error) {
        // If we can't get existing units for comparison, create new one
        console.log(`Row ${rowNumber}: Error checking existing units, creating new process unit: "${processUnitData.unitName}"`);
        await lastValueFrom(this.processUnitService.createProcessUnit(processUnitData));
        return 'create';
      }
    }
  }

  /**
   * Process a single corrosion loop row from corrosion loop sheet
   * 
   * CSV Format: Corrosion Loop ID,Corrosion Loop Name,Description,System Name
   * 
   * Logic:
   * - If Corrosion Loop ID (coe_id) is present and exists in database: updates the existing record
   * - If Corrosion Loop ID is not present (null) or doesn't exist: lookup by Corrosion Loop Name (coe_name)
   *   - If Corrosion Loop Name matches existing circuit in the same process unit: updates the existing record  
   *   - If no matching Corrosion Loop Name: creates new circuit record with auto-generated ID
   * - Process unit foreign key resolved by exact match on System Name
   * - coe_type is set to the 'cl' type ID
   */
  private async processCorrosionLoopRow(
    row: (string | number)[], 
    columnMapping: { [key: string]: number },
    processUnits: any[],
    clTypeId: number,
    rowNumber: number
  ): Promise<'create' | 'update'> {
    
    console.log(`Processing Corrosion Loop row ${rowNumber}:`, row);
    
    // Extract corrosion loop data from sheet
    const corrosionLoopData: any = {};
    
    // Map Corrosion Loop Name to coeName
    if (columnMapping['coeName'] !== undefined) {
      corrosionLoopData.coeName = this.getCellValue(row, columnMapping['coeName']);
    }
    
    // Map other fields
    if (columnMapping['description'] !== undefined) {
      corrosionLoopData.description = this.getCellValue(row, columnMapping['description']);
    }

    // Set coe_type to 'cl' type
    corrosionLoopData.coeType = clTypeId;

    // Validate required fields first
    if (!corrosionLoopData.coeName || corrosionLoopData.coeName.trim() === '') {
      throw new Error('Corrosion Loop Name is required');
    }

    // Resolve process unit foreign key by System Name (exact match)
    let processUnitId: number | null = null;
    
    if (columnMapping['systemName'] !== undefined) {
      const systemName = this.getCellValue(row, columnMapping['systemName']);
      console.log(`Row ${rowNumber}: Looking up process unit: "${systemName}"`);
      
      if (!systemName || systemName.trim() === '') {
        throw new Error('System Name is required and cannot be empty');
      }
      
      // Find process unit by exact name match
      const processUnit = processUnits.find(pu => 
        pu.unitName.toLowerCase().trim() === systemName.toLowerCase().trim()
      );
      
      if (processUnit) {
        processUnitId = processUnit.unitId;
        console.log(`Row ${rowNumber}: Found process unit "${systemName}" with ID: ${processUnitId}`);
      } else {
        const availableUnits = processUnits.map(pu => `"${pu.unitName}" (ID: ${pu.unitId})`).join(', ');
        throw new Error(`Process unit "${systemName}" not found. Available process units: ${availableUnits}`);
      }
    } else {
      const availableColumns = Object.keys(columnMapping).join(', ');
      throw new Error(`System Name column not found in corrosion loop sheet. Available mapped columns: ${availableColumns}. Please ensure the header is exactly "System Name".`);
    }
    
    // Convert single processUnitId to processUnitIds array for new API structure
    corrosionLoopData.processUnitIds = processUnitId ? [processUnitId] : [];

    // Check if Corrosion Loop ID (coe_id) is provided
    const coeId = columnMapping['coeId'] !== undefined ? 
      this.parseIntegerSafely(this.getCellValue(row, columnMapping['coeId'])) : null;

    if (coeId && coeId > 0) {
      // Corrosion Loop ID provided - check if it exists in database
      try {
        await lastValueFrom(this.circuitOrEquipmentService.getById(coeId));
        console.log(`Row ${rowNumber}: Updating existing corrosion loop with ID: ${coeId}`);
        await lastValueFrom(this.circuitOrEquipmentService.update(coeId, corrosionLoopData));
        return 'update';
      } catch (error) {
        console.log(`Row ${rowNumber}: Corrosion Loop ID ${coeId} not found in database, creating new corrosion loop`);
        await lastValueFrom(this.circuitOrEquipmentService.create(corrosionLoopData));
        return 'create';
      }
    } else {
      // No Corrosion Loop ID provided or invalid - lookup by Corrosion Loop Name within the same process unit
      try {
        const existingCircuits = await lastValueFrom(this.circuitOrEquipmentService.getAll());
        const existingCircuit = existingCircuits.find(circuit => 
          circuit.coeName && corrosionLoopData.coeName &&
          circuit.coeName.toLowerCase().trim() === corrosionLoopData.coeName.toLowerCase().trim() &&
          circuit.processUnitIds && processUnitId && circuit.processUnitIds.includes(processUnitId)
        );
        
        if (existingCircuit && existingCircuit.coeId) {
          console.log(`Row ${rowNumber}: Updating existing corrosion loop by name: "${corrosionLoopData.coeName}" (ID: ${existingCircuit.coeId})`);
          await lastValueFrom(this.circuitOrEquipmentService.update(existingCircuit.coeId, corrosionLoopData));
          return 'update';
        } else {
          console.log(`Row ${rowNumber}: Creating new corrosion loop: "${corrosionLoopData.coeName}"`);
          await lastValueFrom(this.circuitOrEquipmentService.create(corrosionLoopData));
          return 'create';
        }
      } catch (error) {
        // If we can't get existing circuits for comparison, create new one
        console.log(`Row ${rowNumber}: Error checking existing circuits, creating new corrosion loop: "${corrosionLoopData.coeName}"`);
        await lastValueFrom(this.circuitOrEquipmentService.create(corrosionLoopData));
        return 'create';
      }
    }
  }

  /**
   * Parse integer safely, returning null for invalid values
   */
  private parseIntegerSafely(value: string): number | null {
    if (!value || value.trim() === '') {
      return null;
    }
    const parsed = parseInt(value);
    return isNaN(parsed) ? null : parsed;
  }
}