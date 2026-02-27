import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { FacilityService } from './facility.service';
import { ProcessUnitService } from './process-unit.service';
import { CircuitOrEquipmentService } from './circuit-or-equipment.service';
import { AssetService } from './asset.service';
import { PartService } from './part.service';
import { PartGeneralService } from './part-general.service';
import { PartDesignService } from './part-design.service';
import { PartDetailService } from './part-detail.service';
import { PartMeasurementCo2CorrosionService } from './part-measurement-co2-corrosion.service';
import { PartMeasurementExternalCorrosionService } from './part-measurement-external-corrosion.service';
import { PartMeasurementExternalSccService } from './part-measurement-external-scc.service';
import { PartMeasurementSandErosionService } from './part-measurement-sand-erosion.service';
import { PartMeasurementWaterCorrosionService } from './part-measurement-water-corrosion.service';
import { PartMeasurementMicService } from './part-measurement-mic.service';
import { PartMeasurementOtherDegradationService } from './part-measurement-other-degradation.service';

@Injectable({
  providedIn: 'root'
})
export class ExcelExportService {

  constructor(
    private facilityService: FacilityService,
    private processUnitService: ProcessUnitService,
    private circuitOrEquipmentService: CircuitOrEquipmentService,
    private assetService: AssetService,
    private partService: PartService,
    private partGeneralService: PartGeneralService,
    private partDesignService: PartDesignService,
    private partDetailService: PartDetailService,
    private partMeasurementCo2CorrosionService: PartMeasurementCo2CorrosionService,
    private partMeasurementExternalCorrosionService: PartMeasurementExternalCorrosionService,
    private partMeasurementExternalSccService: PartMeasurementExternalSccService,
    private partMeasurementSandErosionService: PartMeasurementSandErosionService,
    private partMeasurementWaterCorrosionService: PartMeasurementWaterCorrosionService,
    private partMeasurementMicService: PartMeasurementMicService,
    private partMeasurementOtherDegradationService: PartMeasurementOtherDegradationService
  ) {}

  async exportAll(): Promise<Blob> {

     // Import XLSX library dynamically
      const XLSX = await import('xlsx');
      
      // Create a new workbook
      const workbook = XLSX.utils.book_new();
      
      // Add Facility sheet (now async)
      await this.addFacilitySheet(workbook, XLSX);
      
      // Add System sheet (process systems)
      await this.addSystemSheet(workbook, XLSX);
      
      // Add Corrosion Loop sheet (circuits with coe_type = 'cl')
      await this.addCorrosionLoopSheet(workbook, XLSX);
      
      // Add Equipment sheet (equipment with coe_type = 'equip')
      await this.addEquipmentSheet(workbook, XLSX);
      
      // Add Tag sheet (assets)
      await this.addTagSheet(workbook, XLSX);
      
      // Add comprehensive Part sheet (union of all part tables)
      await this.addComprehensivePartSheet(workbook, XLSX);
      
      // Add Parts-basic sheet
      await this.addPartsBasicSheet(workbook, XLSX);
      
      // Add Part-general sheet
      await this.addPartGeneralSheet(workbook, XLSX);
      
      // Add Part-design sheet
      await this.addPartDesignSheet(workbook, XLSX);
      
      // Add Part-detail sheet
      await this.addPartDetailSheet(workbook, XLSX);
      
      // Add Part-msmt-co2-corr sheet
      await this.addPartMeasurementCo2CorrosionSheet(workbook, XLSX);
      
      // Add Part-msmt-external-corr sheet
      await this.addPartMeasurementExternalCorrosionSheet(workbook, XLSX);
      
      // Add Part-msmt-external-scc sheet
      await this.addPartMeasurementExternalSccSheet(workbook, XLSX);
      
      // Add Part-msmt-sand-ero sheet
      await this.addPartMeasurementSandErosionSheet(workbook, XLSX);
      
      // Add Part-msmt-water-corr sheet
      await this.addPartMeasurementWaterCorrosionSheet(workbook, XLSX);
      
      // Add Part-msmt-mic sheet
      await this.addPartMeasurementMicSheet(workbook, XLSX);
      
      // Add Part-msmt-other-deg sheet
      await this.addPartMeasurementOtherDegradationSheet(workbook, XLSX);
      
      // Generate Excel file
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      
      // Create blob and download
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
     return blob;
  }


  async addFacilitySheet(workbook: any, XLSX: any): Promise<void> {
    try {
      // Fetch real facility data using the CRUD REST API
      const facilities = await lastValueFrom(this.facilityService.getAllFacilities());
      
      // Transform facility data to Excel format with proper headers
      const facilityData = facilities.map(facility => ({
        'Facility ID': facility.facilityId || '',
        'Facility Name': facility.facilityName || '',
        'Geographical Location': facility.location || '',
        'Industry Sector': facility.industrySector || '',
        'Facility Type': facility.facilityType || '',
        'Operating Philosophy': facility.operatingPhilosophy || '',
        'Design Life': facility.designLife || '',
        'Service Start Date': facility.installationDate || '',
        'Installation Type': facility.installationType || '',
        'Regulatory Requirements': facility.regulatoryRequirements || '',
        'RBI Program Version': facility.rbiProgramVersion || '',
        'Last RBI Update Date': facility.lastRbiUpdateDate || '',
        'No Of Persons Living Onsite': facility.manpowerCapacity || '',
        'Ambient Condition': facility.ambientConditions || ''
      }));

      // If no facilities exist, create a template with headers only
      if (facilityData.length === 0) {
        facilityData.push({
          'Facility ID': '',
          'Facility Name': '',
          'Geographical Location': '',
          'Industry Sector': '',
          'Facility Type': '',
          'Operating Philosophy': '',
          'Design Life': '',
          'Service Start Date': '',
          'Installation Type': '',
          'Regulatory Requirements': '',
          'RBI Program Version': '',
          'Last RBI Update Date': '',
          'No Of Persons Living Onsite': '',
          'Ambient Condition': ''
        });
      }

      const worksheet = XLSX.utils.json_to_sheet(facilityData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Facility');
    } catch (error) {
      console.error('Error fetching facility data:', error);
      
      // Fallback: create empty template if API call fails
      const emptyTemplate = [{
        'Facility ID': '',
        'Facility Name': '',
        'Geographical Location': '',
        'Industry Sector': '',
        'Facility Type': '',
        'Operating Philosophy': '',
        'Design Life': '',
        'Service Start Date': '',
        'Installation Type': '',
        'Regulatory Requirements': '',
        'RBI Program Version': '',
        'Last RBI Update Date': '',
        'No Of Persons Living Onsite': '',
        'Ambient Condition': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Facility');
    }
  }

  async addSystemSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      // Fetch real process unit data using the CRUD REST API
      const processUnits = await lastValueFrom(this.processUnitService.getAllProcessUnits());
      const facilities = await lastValueFrom(this.facilityService.getAllFacilities());
      
      // Create a map of facility ID to facility name for lookup
      const facilityMap = new Map<number, string>();
      facilities.forEach(facility => {
        facilityMap.set(facility.facilityId, facility.facilityName);
      });
      
      // Transform process unit data to Excel format with proper headers
      const systemData = processUnits.map(processUnit => ({
        'System ID': processUnit.unitId || '',
        'System Name': processUnit.unitName || '',
        'Description': processUnit.description || '',
        'Area Name': processUnit.areaName || '',
        'Facility Name': facilityMap.get(processUnit.facilityId || 0) || '',
        'Operating Condition Pressure': processUnit.operatingConditionPressure || '',
        'Operating Condition Temperature': processUnit.operatingConditionTemperature || ''
      }));

      // If no process systems exist, create a template with headers only
      if (systemData.length === 0) {
        systemData.push({
          'System ID': '',
          'System Name': '',
          'Description': '',
          'Area Name': '',
          'Facility Name': '',
          'Operating Condition Pressure': '',
          'Operating Condition Temperature': ''
        });
      }

      const worksheet = XLSX.utils.json_to_sheet(systemData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'System');
    } catch (error) {
      console.error('Error fetching process unit data:', error);
      
      // Fallback: create empty template if API call fails
      const emptyTemplate = [{
        'System ID': '',
        'System Name': '',
        'Description': '',
        'Area Name': '',
        'Facility Name': '',
        'Operating Condition Pressure': '',
        'Operating Condition Temperature': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'System');
    }
  }

  async addCorrosionLoopSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      // Fetch real corrosion loop data using the CRUD REST API (circuits with coe_type = 'cl')
      const circuits = await lastValueFrom(this.circuitOrEquipmentService.getAllCircuits());
      const processUnits = await lastValueFrom(this.processUnitService.getAllProcessUnits());
      const facilities = await lastValueFrom(this.facilityService.getAllFacilities());
      
      // Create maps for lookups
      const processUnitMap = new Map<number, string>();
      const facilityMap = new Map<number, string>();
      
      processUnits.forEach(pu => {
        processUnitMap.set(pu.unitId || 0, pu.unitName);
      });
      
      facilities.forEach(facility => {
        facilityMap.set(facility.facilityId, facility.facilityName);
      });
      
      // Transform circuit data to Excel format with proper headers
      const corrosionLoopData = circuits.map(circuit => {
        // Handle multiple process units - get first one for facility name, join all for system names
        const processUnitsForCircuit = processUnits.filter(pu => 
          circuit.processUnitIds && pu.unitId !== undefined && circuit.processUnitIds.includes(pu.unitId)
        );
        const facilityName = processUnitsForCircuit.length > 0 ? 
          facilityMap.get(processUnitsForCircuit[0].facilityId || 0) : '';
        const systemNames = processUnitsForCircuit.map(pu => pu.unitName).join(', ');
        
        return {
          'Corrosion Loop ID': circuit.coeId || '',
          'Corrosion Loop Name': circuit.coeName || '',
          'Description': circuit.description || '',
          'System Name': systemNames,
          'Facility Name': facilityName || ''
        };
      });

      // If no corrosion loops exist, create a template with headers only
      if (corrosionLoopData.length === 0) {
        corrosionLoopData.push({
          'Corrosion Loop ID': '',
          'Corrosion Loop Name': '',
          'Description': '',
          'System Name': '',
          'Facility Name': ''
        });
      }

      const worksheet = XLSX.utils.json_to_sheet(corrosionLoopData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Corrosion Loop');
    } catch (error) {
      console.error('Error fetching corrosion loop data:', error);
      
      // Fallback: create empty template if API call fails
      const emptyTemplate = [{
        'Corrosion Loop ID': '',
        'Corrosion Loop Name': '',
        'Description': '',
        'System Name': '',
        'Facility Name': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Corrosion Loop');
    }
  }

  async addEquipmentSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      // Fetch real equipment data using the CRUD REST API (equipment with coe_type = 'equip')
      const equipment = await lastValueFrom(this.circuitOrEquipmentService.getAllEquipment());
      const processUnits = await lastValueFrom(this.processUnitService.getAllProcessUnits());
      const facilities = await lastValueFrom(this.facilityService.getAllFacilities());
      
      // Create maps for lookups
      const processUnitMap = new Map<number, string>();
      const facilityMap = new Map<number, string>();
      
      processUnits.forEach(pu => {
        processUnitMap.set(pu.unitId || 0, pu.unitName);
      });
      
      facilities.forEach(facility => {
        facilityMap.set(facility.facilityId, facility.facilityName);
      });
      
      // Transform equipment data to Excel format with proper headers
      const equipmentData = equipment.map(equip => {
        // Handle multiple process units - get first one for facility name, join all for system names
        const processUnitsForEquipment = processUnits.filter(pu => 
          equip.processUnitIds && pu.unitId !== undefined && equip.processUnitIds.includes(pu.unitId)
        );
        const facilityName = processUnitsForEquipment.length > 0 ? 
          facilityMap.get(processUnitsForEquipment[0].facilityId || 0) : '';
        const systemNames = processUnitsForEquipment.map(pu => pu.unitName).join(', ');
        
        return {
          'Equipment ID': equip.coeId || '',
          'Equipment Name': equip.coeName || '',
          'Description': equip.description || '',
          'System Name': systemNames,
          'Facility Name': facilityName || ''
        };
      });

      // If no equipment exist, create a template with headers only
      if (equipmentData.length === 0) {
        equipmentData.push({
          'Equipment ID': '',
          'Equipment Name': '',
          'Description': '',
          'System Name': '',
          'Facility Name': ''
        });
      }

      const worksheet = XLSX.utils.json_to_sheet(equipmentData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Equipment');
    } catch (error) {
      console.error('Error fetching equipment data:', error);
      
      // Fallback: create empty template if API call fails
      const emptyTemplate = [{
        'Equipment ID': '',
        'Equipment Name': '',
        'Description': '',
        'System Name': '',
        'Facility Name': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Equipment');
    }
  }

  async addTagSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      // Fetch real asset data using the CRUD REST API
      const assets = await lastValueFrom(this.assetService.getAll());
      const circuits = await lastValueFrom(this.circuitOrEquipmentService.getAll());
      const processUnits = await lastValueFrom(this.processUnitService.getAllProcessUnits());
      const facilities = await lastValueFrom(this.facilityService.getAllFacilities());
      
      // Create maps for lookups
      const circuitEquipmentMap = new Map<number, string>();
      const processUnitMap = new Map<number, string>();
      const facilityMap = new Map<number, string>();
      
      circuits.forEach(coe => {
        circuitEquipmentMap.set(coe.coeId, coe.coeName);
      });
      
      processUnits.forEach(pu => {
        processUnitMap.set(pu.unitId || 0, pu.unitName);
      });
      
      facilities.forEach(facility => {
        facilityMap.set(facility.facilityId, facility.facilityName);
      });
      
      // Transform asset data to Excel format with proper headers
      const tagData = assets.map(asset => {
        const circuitOrEquipment = circuits.find(coe => coe.coeId === asset.coeId);
        // Handle multiple process units - get first one for facility name
        const processUnitsForAsset = circuitOrEquipment?.processUnitIds ? 
          processUnits.filter(pu => pu.unitId !== undefined && circuitOrEquipment.processUnitIds!.includes(pu.unitId)) : [];
        const facilityName = processUnitsForAsset.length > 0 ? 
          facilityMap.get(processUnitsForAsset[0].facilityId || 0) : '';
        
        return {
          'Tag ID': asset.assetId || '',
          'Asset Tag': asset.assetTag || '',
          'Asset Name': asset.assetName || '',
          'Description': asset.description || '',
          'Corrosion Loop / Equipment Name': asset.coeName || circuitEquipmentMap.get(asset.coeId || 0) || '',
          'System Name': processUnitsForAsset.map(pu => pu.unitName).join(', '),
          'Facility Name': facilityName || ''
        };
      });

      // If no assets exist, create a template with headers only
      if (tagData.length === 0) {
        tagData.push({
          'Tag ID': '',
          'Asset Tag': '',
          'Asset Name': '',
          'Description': '',
          'Corrosion Loop / Equipment Name': '',
          'System Name': '',
          'Facility Name': ''
        });
      }

      const worksheet = XLSX.utils.json_to_sheet(tagData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Tag');
    } catch (error) {
      console.error('Error fetching asset data:', error);
      
      // Fallback: create empty template if API call fails
      const emptyTemplate = [{
        'Tag ID': '',
        'Asset Tag': '',
        'Asset Name': '',
        'Description': '',
        'Corrosion Loop / Equipment Name': '',
        'System Name': '',
        'Facility Name': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Tag');
    }
  }

  async addComprehensivePartSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding comprehensive Part sheet...');
      
      // Fetch data from all part-related services
      const [
        partsResponse,
        partGeneralResponse,
        partDesignResponse,
        partDetailResponse,
        partMeasurementCo2Response,
        partMeasurementExternalCorrosionResponse,
        partMeasurementExternalSccResponse,
        partMeasurementSandErosionResponse,
        partMeasurementWaterCorrosionResponse,
        partMeasurementMicResponse,
        partMeasurementOtherDegradationResponse
      ] = await Promise.all([
        lastValueFrom(this.partService.getAllParts()),
        lastValueFrom(this.partGeneralService.getAll()),
        lastValueFrom(this.partDesignService.getAll()),
        lastValueFrom(this.partDetailService.getAll()),
        lastValueFrom(this.partMeasurementCo2CorrosionService.getAll()),
        lastValueFrom(this.partMeasurementExternalCorrosionService.getAll()),
        lastValueFrom(this.partMeasurementExternalSccService.getAll()),
        lastValueFrom(this.partMeasurementSandErosionService.getAll()),
        lastValueFrom(this.partMeasurementWaterCorrosionService.getAll()),
        lastValueFrom(this.partMeasurementMicService.getAll()),
        lastValueFrom(this.partMeasurementOtherDegradationService.getAll())
      ]);

      // Create maps for easy lookup by partId
      const partGeneralMap = new Map(partGeneralResponse.map(g => [g.partId, g]));
      const partDesignMap = new Map(partDesignResponse.map(d => [d.partId, d]));
      const partDetailMap = new Map(partDetailResponse.map(d => [d.partId, d]));
      const partMeasurementCo2Map = new Map(partMeasurementCo2Response.map(m => [m.partId, m]));
      const partMeasurementExternalCorrosionMap = new Map(partMeasurementExternalCorrosionResponse.map(m => [m.partId, m]));
      const partMeasurementExternalSccMap = new Map(partMeasurementExternalSccResponse.map(m => [m.partId, m]));
      const partMeasurementSandErosionMap = new Map(partMeasurementSandErosionResponse.map(m => [m.partId, m]));
      const partMeasurementWaterCorrosionMap = new Map(partMeasurementWaterCorrosionResponse.map(m => [m.partId, m]));
      const partMeasurementMicMap = new Map(partMeasurementMicResponse.map(m => [m.partId, m]));
      const partMeasurementOtherDegradationMap = new Map(partMeasurementOtherDegradationResponse.map(m => [m.partId, m]));

      if (partsResponse && partsResponse.length > 0) {
        // Create comprehensive data by joining all related tables
        const comprehensiveData = partsResponse.map(part => {
          const general = partGeneralMap.get(part.partId);
          const design = partDesignMap.get(part.partId);
          const detail = partDetailMap.get(part.partId);
          const co2Measurement = partMeasurementCo2Map.get(part.partId);
          const externalCorrosionMeasurement = partMeasurementExternalCorrosionMap.get(part.partId);
          const externalSccMeasurement = partMeasurementExternalSccMap.get(part.partId);
          const sandErosionMeasurement = partMeasurementSandErosionMap.get(part.partId);
          const waterCorrosionMeasurement = partMeasurementWaterCorrosionMap.get(part.partId);
          const micMeasurement = partMeasurementMicMap.get(part.partId);
          const otherDegradationMeasurement = partMeasurementOtherDegradationMap.get(part.partId);

          return {
            // am_part fields
            'Part ID': part.partId || '',
            'Part Name': part.partName || '',
            'Part Description': part.partDescription || '',
            'Asset ID': part.assetId || '',
            'Asset Name': part.assetName || '',
            'Part Type ID': part.partTypeId || '',
            'Part Type Name': part.partTypeName || '',

            // am_part_general fields
            'General ID': general?.generalId || '',
            'Detailed Assessment': general?.detailedAssessment || '',
            'Reference': general?.reference || '',
            'Service Start Date': general?.serviceStartDate ? new Date(general.serviceStartDate).toLocaleDateString() : '',
            'MIC Diagnosed': general?.micDiagnosed || '',
            'MIC Cleaning': general?.micCleaning || '',
            'MIC Deallegs Controlled': general?.micDeallegsControlled || '',
            'Isolatable Section': general?.isolatableSection || '',
            'External Key': general?.externalKey || '',
            'Product Service': general?.productService || '',
            'Product Service Description': general?.productServiceDescription || '',
            'Flow Rate': general?.flowRate || '',
            'Min Operating Pressure': general?.minOperatingPressure || '',
            'Max Operating Pressure': general?.maxOperatingPressure || '',
            'Min Actual Pressure': general?.minActualPressure || '',
            'Max Actual Pressure': general?.maxActualPressure || '',
            'Min Operating Temperature': general?.minOperatingTemperature || '',
            'Max Operating Temperature': general?.maxOperatingTemperature || '',
            'Min Actual Temperature': general?.minActualTemperature || '',
            'Max Actual Temperature': general?.maxActualTemperature || '',
            'Water Present': general?.waterPresent || '',
            'Sand Present': general?.sandPresent || '',
            'General Notes': general?.notes || '',

            // am_part_design fields
            'Design ID': design?.designId || '',
            'Nominal Thickness': design?.nominalThickness || '',
            'Outside Diameter': design?.outsideDiameter || '',
            'Length': design?.length || '',
            'Material': design?.material || '',
            'Material Description': design?.materialDescription || '',
            'Design Life': design?.designLife || '',
            'Joint Efficiency': design?.jointEfficiency || '',
            'Min Design Pressure': design?.minDesignPressure || '',
            'Max Design Pressure': design?.maxDesignPressure || '',
            'Min Design Temperature': design?.minDesignTemperature || '',
            'Max Design Temperature': design?.maxDesignTemperature || '',
            'Insulated': design?.insulated || '',
            'Insulation Condition': design?.insulationCondition || '',
            'Insulation Date': design?.insulationDate ? new Date(design.insulationDate).toLocaleDateString() : '',
            'Water Retaining': design?.waterRetaining || '',
            'Internal Coating': design?.internalCoating || '',
            'Internal Coating Condition': design?.internalCoatingCondition || '',
            'Internal Coating Date': design?.internalCoatingDate ? new Date(design.internalCoatingDate).toLocaleDateString() : '',
            'External Coating': design?.externalCoating || '',
            'External Coating Condition': design?.externalCoatingCondition || '',
            'External Coating Date': design?.externalCoatingDate ? new Date(design.externalCoatingDate).toLocaleDateString() : '',
            'Coating Type': design?.coatingType || '',
            'Liner': design?.liner || '',
            'Liner Type': design?.linerType || '',
            'Liner Date': design?.linerDate ? new Date(design.linerDate).toLocaleDateString() : '',
            'Liner Condition': design?.linerCondition || '',
            'Liner Material': design?.linerMaterial || '',
            'Liner Thickness': design?.linerThickness || '',

            // am_part_detail fields
            'Detail ID': detail?.detailId || '',
            'POF Method': detail?.pofMethod || '',
            'Qualitative POF': detail?.qualitativePof || '',
            'Initial Damage Date': detail?.initialDamageDate ? new Date(detail.initialDamageDate).toLocaleDateString() : '',
            'Initial Damage Mean': detail?.initialDamageMean || '',
            'Initial Damage SD': detail?.initialDamageSd || '',
            'Initial Damage COV': detail?.initialDamageCov || '',
            'External Exposure': detail?.externalExposure || '',
            'Minimum Thickness Option': detail?.minimumThicknessOption || '',
            'Minimum Thickness Expert': detail?.minimumThicknessExpert || '',
            'COF Method': detail?.cofMethod || '',
            'COF Category Economic': detail?.cofCategoryEconomic || '',
            'COF Category Safety': detail?.cofCategorySafety || '',
            'COF Category Environmental': detail?.cofCategoryEnvironmental || '',
            'Use Expert COF Economic': detail?.useExpertCofEconomic || '',
            'Expert COF Economic': detail?.expertCofEconomic || '',
            'Use Expert COF Safety': detail?.useExpertCofSafety || '',
            'Expert COF Safety': detail?.expertCofSafety || '',
            'Use Expert COF Environmental': detail?.useExpertCofEnvironmental || '',
            'Expert COF Environmental': detail?.expertCofEnvironmental || '',
            'Other COF': detail?.otherCof || '',
            'Production Affected': detail?.productionAffected || '',
            'Repair Category': detail?.repairCategory || '',
            'Prod Loss Profile': detail?.prodLossProfile || '',

            // am_part_measurement_co2_corrosion fields
            'CO2 Measurement ID': co2Measurement?.measurementId || '',
            'CO2 Measurement Date': co2Measurement?.measurementDate ? new Date(co2Measurement.measurementDate).toLocaleDateString() : '',
            'CO2 Corrosion Allocated': co2Measurement?.co2CorrosionAllocated || '',
            'CO2 Corrosion Active': co2Measurement?.co2CorrosionActive || '',
            'Use Expert POF CO2': co2Measurement?.useExpertPofCo2Corrosion || '',
            'Expert POF CO2': co2Measurement?.expertPofCo2Corrosion || '',
            'CO2 Initial Damage Date': co2Measurement?.initialDamageDateCo2Corrosion ? new Date(co2Measurement.initialDamageDateCo2Corrosion).toLocaleDateString() : '',
            'CO2 Initial Damage Mean': co2Measurement?.initialDamageMeanCo2Corrosion || '',
            'CO2 Initial Damage SD': co2Measurement?.initialDamageSdCo2Corrosion || '',
            'CO2 Initial Damage COV': co2Measurement?.initialDamageCovCo2Corrosion || '',
            'Use Expert Rate CO2': co2Measurement?.useExpertRateCo2Corrosion || '',
            'Expert Mean CO2': co2Measurement?.expertMeanCo2Corrosion || '',
            'Expert SD CO2': co2Measurement?.expertSdCo2Corrosion || '',
            'Expert COV CO2': co2Measurement?.expertCovCo2Corrosion || '',
            'CO2 H2S Pressure': co2Measurement?.co2H2sPressure || '',
            'CO2 Content Volume': co2Measurement?.co2ContentVolume || '',
            'CO2 Fugacity': co2Measurement?.co2Fugacity || '',
            'CO2 Scaling': co2Measurement?.co2Scaling || '',
            'pH': co2Measurement?.ph || '',
            'CO2 Condensation Rate': co2Measurement?.co2CondensationRate || '',
            'Glycol Weight Fraction': co2Measurement?.glycolWeightFraction || '',
            'CO2 H2S Factor': co2Measurement?.co2H2sFactor || '',
            'CO2 Inhibitor Efficiency': co2Measurement?.co2InhibitorEfficiency || '',
            'Water Wetting': co2Measurement?.waterWetting || '',
            'Corrosion Type': co2Measurement?.corrosionType || '',
            'Expert Local Rate Factor': co2Measurement?.expertLocalRateFactor || '',
            'Expert Uniform Rate Factor': co2Measurement?.expertUniformRateFactor || '',
            'Suppress Insp Date CO2': co2Measurement?.suppressInspDateCo2Corrosion || '',
            'Use Expert Insp Date CO2': co2Measurement?.useExpertInspDateCo2Corrosion || '',
            'Expert Insp Date CO2': co2Measurement?.expertInspDateCo2Corrosion ? new Date(co2Measurement.expertInspDateCo2Corrosion).toLocaleDateString() : '',
            'Use Expert Insp Task CO2': co2Measurement?.useExpertInspTaskCo2Corrosion || '',
            'Expert Insp Task CO2': co2Measurement?.expertInspTaskCo2Corrosion || '',
            'CO2 Notes': co2Measurement?.notes || '',

            // am_part_measurement_external_corrosion fields
            'Ext Corr Measurement ID': externalCorrosionMeasurement?.measurementId || '',
            'Ext Corr Measurement Date': externalCorrosionMeasurement?.measurementDate ? new Date(externalCorrosionMeasurement.measurementDate).toLocaleDateString() : '',
            'External Corrosion Allocated': externalCorrosionMeasurement?.externalCorrosionAllocated || '',
            'External Corrosion Active': externalCorrosionMeasurement?.externalCorrosionActive || '',
            'Use Expert POF Ext Corr': externalCorrosionMeasurement?.useExpertPofExternalCorrosion || '',
            'Expert POF Ext Corr': externalCorrosionMeasurement?.expertPofExternalCorrosion || '',
            'Ext Corr Initial Damage Date': externalCorrosionMeasurement?.initialDamageDateExternalCorrosion ? new Date(externalCorrosionMeasurement.initialDamageDateExternalCorrosion).toLocaleDateString() : '',
            'Ext Corr Initial Damage Mean': externalCorrosionMeasurement?.initialDamageMeanExternalCorrosion || '',
            'Ext Corr Initial Damage SD': externalCorrosionMeasurement?.initialDamageSdExternalCorrosion || '',
            'Ext Corr Initial Damage COV': externalCorrosionMeasurement?.initialDamageCovExternalCorrosion || '',
            'Use Expert Rate Ext Corr': externalCorrosionMeasurement?.useExpertRateExternalCorrosion || '',
            'Expert Mean Ext Corr': externalCorrosionMeasurement?.expertMeanExternalCorrosion || '',
            'Expert SD Ext Corr': externalCorrosionMeasurement?.expertSdExternalCorrosion || '',
            'Expert COV Ext Corr': externalCorrosionMeasurement?.expertCovExternalCorrosion || '',
            'Suppress Insp Date Ext Corr': externalCorrosionMeasurement?.suppressInspDateExternalCorrosion || '',
            'Use Expert Insp Date Ext Corr': externalCorrosionMeasurement?.useExpertInspDateExternalCorrosion || '',
            'Expert Insp Date Ext Corr': externalCorrosionMeasurement?.expertInspDateExternalCorrosion ? new Date(externalCorrosionMeasurement.expertInspDateExternalCorrosion).toLocaleDateString() : '',
            'Use Expert Insp Task Ext Corr': externalCorrosionMeasurement?.useExpertInspTaskExternalCorrosion || '',
            'Expert Insp Task Ext Corr': externalCorrosionMeasurement?.expertInspTaskExternalCorrosion || '',
            'Ext Corr Notes': externalCorrosionMeasurement?.notes || '',

            // am_part_measurement_external_scc fields
            'Ext SCC Measurement ID': externalSccMeasurement?.measurementId || '',
            'Ext SCC Measurement Date': externalSccMeasurement?.measurementDate ? new Date(externalSccMeasurement.measurementDate).toLocaleDateString() : '',
            'External SCC Allocated': externalSccMeasurement?.externalSccAllocated || '',
            'External SCC Active': externalSccMeasurement?.externalSccActive || '',
            'Use Expert POF Ext SCC': externalSccMeasurement?.useExpertPofExternalScc || '',
            'Expert POF Ext SCC': externalSccMeasurement?.expertPofExternalScc || '',
            'Suppress Insp Date Ext SCC': externalSccMeasurement?.suppressInspDateExternalScc || '',
            'Use Expert Insp Date Ext SCC': externalSccMeasurement?.useExpertInspDateExternalScc || '',
            'Expert Insp Date Ext SCC': externalSccMeasurement?.expertInspDateExternalScc ? new Date(externalSccMeasurement.expertInspDateExternalScc).toLocaleDateString() : '',
            'Ext SCC Notes': externalSccMeasurement?.notes || '',

            // am_part_measurement_sand_erosion fields
            'Sand Erosion Measurement ID': sandErosionMeasurement?.measurementId || '',
            'Sand Erosion Measurement Date': sandErosionMeasurement?.measurementDate ? new Date(sandErosionMeasurement.measurementDate).toLocaleDateString() : '',
            'Sand Erosion Allocated': sandErosionMeasurement?.sandErosionAllocated || '',
            'Sand Erosion Active': sandErosionMeasurement?.sandErosionActive || '',
            'Use Expert POF Sand Erosion': sandErosionMeasurement?.useExpertPofSandErosion || '',
            'Expert POF Sand Erosion': sandErosionMeasurement?.expertPofSandErosion || '',
            'Sand Erosion Initial Damage Date': sandErosionMeasurement?.initialDamageDateSandErosion ? new Date(sandErosionMeasurement.initialDamageDateSandErosion).toLocaleDateString() : '',
            'Sand Erosion Initial Damage Mean': sandErosionMeasurement?.initialDamageMeanSandErosion || '',
            'Sand Erosion Initial Damage SD': sandErosionMeasurement?.initialDamageSdSandErosion || '',
            'Sand Erosion Initial Damage COV': sandErosionMeasurement?.initialDamageCovSandErosion || '',
            'Use Expert Rate Sand Erosion': sandErosionMeasurement?.useExpertRateSandErosion || '',
            'Expert Mean Sand Erosion': sandErosionMeasurement?.expertMeanSandErosion || '',
            'Expert SD Sand Erosion': sandErosionMeasurement?.expertSdSandErosion || '',
            'Expert COV Sand Erosion': sandErosionMeasurement?.expertCovSandErosion || '',
            'Total Mass Flow': sandErosionMeasurement?.totalMassFlow || '',
            'Sand Mass Flow': sandErosionMeasurement?.sandMassFlow || '',
            'Gas Fraction Volume': sandErosionMeasurement?.gasFractionVolume || '',
            'Suppress Insp Date Sand Erosion': sandErosionMeasurement?.suppressInspDateSandErosion || '',
            'Use Expert Insp Date Sand Erosion': sandErosionMeasurement?.useExpertInspDateSandErosion || '',
            'Expert Insp Date Sand Erosion': sandErosionMeasurement?.expertInspDateSandErosion ? new Date(sandErosionMeasurement.expertInspDateSandErosion).toLocaleDateString() : '',
            'Use Expert Insp Task Sand Erosion': sandErosionMeasurement?.useExpertInspTaskSandErosion || '',
            'Expert Insp Task Sand Erosion': sandErosionMeasurement?.expertInspTaskSandErosion || '',
            'Sand Erosion Notes': sandErosionMeasurement?.notes || '',

            // am_part_measurement_water_corrosion fields
            'Water Corr Measurement ID': waterCorrosionMeasurement?.measurementId || '',
            'Water Corr Measurement Date': waterCorrosionMeasurement?.measurementDate ? new Date(waterCorrosionMeasurement.measurementDate).toLocaleDateString() : '',
            'Water Corrosion Allocated': waterCorrosionMeasurement?.waterCorrosionAllocated || '',
            'Water Corrosion Active': waterCorrosionMeasurement?.waterCorrosionActive || '',
            'Use Expert POF Water Corr': waterCorrosionMeasurement?.useExpertPofWaterCorrosion || '',
            'Expert POF Water Corr': waterCorrosionMeasurement?.expertPofWaterCorrosion || '',
            'Water Corr Initial Damage Date': waterCorrosionMeasurement?.initialDamageDateWaterCorrosion ? new Date(waterCorrosionMeasurement.initialDamageDateWaterCorrosion).toLocaleDateString() : '',
            'Water Corr Initial Damage Mean': waterCorrosionMeasurement?.initialDamageMeanWaterCorrosion || '',
            'Water Corr Initial Damage SD': waterCorrosionMeasurement?.initialDamageSdWaterCorrosion || '',
            'Water Corr Initial Damage COV': waterCorrosionMeasurement?.initialDamageCovWaterCorrosion || '',
            'Use Expert Rate Water Corr': waterCorrosionMeasurement?.useExpertRateWaterCorrosion || '',
            'Expert Mean Water Corr': waterCorrosionMeasurement?.expertMeanWaterCorrosion || '',
            'Expert SD Water Corr': waterCorrosionMeasurement?.expertSdWaterCorrosion || '',
            'Expert COV Water Corr': waterCorrosionMeasurement?.expertCovWaterCorrosion || '',
            'Cl Concentration Weight': waterCorrosionMeasurement?.clConcentrationWeight || '',
            'Suppress Insp Date Water Corr': waterCorrosionMeasurement?.suppressInspDateWaterCorrosion || '',
            'Use Expert Insp Date Water Corr': waterCorrosionMeasurement?.useExpertInspDateWaterCorrosion || '',
            'Expert Insp Date Water Corr': waterCorrosionMeasurement?.expertInspDateWaterCorrosion ? new Date(waterCorrosionMeasurement.expertInspDateWaterCorrosion).toLocaleDateString() : '',
            'Use Expert Insp Task Water Corr': waterCorrosionMeasurement?.useExpertInspTaskWaterCorrosion || '',
            'Expert Insp Task Water Corr': waterCorrosionMeasurement?.expertInspTaskWaterCorrosion || '',
            'Water Corr Notes': waterCorrosionMeasurement?.notes || '',

            // am_part_measurement_mic fields
            'MIC Measurement ID': micMeasurement?.measurementId || '',
            'MIC Measurement Date': micMeasurement?.measurementDate ? new Date(micMeasurement.measurementDate).toLocaleDateString() : '',
            'MIC Allocated': micMeasurement?.micAllocated || '',
            'MIC Active': micMeasurement?.micActive || '',
            'Use Expert POF MIC': micMeasurement?.useExpertPofMic || '',
            'Expert POF MIC': micMeasurement?.expertPofMic || '',
            'Suppress Insp Date MIC': micMeasurement?.suppressInspDateMic || '',
            'Use Expert Insp Date MIC': micMeasurement?.useExpertInspDateMic || '',
            'Expert Insp Date MIC': micMeasurement?.expertInspDateMic ? new Date(micMeasurement.expertInspDateMic).toLocaleDateString() : '',
            'MIC Notes': micMeasurement?.notes || '',

            // am_part_measurement_other_degradation fields
            'Other Deg Measurement ID': otherDegradationMeasurement?.measurementId || '',
            'Other Deg Measurement Date': otherDegradationMeasurement?.measurementDate ? new Date(otherDegradationMeasurement.measurementDate).toLocaleDateString() : '',
            'Other Degradation Active': otherDegradationMeasurement?.otherDegradationActive || '',
            'Other Degradation Type': otherDegradationMeasurement?.otherDegradationType || '',
            'Expert POF Other': otherDegradationMeasurement?.expertPof || '',
            'Expert Mean Other': otherDegradationMeasurement?.expertMean || '',
            'Expert SD Other': otherDegradationMeasurement?.expertSd || '',
            'Expert COV Other': otherDegradationMeasurement?.expertCov || '',
            'Suppress Insp Date Other': otherDegradationMeasurement?.suppressInspDateOther || '',
            'Use Expert Insp Date Other': otherDegradationMeasurement?.useExpertInspDateOther || '',
            'Expert Insp Date Other': otherDegradationMeasurement?.expertInspDateOther ? new Date(otherDegradationMeasurement.expertInspDateOther).toLocaleDateString() : '',
            'Use Expert Insp Task Other': otherDegradationMeasurement?.useExpertInspTaskOther || '',
            'Expert Insp Task Other': otherDegradationMeasurement?.expertInspTaskOther || '',
            'Other Initial Damage Date': otherDegradationMeasurement?.initialDamageDate ? new Date(otherDegradationMeasurement.initialDamageDate).toLocaleDateString() : '',
            'Other Initial Damage Mean': otherDegradationMeasurement?.initialDamageMean || '',
            'Other Initial Damage SD': otherDegradationMeasurement?.initialDamageSd || '',
            'Other Initial Damage COV': otherDegradationMeasurement?.initialDamageCov || ''
          };
        });

        const worksheet = XLSX.utils.json_to_sheet(comprehensiveData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part');
      } else {
        console.log('No parts data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{}]; // Large empty template would be very long, keeping simple

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part');
      }
    } catch (error) {
      console.error('Error adding comprehensive Part sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{}];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part');
    }
  }

  async addPartsBasicSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Parts-basic sheet...');
      
      // Fetch parts data from CRUD API
      const partsResponse = await lastValueFrom(this.partService.getAllParts());
      console.log('Parts data received:', partsResponse);

      if (partsResponse && partsResponse.length > 0) {
        // Map the parts data to Excel format
        const partsData = partsResponse.map(part => ({
          'Part ID': part.partId || '',
          'Part Name': part.partName || '',
          'Part Description': part.partDescription || '',
          'Asset ID': part.assetId || '',
          'Asset Name': part.assetName || '',
          'Part Type ID': part.partTypeId || '',
          'Part Type Name': part.partTypeName || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partsData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Parts-basic');
      } else {
        console.log('No parts data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Part ID': '',
          'Part Name': '',
          'Part Description': '',
          'Asset ID': '',
          'Asset Name': '',
          'Part Type ID': '',
          'Part Type Name': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Parts-basic');
      }
    } catch (error) {
      console.error('Error adding Parts-basic sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Part ID': '',
        'Part Name': '',
        'Part Description': '',
        'Asset ID': '',
        'Asset Name': '',
        'Part Type ID': '',
        'Part Type Name': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Parts-basic');
    }
  }

  async addPartGeneralSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-general sheet...');
      
      // Fetch part general data from CRUD API
      const partGeneralResponse = await lastValueFrom(this.partGeneralService.getAll());
      console.log('Part general data received:', partGeneralResponse);

      if (partGeneralResponse && partGeneralResponse.length > 0) {
        // Map the part general data to Excel format
        const partGeneralData = partGeneralResponse.map(general => ({
          'General ID': general.generalId || '',
          'Part ID': general.partId || '',
          'Detailed Assessment': general.detailedAssessment || '',
          'Reference': general.reference || '',
          'Service Start Date': general.serviceStartDate ? new Date(general.serviceStartDate).toLocaleDateString() : '',
          'MIC Diagnosed': general.micDiagnosed || '',
          'MIC Cleaning': general.micCleaning || '',
          'MIC Deallegs Controlled': general.micDeallegsControlled || '',
          'Isolatable Section': general.isolatableSection || '',
          'External Key': general.externalKey || '',
          'Product Service': general.productService || '',
          'Product Service Description': general.productServiceDescription || '',
          'Flow Rate': general.flowRate || '',
          'Min Operating Pressure': general.minOperatingPressure || '',
          'Max Operating Pressure': general.maxOperatingPressure || '',
          'Min Actual Pressure': general.minActualPressure || '',
          'Max Actual Pressure': general.maxActualPressure || '',
          'Min Operating Temperature': general.minOperatingTemperature || '',
          'Max Operating Temperature': general.maxOperatingTemperature || '',
          'Min Actual Temperature': general.minActualTemperature || '',
          'Max Actual Temperature': general.maxActualTemperature || '',
          'Water Present': general.waterPresent || '',
          'Sand Present': general.sandPresent || '',
          'Notes': general.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partGeneralData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-general');
      } else {
        console.log('No part general data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'General ID': '',
          'Part ID': '',
          'Detailed Assessment': '',
          'Reference': '',
          'Service Start Date': '',
          'MIC Diagnosed': '',
          'MIC Cleaning': '',
          'MIC Deallegs Controlled': '',
          'Isolatable Section': '',
          'External Key': '',
          'Product Service': '',
          'Product Service Description': '',
          'Flow Rate': '',
          'Min Operating Pressure': '',
          'Max Operating Pressure': '',
          'Min Actual Pressure': '',
          'Max Actual Pressure': '',
          'Min Operating Temperature': '',
          'Max Operating Temperature': '',
          'Min Actual Temperature': '',
          'Max Actual Temperature': '',
          'Water Present': '',
          'Sand Present': '',
          'Notes': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-general');
      }
    } catch (error) {
      console.error('Error adding Part-general sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'General ID': '',
        'Part ID': '',
        'Detailed Assessment': '',
        'Reference': '',
        'Service Start Date': '',
        'MIC Diagnosed': '',
        'MIC Cleaning': '',
        'MIC Deallegs Controlled': '',
        'Isolatable Section': '',
        'External Key': '',
        'Product Service': '',
        'Product Service Description': '',
        'Flow Rate': '',
        'Min Operating Pressure': '',
        'Max Operating Pressure': '',
        'Min Actual Pressure': '',
        'Max Actual Pressure': '',
        'Min Operating Temperature': '',
        'Max Operating Temperature': '',
        'Min Actual Temperature': '',
        'Max Actual Temperature': '',
        'Water Present': '',
        'Sand Present': '',
        'Notes': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-general');
    }
  }

  async addPartDesignSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-design sheet...');
      
      // Fetch part design data from CRUD API
      const partDesignResponse = await lastValueFrom(this.partDesignService.getAll());
      console.log('Part design data received:', partDesignResponse);

      if (partDesignResponse && partDesignResponse.length > 0) {
        // Map the part design data to Excel format
        const partDesignData = partDesignResponse.map(design => ({
          'Design ID': design.designId || '',
          'Part ID': design.partId || '',
          'Nominal Thickness': design.nominalThickness || '',
          'Outside Diameter': design.outsideDiameter || '',
          'Length': design.length || '',
          'Material': design.material || '',
          'Material Description': design.materialDescription || '',
          'Design Life': design.designLife || '',
          'Joint Efficiency': design.jointEfficiency || '',
          'Min Design Pressure': design.minDesignPressure || '',
          'Max Design Pressure': design.maxDesignPressure || '',
          'Min Design Temperature': design.minDesignTemperature || '',
          'Max Design Temperature': design.maxDesignTemperature || '',
          'Insulated': design.insulated || '',
          'Insulation Condition': design.insulationCondition || '',
          'Insulation Date': design.insulationDate ? new Date(design.insulationDate).toLocaleDateString() : '',
          'Water Retaining': design.waterRetaining || '',
          'Internal Coating': design.internalCoating || '',
          'Internal Coating Condition': design.internalCoatingCondition || '',
          'Internal Coating Date': design.internalCoatingDate ? new Date(design.internalCoatingDate).toLocaleDateString() : '',
          'External Coating': design.externalCoating || '',
          'External Coating Condition': design.externalCoatingCondition || '',
          'External Coating Date': design.externalCoatingDate ? new Date(design.externalCoatingDate).toLocaleDateString() : '',
          'Coating Type': design.coatingType || '',
          'Liner': design.liner || '',
          'Liner Type': design.linerType || '',
          'Liner Date': design.linerDate ? new Date(design.linerDate).toLocaleDateString() : '',
          'Liner Condition': design.linerCondition || '',
          'Liner Material': design.linerMaterial || '',
          'Liner Thickness': design.linerThickness || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partDesignData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-design');
      } else {
        console.log('No part design data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Design ID': '',
          'Part ID': '',
          'Nominal Thickness': '',
          'Outside Diameter': '',
          'Length': '',
          'Material': '',
          'Material Description': '',
          'Design Life': '',
          'Joint Efficiency': '',
          'Min Design Pressure': '',
          'Max Design Pressure': '',
          'Min Design Temperature': '',
          'Max Design Temperature': '',
          'Insulated': '',
          'Insulation Condition': '',
          'Insulation Date': '',
          'Water Retaining': '',
          'Internal Coating': '',
          'Internal Coating Condition': '',
          'Internal Coating Date': '',
          'External Coating': '',
          'External Coating Condition': '',
          'External Coating Date': '',
          'Coating Type': '',
          'Liner': '',
          'Liner Type': '',
          'Liner Date': '',
          'Liner Condition': '',
          'Liner Material': '',
          'Liner Thickness': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-design');
      }
    } catch (error) {
      console.error('Error adding Part-design sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Design ID': '',
        'Part ID': '',
        'Nominal Thickness': '',
        'Outside Diameter': '',
        'Length': '',
        'Material': '',
        'Material Description': '',
        'Design Life': '',
        'Joint Efficiency': '',
        'Min Design Pressure': '',
        'Max Design Pressure': '',
        'Min Design Temperature': '',
        'Max Design Temperature': '',
        'Insulated': '',
        'Insulation Condition': '',
        'Insulation Date': '',
        'Water Retaining': '',
        'Internal Coating': '',
        'Internal Coating Condition': '',
        'Internal Coating Date': '',
        'External Coating': '',
        'External Coating Condition': '',
        'External Coating Date': '',
        'Coating Type': '',
        'Liner': '',
        'Liner Type': '',
        'Liner Date': '',
        'Liner Condition': '',
        'Liner Material': '',
        'Liner Thickness': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-design');
    }
  }

  async addPartDetailSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-detail sheet...');
      
      // Fetch part detail data from CRUD API
      const partDetailResponse = await lastValueFrom(this.partDetailService.getAll());
      console.log('Part detail data received:', partDetailResponse);

      if (partDetailResponse && partDetailResponse.length > 0) {
        // Map the part detail data to Excel format
        const partDetailData = partDetailResponse.map(detail => ({
          'Detail ID': detail.detailId || '',
          'Part ID': detail.partId || '',
          'POF Method': detail.pofMethod || '',
          'Qualitative POF': detail.qualitativePof || '',
          'Initial Damage Date': detail.initialDamageDate ? new Date(detail.initialDamageDate).toLocaleDateString() : '',
          'Initial Damage Mean': detail.initialDamageMean || '',
          'Initial Damage SD': detail.initialDamageSd || '',
          'Initial Damage COV': detail.initialDamageCov || '',
          'External Exposure': detail.externalExposure || '',
          'Minimum Thickness Option': detail.minimumThicknessOption || '',
          'Minimum Thickness Expert': detail.minimumThicknessExpert || '',
          'COF Method': detail.cofMethod || '',
          'COF Category Economic': detail.cofCategoryEconomic || '',
          'COF Category Safety': detail.cofCategorySafety || '',
          'COF Category Environmental': detail.cofCategoryEnvironmental || '',
          'Use Expert COF Economic': detail.useExpertCofEconomic || '',
          'Expert COF Economic': detail.expertCofEconomic || '',
          'Use Expert COF Safety': detail.useExpertCofSafety || '',
          'Expert COF Safety': detail.expertCofSafety || '',
          'Use Expert COF Environmental': detail.useExpertCofEnvironmental || '',
          'Expert COF Environmental': detail.expertCofEnvironmental || '',
          'Other COF': detail.otherCof || '',
          'Production Affected': detail.productionAffected || '',
          'Repair Category': detail.repairCategory || '',
          'Prod Loss Profile': detail.prodLossProfile || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partDetailData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-detail');
      } else {
        console.log('No part detail data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Detail ID': '',
          'Part ID': '',
          'POF Method': '',
          'Qualitative POF': '',
          'Initial Damage Date': '',
          'Initial Damage Mean': '',
          'Initial Damage SD': '',
          'Initial Damage COV': '',
          'External Exposure': '',
          'Minimum Thickness Option': '',
          'Minimum Thickness Expert': '',
          'COF Method': '',
          'COF Category Economic': '',
          'COF Category Safety': '',
          'COF Category Environmental': '',
          'Use Expert COF Economic': '',
          'Expert COF Economic': '',
          'Use Expert COF Safety': '',
          'Expert COF Safety': '',
          'Use Expert COF Environmental': '',
          'Expert COF Environmental': '',
          'Other COF': '',
          'Production Affected': '',
          'Repair Category': '',
          'Prod Loss Profile': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-detail');
      }
    } catch (error) {
      console.error('Error adding Part-detail sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Detail ID': '',
        'Part ID': '',
        'POF Method': '',
        'Qualitative POF': '',
        'Initial Damage Date': '',
        'Initial Damage Mean': '',
        'Initial Damage SD': '',
        'Initial Damage COV': '',
        'External Exposure': '',
        'Minimum Thickness Option': '',
        'Minimum Thickness Expert': '',
        'COF Method': '',
        'COF Category Economic': '',
        'COF Category Safety': '',
        'COF Category Environmental': '',
        'Use Expert COF Economic': '',
        'Expert COF Economic': '',
        'Use Expert COF Safety': '',
        'Expert COF Safety': '',
        'Use Expert COF Environmental': '',
        'Expert COF Environmental': '',
        'Other COF': '',
        'Production Affected': '',
        'Repair Category': '',
        'Prod Loss Profile': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-detail');
    }
  }

  async addPartMeasurementCo2CorrosionSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-msmt-co2-corr sheet...');
      
      // Fetch part measurement co2 corrosion data from CRUD API
      const partMeasurementResponse = await lastValueFrom(this.partMeasurementCo2CorrosionService.getAll());
      console.log('Part measurement co2 corrosion data received:', partMeasurementResponse);

      if (partMeasurementResponse && partMeasurementResponse.length > 0) {
        // Map the part measurement co2 corrosion data to Excel format
        const partMeasurementData = partMeasurementResponse.map(measurement => ({
          'Measurement ID': measurement.measurementId || '',
          'Part ID': measurement.partId || '',
          'Measurement Date': measurement.measurementDate ? new Date(measurement.measurementDate).toLocaleDateString() : '',
          'CO2 Corrosion Allocated': measurement.co2CorrosionAllocated || '',
          'CO2 Corrosion Active': measurement.co2CorrosionActive || '',
          'Use Expert POF CO2 Corrosion': measurement.useExpertPofCo2Corrosion || '',
          'Expert POF CO2 Corrosion': measurement.expertPofCo2Corrosion || '',
          'Initial Damage Date CO2 Corrosion': measurement.initialDamageDateCo2Corrosion ? new Date(measurement.initialDamageDateCo2Corrosion).toLocaleDateString() : '',
          'Initial Damage Mean CO2 Corrosion': measurement.initialDamageMeanCo2Corrosion || '',
          'Initial Damage SD CO2 Corrosion': measurement.initialDamageSdCo2Corrosion || '',
          'Initial Damage COV CO2 Corrosion': measurement.initialDamageCovCo2Corrosion || '',
          'Use Expert Rate CO2 Corrosion': measurement.useExpertRateCo2Corrosion || '',
          'Expert Mean CO2 Corrosion': measurement.expertMeanCo2Corrosion || '',
          'Expert SD CO2 Corrosion': measurement.expertSdCo2Corrosion || '',
          'Expert COV CO2 Corrosion': measurement.expertCovCo2Corrosion || '',
          'CO2 H2S Pressure': measurement.co2H2sPressure || '',
          'CO2 Content Volume': measurement.co2ContentVolume || '',
          'CO2 Fugacity': measurement.co2Fugacity || '',
          'CO2 Scaling': measurement.co2Scaling || '',
          'pH': measurement.ph || '',
          'CO2 Condensation Rate': measurement.co2CondensationRate || '',
          'Glycol Weight Fraction': measurement.glycolWeightFraction || '',
          'CO2 H2S Factor': measurement.co2H2sFactor || '',
          'CO2 Inhibitor Efficiency': measurement.co2InhibitorEfficiency || '',
          'Water Wetting': measurement.waterWetting || '',
          'Corrosion Type': measurement.corrosionType || '',
          'Expert Local Rate Factor': measurement.expertLocalRateFactor || '',
          'Expert Uniform Rate Factor': measurement.expertUniformRateFactor || '',
          'Suppress Insp Date CO2 Corrosion': measurement.suppressInspDateCo2Corrosion || '',
          'Use Expert Insp Date CO2 Corrosion': measurement.useExpertInspDateCo2Corrosion || '',
          'Expert Insp Date CO2 Corrosion': measurement.expertInspDateCo2Corrosion ? new Date(measurement.expertInspDateCo2Corrosion).toLocaleDateString() : '',
          'Use Expert Insp Task CO2 Corrosion': measurement.useExpertInspTaskCo2Corrosion || '',
          'Expert Insp Task CO2 Corrosion': measurement.expertInspTaskCo2Corrosion || '',
          'Notes': measurement.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partMeasurementData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-co2-corr');
      } else {
        console.log('No part measurement co2 corrosion data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Measurement ID': '',
          'Part ID': '',
          'Measurement Date': '',
          'CO2 Corrosion Allocated': '',
          'CO2 Corrosion Active': '',
          'Use Expert POF CO2 Corrosion': '',
          'Expert POF CO2 Corrosion': '',
          'Initial Damage Date CO2 Corrosion': '',
          'Initial Damage Mean CO2 Corrosion': '',
          'Initial Damage SD CO2 Corrosion': '',
          'Initial Damage COV CO2 Corrosion': '',
          'Use Expert Rate CO2 Corrosion': '',
          'Expert Mean CO2 Corrosion': '',
          'Expert SD CO2 Corrosion': '',
          'Expert COV CO2 Corrosion': '',
          'CO2 H2S Pressure': '',
          'CO2 Content Volume': '',
          'CO2 Fugacity': '',
          'CO2 Scaling': '',
          'pH': '',
          'CO2 Condensation Rate': '',
          'Glycol Weight Fraction': '',
          'CO2 H2S Factor': '',
          'CO2 Inhibitor Efficiency': '',
          'Water Wetting': '',
          'Corrosion Type': '',
          'Expert Local Rate Factor': '',
          'Expert Uniform Rate Factor': '',
          'Suppress Insp Date CO2 Corrosion': '',
          'Use Expert Insp Date CO2 Corrosion': '',
          'Expert Insp Date CO2 Corrosion': '',
          'Use Expert Insp Task CO2 Corrosion': '',
          'Expert Insp Task CO2 Corrosion': '',
          'Notes': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-co2-corr');
      }
    } catch (error) {
      console.error('Error adding Part-msmt-co2-corr sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Measurement ID': '',
        'Part ID': '',
        'Measurement Date': '',
        'CO2 Corrosion Allocated': '',
        'CO2 Corrosion Active': '',
        'Use Expert POF CO2 Corrosion': '',
        'Expert POF CO2 Corrosion': '',
        'Initial Damage Date CO2 Corrosion': '',
        'Initial Damage Mean CO2 Corrosion': '',
        'Initial Damage SD CO2 Corrosion': '',
        'Initial Damage COV CO2 Corrosion': '',
        'Use Expert Rate CO2 Corrosion': '',
        'Expert Mean CO2 Corrosion': '',
        'Expert SD CO2 Corrosion': '',
        'Expert COV CO2 Corrosion': '',
        'CO2 H2S Pressure': '',
        'CO2 Content Volume': '',
        'CO2 Fugacity': '',
        'CO2 Scaling': '',
        'pH': '',
        'CO2 Condensation Rate': '',
        'Glycol Weight Fraction': '',
        'CO2 H2S Factor': '',
        'CO2 Inhibitor Efficiency': '',
        'Water Wetting': '',
        'Corrosion Type': '',
        'Expert Local Rate Factor': '',
        'Expert Uniform Rate Factor': '',
        'Suppress Insp Date CO2 Corrosion': '',
        'Use Expert Insp Date CO2 Corrosion': '',
        'Expert Insp Date CO2 Corrosion': '',
        'Use Expert Insp Task CO2 Corrosion': '',
        'Expert Insp Task CO2 Corrosion': '',
        'Notes': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-co2-corr');
    }
  }

  async addPartMeasurementExternalCorrosionSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-msmt-external-corr sheet...');
      
      // Fetch part measurement external corrosion data from CRUD API
      const partMeasurementResponse = await lastValueFrom(this.partMeasurementExternalCorrosionService.getAll());
      console.log('Part measurement external corrosion data received:', partMeasurementResponse);

      if (partMeasurementResponse && partMeasurementResponse.length > 0) {
        // Map the part measurement external corrosion data to Excel format
        const partMeasurementData = partMeasurementResponse.map(measurement => ({
          'Measurement ID': measurement.measurementId || '',
          'Part ID': measurement.partId || '',
          'Measurement Date': measurement.measurementDate ? new Date(measurement.measurementDate).toLocaleDateString() : '',
          'External Corrosion Allocated': measurement.externalCorrosionAllocated || '',
          'External Corrosion Active': measurement.externalCorrosionActive || '',
          'Use Expert POF External Corrosion': measurement.useExpertPofExternalCorrosion || '',
          'Expert POF External Corrosion': measurement.expertPofExternalCorrosion || '',
          'Initial Damage Date External Corrosion': measurement.initialDamageDateExternalCorrosion ? new Date(measurement.initialDamageDateExternalCorrosion).toLocaleDateString() : '',
          'Initial Damage Mean External Corrosion': measurement.initialDamageMeanExternalCorrosion || '',
          'Initial Damage SD External Corrosion': measurement.initialDamageSdExternalCorrosion || '',
          'Initial Damage COV External Corrosion': measurement.initialDamageCovExternalCorrosion || '',
          'Use Expert Rate External Corrosion': measurement.useExpertRateExternalCorrosion || '',
          'Expert Mean External Corrosion': measurement.expertMeanExternalCorrosion || '',
          'Expert SD External Corrosion': measurement.expertSdExternalCorrosion || '',
          'Expert COV External Corrosion': measurement.expertCovExternalCorrosion || '',
          'Suppress Insp Date External Corrosion': measurement.suppressInspDateExternalCorrosion || '',
          'Use Expert Insp Date External Corrosion': measurement.useExpertInspDateExternalCorrosion || '',
          'Expert Insp Date External Corrosion': measurement.expertInspDateExternalCorrosion ? new Date(measurement.expertInspDateExternalCorrosion).toLocaleDateString() : '',
          'Use Expert Insp Task External Corrosion': measurement.useExpertInspTaskExternalCorrosion || '',
          'Expert Insp Task External Corrosion': measurement.expertInspTaskExternalCorrosion || '',
          'Notes': measurement.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partMeasurementData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-external-corr');
      } else {
        console.log('No part measurement external corrosion data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Measurement ID': '',
          'Part ID': '',
          'Measurement Date': '',
          'External Corrosion Allocated': '',
          'External Corrosion Active': '',
          'Use Expert POF External Corrosion': '',
          'Expert POF External Corrosion': '',
          'Initial Damage Date External Corrosion': '',
          'Initial Damage Mean External Corrosion': '',
          'Initial Damage SD External Corrosion': '',
          'Initial Damage COV External Corrosion': '',
          'Use Expert Rate External Corrosion': '',
          'Expert Mean External Corrosion': '',
          'Expert SD External Corrosion': '',
          'Expert COV External Corrosion': '',
          'Suppress Insp Date External Corrosion': '',
          'Use Expert Insp Date External Corrosion': '',
          'Expert Insp Date External Corrosion': '',
          'Use Expert Insp Task External Corrosion': '',
          'Expert Insp Task External Corrosion': '',
          'Notes': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-external-corr');
      }
    } catch (error) {
      console.error('Error adding Part-msmt-external-corr sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Measurement ID': '',
        'Part ID': '',
        'Measurement Date': '',
        'External Corrosion Allocated': '',
        'External Corrosion Active': '',
        'Use Expert POF External Corrosion': '',
        'Expert POF External Corrosion': '',
        'Initial Damage Date External Corrosion': '',
        'Initial Damage Mean External Corrosion': '',
        'Initial Damage SD External Corrosion': '',
        'Initial Damage COV External Corrosion': '',
        'Use Expert Rate External Corrosion': '',
        'Expert Mean External Corrosion': '',
        'Expert SD External Corrosion': '',
        'Expert COV External Corrosion': '',
        'Suppress Insp Date External Corrosion': '',
        'Use Expert Insp Date External Corrosion': '',
        'Expert Insp Date External Corrosion': '',
        'Use Expert Insp Task External Corrosion': '',
        'Expert Insp Task External Corrosion': '',
        'Notes': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-external-corr');
    }
  }

  async addPartMeasurementExternalSccSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-msmt-external-scc sheet...');
      
      // Fetch part measurement external SCC data from CRUD API
      const partMeasurementResponse = await lastValueFrom(this.partMeasurementExternalSccService.getAll());
      console.log('Part measurement external SCC data received:', partMeasurementResponse);

      if (partMeasurementResponse && partMeasurementResponse.length > 0) {
        // Map the part measurement external SCC data to Excel format
        const partMeasurementData = partMeasurementResponse.map(measurement => ({
          'Measurement ID': measurement.measurementId || '',
          'Part ID': measurement.partId || '',
          'Measurement Date': measurement.measurementDate || '',
          'External SCC Allocated': measurement.externalSccAllocated || '',
          'External SCC Active': measurement.externalSccActive || '',
          'Use Expert POF External SCC': measurement.useExpertPofExternalScc || '',
          'Expert POF External SCC': measurement.expertPofExternalScc || '',
          'Suppress Insp Date External SCC': measurement.suppressInspDateExternalScc || '',
          'Use Expert Insp Date External SCC': measurement.useExpertInspDateExternalScc || '',
          'Expert Insp Date External SCC': measurement.expertInspDateExternalScc || '',
          'Notes': measurement.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partMeasurementData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-external-scc');
      } else {
        console.log('No part measurement external SCC data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Measurement ID': '',
          'Part ID': '',
          'Measurement Date': '',
          'External SCC Allocated': '',
          'External SCC Active': '',
          'Use Expert POF External SCC': '',
          'Expert POF External SCC': '',
          'Suppress Insp Date External SCC': '',
          'Use Expert Insp Date External SCC': '',
          'Expert Insp Date External SCC': '',
          'Notes': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-external-scc');
      }
    } catch (error) {
      console.error('Error adding Part-msmt-external-scc sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Measurement ID': '',
        'Part ID': '',
        'Measurement Date': '',
        'External SCC Allocated': '',
        'External SCC Active': '',
        'Use Expert POF External SCC': '',
        'Expert POF External SCC': '',
        'Suppress Insp Date External SCC': '',
        'Use Expert Insp Date External SCC': '',
        'Expert Insp Date External SCC': '',
        'Notes': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-external-scc');
    }
  }

  async addPartMeasurementSandErosionSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-msmt-sand-ero sheet...');
      
      // Fetch part measurement sand erosion data from CRUD API
      const partMeasurementResponse = await lastValueFrom(this.partMeasurementSandErosionService.getAll());
      console.log('Part measurement sand erosion data received:', partMeasurementResponse);

      if (partMeasurementResponse && partMeasurementResponse.length > 0) {
        // Map the part measurement sand erosion data to Excel format
        const partMeasurementData = partMeasurementResponse.map(measurement => ({
          'Measurement ID': measurement.measurementId || '',
          'Part ID': measurement.partId || '',
          'Measurement Date': measurement.measurementDate || '',
          'Sand Erosion Allocated': measurement.sandErosionAllocated || '',
          'Sand Erosion Active': measurement.sandErosionActive || '',
          'Use Expert POF Sand Erosion': measurement.useExpertPofSandErosion || '',
          'Expert POF Sand Erosion': measurement.expertPofSandErosion || '',
          'Initial Damage Date Sand Erosion': measurement.initialDamageDateSandErosion || '',
          'Initial Damage Mean Sand Erosion': measurement.initialDamageMeanSandErosion || '',
          'Initial Damage SD Sand Erosion': measurement.initialDamageSdSandErosion || '',
          'Initial Damage COV Sand Erosion': measurement.initialDamageCovSandErosion || '',
          'Use Expert Rate Sand Erosion': measurement.useExpertRateSandErosion || '',
          'Expert Mean Sand Erosion': measurement.expertMeanSandErosion || '',
          'Expert SD Sand Erosion': measurement.expertSdSandErosion || '',
          'Expert COV Sand Erosion': measurement.expertCovSandErosion || '',
          'Total Mass Flow': measurement.totalMassFlow || '',
          'Sand Mass Flow': measurement.sandMassFlow || '',
          'Gas Fraction Volume': measurement.gasFractionVolume || '',
          'Suppress Insp Date Sand Erosion': measurement.suppressInspDateSandErosion || '',
          'Use Expert Insp Date Sand Erosion': measurement.useExpertInspDateSandErosion || '',
          'Expert Insp Date Sand Erosion': measurement.expertInspDateSandErosion || '',
          'Use Expert Insp Task Sand Erosion': measurement.useExpertInspTaskSandErosion || '',
          'Expert Insp Task Sand Erosion': measurement.expertInspTaskSandErosion || '',
          'Notes': measurement.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partMeasurementData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-sand-ero');
      } else {
        console.log('No part measurement sand erosion data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Measurement ID': '',
          'Part ID': '',
          'Measurement Date': '',
          'Sand Erosion Allocated': '',
          'Sand Erosion Active': '',
          'Use Expert POF Sand Erosion': '',
          'Expert POF Sand Erosion': '',
          'Initial Damage Date Sand Erosion': '',
          'Initial Damage Mean Sand Erosion': '',
          'Initial Damage SD Sand Erosion': '',
          'Initial Damage COV Sand Erosion': '',
          'Use Expert Rate Sand Erosion': '',
          'Expert Mean Sand Erosion': '',
          'Expert SD Sand Erosion': '',
          'Expert COV Sand Erosion': '',
          'Total Mass Flow': '',
          'Sand Mass Flow': '',
          'Gas Fraction Volume': '',
          'Suppress Insp Date Sand Erosion': '',
          'Use Expert Insp Date Sand Erosion': '',
          'Expert Insp Date Sand Erosion': '',
          'Use Expert Insp Task Sand Erosion': '',
          'Expert Insp Task Sand Erosion': '',
          'Notes': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-sand-ero');
      }
    } catch (error) {
      console.error('Error adding Part-msmt-sand-ero sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Measurement ID': '',
        'Part ID': '',
        'Measurement Date': '',
        'Sand Erosion Allocated': '',
        'Sand Erosion Active': '',
        'Use Expert POF Sand Erosion': '',
        'Expert POF Sand Erosion': '',
        'Initial Damage Date Sand Erosion': '',
        'Initial Damage Mean Sand Erosion': '',
        'Initial Damage SD Sand Erosion': '',
        'Initial Damage COV Sand Erosion': '',
        'Use Expert Rate Sand Erosion': '',
        'Expert Mean Sand Erosion': '',
        'Expert SD Sand Erosion': '',
        'Expert COV Sand Erosion': '',
        'Total Mass Flow': '',
        'Sand Mass Flow': '',
        'Gas Fraction Volume': '',
        'Suppress Insp Date Sand Erosion': '',
        'Use Expert Insp Date Sand Erosion': '',
        'Expert Insp Date Sand Erosion': '',
        'Use Expert Insp Task Sand Erosion': '',
        'Expert Insp Task Sand Erosion': '',
        'Notes': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-sand-ero');
    }
  }

  async addPartMeasurementWaterCorrosionSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-msmt-water-corr sheet...');
      
      // Fetch part measurement water corrosion data from CRUD API
      const partMeasurementResponse = await lastValueFrom(this.partMeasurementWaterCorrosionService.getAll());
      console.log('Part measurement water corrosion data received:', partMeasurementResponse);

      if (partMeasurementResponse && partMeasurementResponse.length > 0) {
        // Map the part measurement water corrosion data to Excel format
        const partMeasurementData = partMeasurementResponse.map(measurement => ({
          'Measurement ID': measurement.measurementId || '',
          'Part ID': measurement.partId || '',
          'Measurement Date': measurement.measurementDate || '',
          'Water Corrosion Allocated': measurement.waterCorrosionAllocated || '',
          'Water Corrosion Active': measurement.waterCorrosionActive || '',
          'Use Expert POF Water Corrosion': measurement.useExpertPofWaterCorrosion || '',
          'Expert POF Water Corrosion': measurement.expertPofWaterCorrosion || '',
          'Initial Damage Date Water Corrosion': measurement.initialDamageDateWaterCorrosion || '',
          'Initial Damage Mean Water Corrosion': measurement.initialDamageMeanWaterCorrosion || '',
          'Initial Damage SD Water Corrosion': measurement.initialDamageSdWaterCorrosion || '',
          'Initial Damage COV Water Corrosion': measurement.initialDamageCovWaterCorrosion || '',
          'Use Expert Rate Water Corrosion': measurement.useExpertRateWaterCorrosion || '',
          'Expert Mean Water Corrosion': measurement.expertMeanWaterCorrosion || '',
          'Expert SD Water Corrosion': measurement.expertSdWaterCorrosion || '',
          'Expert COV Water Corrosion': measurement.expertCovWaterCorrosion || '',
          'Cl Concentration Weight': measurement.clConcentrationWeight || '',
          'Suppress Insp Date Water Corrosion': measurement.suppressInspDateWaterCorrosion || '',
          'Use Expert Insp Date Water Corrosion': measurement.useExpertInspDateWaterCorrosion || '',
          'Expert Insp Date Water Corrosion': measurement.expertInspDateWaterCorrosion || '',
          'Use Expert Insp Task Water Corrosion': measurement.useExpertInspTaskWaterCorrosion || '',
          'Expert Insp Task Water Corrosion': measurement.expertInspTaskWaterCorrosion || '',
          'Notes': measurement.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partMeasurementData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-water-corr');
      } else {
        console.log('No part measurement water corrosion data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Measurement ID': '',
          'Part ID': '',
          'Measurement Date': '',
          'Water Corrosion Allocated': '',
          'Water Corrosion Active': '',
          'Use Expert POF Water Corrosion': '',
          'Expert POF Water Corrosion': '',
          'Initial Damage Date Water Corrosion': '',
          'Initial Damage Mean Water Corrosion': '',
          'Initial Damage SD Water Corrosion': '',
          'Initial Damage COV Water Corrosion': '',
          'Use Expert Rate Water Corrosion': '',
          'Expert Mean Water Corrosion': '',
          'Expert SD Water Corrosion': '',
          'Expert COV Water Corrosion': '',
          'Cl Concentration Weight': '',
          'Suppress Insp Date Water Corrosion': '',
          'Use Expert Insp Date Water Corrosion': '',
          'Expert Insp Date Water Corrosion': '',
          'Use Expert Insp Task Water Corrosion': '',
          'Expert Insp Task Water Corrosion': '',
          'Notes': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-water-corr');
      }
    } catch (error) {
      console.error('Error adding Part-msmt-water-corr sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Measurement ID': '',
        'Part ID': '',
        'Measurement Date': '',
        'Water Corrosion Allocated': '',
        'Water Corrosion Active': '',
        'Use Expert POF Water Corrosion': '',
        'Expert POF Water Corrosion': '',
        'Initial Damage Date Water Corrosion': '',
        'Initial Damage Mean Water Corrosion': '',
        'Initial Damage SD Water Corrosion': '',
        'Initial Damage COV Water Corrosion': '',
        'Use Expert Rate Water Corrosion': '',
        'Expert Mean Water Corrosion': '',
        'Expert SD Water Corrosion': '',
        'Expert COV Water Corrosion': '',
        'Cl Concentration Weight': '',
        'Suppress Insp Date Water Corrosion': '',
        'Use Expert Insp Date Water Corrosion': '',
        'Expert Insp Date Water Corrosion': '',
        'Use Expert Insp Task Water Corrosion': '',
        'Expert Insp Task Water Corrosion': '',
        'Notes': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-water-corr');
    }
  }

  async addPartMeasurementMicSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-msmt-mic sheet...');
      
      // Fetch part measurement MIC data from CRUD API
      const partMeasurementResponse = await lastValueFrom(this.partMeasurementMicService.getAll());
      console.log('Part measurement MIC data received:', partMeasurementResponse);

      if (partMeasurementResponse && partMeasurementResponse.length > 0) {
        // Map the part measurement MIC data to Excel format
        const partMeasurementData = partMeasurementResponse.map(measurement => ({
          'Measurement ID': measurement.measurementId || '',
          'Part ID': measurement.partId || '',
          'Measurement Date': measurement.measurementDate || '',
          'MIC Allocated': measurement.micAllocated || '',
          'MIC Active': measurement.micActive || '',
          'Use Expert POF MIC': measurement.useExpertPofMic || '',
          'Expert POF MIC': measurement.expertPofMic || '',
          'Suppress Insp Date MIC': measurement.suppressInspDateMic || '',
          'Use Expert Insp Date MIC': measurement.useExpertInspDateMic || '',
          'Expert Insp Date MIC': measurement.expertInspDateMic || '',
          'Notes': measurement.notes || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partMeasurementData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-mic');
      } else {
        console.log('No part measurement MIC data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Measurement ID': '',
          'Part ID': '',
          'Measurement Date': '',
          'MIC Allocated': '',
          'MIC Active': '',
          'Use Expert POF MIC': '',
          'Expert POF MIC': '',
          'Suppress Insp Date MIC': '',
          'Use Expert Insp Date MIC': '',
          'Expert Insp Date MIC': '',
          'Notes': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-mic');
      }
    } catch (error) {
      console.error('Error adding Part-msmt-mic sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Measurement ID': '',
        'Part ID': '',
        'Measurement Date': '',
        'MIC Allocated': '',
        'MIC Active': '',
        'Use Expert POF MIC': '',
        'Expert POF MIC': '',
        'Suppress Insp Date MIC': '',
        'Use Expert Insp Date MIC': '',
        'Expert Insp Date MIC': '',
        'Notes': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-mic');
    }
  }

  async addPartMeasurementOtherDegradationSheet(workbook: any, XLSX: any): Promise<void> {
    try {
      console.log('Adding Part-msmt-other-deg sheet...');
      
      // Fetch part measurement other degradation data from CRUD API
      const partMeasurementResponse = await lastValueFrom(this.partMeasurementOtherDegradationService.getAll());
      console.log('Part measurement other degradation data received:', partMeasurementResponse);

      if (partMeasurementResponse && partMeasurementResponse.length > 0) {
        // Map the part measurement other degradation data to Excel format
        const partMeasurementData = partMeasurementResponse.map(measurement => ({
          'Measurement ID': measurement.measurementId || '',
          'Part ID': measurement.partId || '',
          'Measurement Date': measurement.measurementDate || '',
          'Other Degradation Active': measurement.otherDegradationActive || '',
          'Other Degradation Type': measurement.otherDegradationType || '',
          'Expert POF': measurement.expertPof || '',
          'Expert Mean': measurement.expertMean || '',
          'Expert SD': measurement.expertSd || '',
          'Expert COV': measurement.expertCov || '',
          'Suppress Insp Date Other': measurement.suppressInspDateOther || '',
          'Use Expert Insp Date Other': measurement.useExpertInspDateOther || '',
          'Expert Insp Date Other': measurement.expertInspDateOther || '',
          'Use Expert Insp Task Other': measurement.useExpertInspTaskOther || '',
          'Expert Insp Task Other': measurement.expertInspTaskOther || '',
          'Initial Damage Date': measurement.initialDamageDate || '',
          'Initial Damage Mean': measurement.initialDamageMean || '',
          'Initial Damage SD': measurement.initialDamageSd || '',
          'Initial Damage COV': measurement.initialDamageCov || ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(partMeasurementData);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-other-deg');
      } else {
        console.log('No part measurement other degradation data found, creating empty template');
        // Create empty template if no data
        const emptyTemplate = [{
          'Measurement ID': '',
          'Part ID': '',
          'Measurement Date': '',
          'Other Degradation Active': '',
          'Other Degradation Type': '',
          'Expert POF': '',
          'Expert Mean': '',
          'Expert SD': '',
          'Expert COV': '',
          'Suppress Insp Date Other': '',
          'Use Expert Insp Date Other': '',
          'Expert Insp Date Other': '',
          'Use Expert Insp Task Other': '',
          'Expert Insp Task Other': '',
          'Initial Damage Date': '',
          'Initial Damage Mean': '',
          'Initial Damage SD': '',
          'Initial Damage COV': ''
        }];

        const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-other-deg');
      }
    } catch (error) {
      console.error('Error adding Part-msmt-other-deg sheet:', error);
      // Create empty template on error
      const emptyTemplate = [{
        'Measurement ID': '',
        'Part ID': '',
        'Measurement Date': '',
        'Other Degradation Active': '',
        'Other Degradation Type': '',
        'Expert POF': '',
        'Expert Mean': '',
        'Expert SD': '',
        'Expert COV': '',
        'Suppress Insp Date Other': '',
        'Use Expert Insp Date Other': '',
        'Expert Insp Date Other': '',
        'Use Expert Insp Task Other': '',
        'Expert Insp Task Other': '',
        'Initial Damage Date': '',
        'Initial Damage Mean': '',
        'Initial Damage SD': '',
        'Initial Damage COV': ''
      }];

      const worksheet = XLSX.utils.json_to_sheet(emptyTemplate);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Part-msmt-other-deg');
    }
  }


private createTwoHeaderWorksheet(data: any[], XLSX: any): any {
    // Define the header structure with groups
    const headerGroups = [
      { name: 'basic', fields: ['Part ID', 'Part Name', 'Part Description', 'Asset ID', 'Asset Name', 'Part Type ID', 'Part Type Name'] },
      { name: 'general', fields: ['General ID', 'Detailed Assessment', 'Reference', 'Service Start Date', 'MIC Diagnosed', 'MIC Cleaning', 'MIC Deallegs Controlled', 'Isolatable Section', 'External Key', 'Product Service', 'Product Service Description', 'Flow Rate', 'Min Operating Pressure', 'Max Operating Pressure', 'Min Actual Pressure', 'Max Actual Pressure', 'Min Operating Temperature', 'Max Operating Temperature', 'Min Actual Temperature', 'Max Actual Temperature', 'Water Present', 'Sand Present', 'General Notes'] },
      { name: 'design', fields: ['Design ID', 'Nominal Thickness', 'Outside Diameter', 'Length', 'Material', 'Material Description', 'Design Life', 'Joint Efficiency', 'Min Design Pressure', 'Max Design Pressure', 'Min Design Temperature', 'Max Design Temperature', 'Insulated', 'Insulation Condition', 'Insulation Date', 'Water Retaining', 'Internal Coating', 'Internal Coating Condition', 'Internal Coating Date', 'External Coating', 'External Coating Condition', 'External Coating Date', 'Coating Type', 'Liner', 'Liner Type', 'Liner Date', 'Liner Condition', 'Liner Material', 'Liner Thickness'] },
      { name: 'detail', fields: ['Detail ID', 'POF Method', 'Qualitative POF', 'Initial Damage Date', 'Initial Damage Mean', 'Initial Damage SD', 'Initial Damage COV', 'External Exposure', 'Minimum Thickness Option', 'Minimum Thickness Expert', 'COF Method', 'COF Category Economic', 'COF Category Safety', 'COF Category Environmental', 'Use Expert COF Economic', 'Expert COF Economic', 'Use Expert COF Safety', 'Expert COF Safety', 'Use Expert COF Environmental', 'Expert COF Environmental', 'Other COF', 'Production Affected', 'Repair Category', 'Prod Loss Profile'] },
      { name: 'co2_corrosion', fields: ['CO2 Measurement ID', 'CO2 Measurement Date', 'CO2 Corrosion Allocated', 'CO2 Corrosion Active', 'Use Expert POF CO2', 'Expert POF CO2', 'CO2 Initial Damage Date', 'CO2 Initial Damage Mean', 'CO2 Initial Damage SD', 'CO2 Initial Damage COV', 'Use Expert Rate CO2', 'Expert Mean CO2', 'Expert SD CO2', 'Expert COV CO2', 'CO2 H2S Pressure', 'CO2 Content Volume', 'CO2 Fugacity', 'CO2 Scaling', 'pH', 'CO2 Condensation Rate', 'Glycol Weight Fraction', 'CO2 H2S Factor', 'CO2 Inhibitor Efficiency', 'Water Wetting', 'Corrosion Type', 'Expert Local Rate Factor', 'Expert Uniform Rate Factor', 'Suppress Insp Date CO2', 'Use Expert Insp Date CO2', 'Expert Insp Date CO2', 'Use Expert Insp Task CO2', 'Expert Insp Task CO2', 'CO2 Notes'] },
      { name: 'external_corrosion', fields: ['Ext Corr Measurement ID', 'Ext Corr Measurement Date', 'External Corrosion Allocated', 'External Corrosion Active', 'Use Expert POF Ext Corr', 'Expert POF Ext Corr', 'Ext Corr Initial Damage Date', 'Ext Corr Initial Damage Mean', 'Ext Corr Initial Damage SD', 'Ext Corr Initial Damage COV', 'Use Expert Rate Ext Corr', 'Expert Mean Ext Corr', 'Expert SD Ext Corr', 'Expert COV Ext Corr', 'Suppress Insp Date Ext Corr', 'Use Expert Insp Date Ext Corr', 'Expert Insp Date Ext Corr', 'Use Expert Insp Task Ext Corr', 'Expert Insp Task Ext Corr', 'Ext Corr Notes'] },
      { name: 'external_scc', fields: ['Ext SCC Measurement ID', 'Ext SCC Measurement Date', 'External SCC Allocated', 'External SCC Active', 'Use Expert POF Ext SCC', 'Expert POF Ext SCC', 'Suppress Insp Date Ext SCC', 'Use Expert Insp Date Ext SCC', 'Expert Insp Date Ext SCC', 'Ext SCC Notes'] },
      { name: 'sand_erosion', fields: ['Sand Erosion Measurement ID', 'Sand Erosion Measurement Date', 'Sand Erosion Allocated', 'Sand Erosion Active', 'Use Expert POF Sand Erosion', 'Expert POF Sand Erosion', 'Sand Erosion Initial Damage Date', 'Sand Erosion Initial Damage Mean', 'Sand Erosion Initial Damage SD', 'Sand Erosion Initial Damage COV', 'Use Expert Rate Sand Erosion', 'Expert Mean Sand Erosion', 'Expert SD Sand Erosion', 'Expert COV Sand Erosion', 'Total Mass Flow', 'Sand Mass Flow', 'Gas Fraction Volume', 'Suppress Insp Date Sand Erosion', 'Use Expert Insp Date Sand Erosion', 'Expert Insp Date Sand Erosion', 'Use Expert Insp Task Sand Erosion', 'Expert Insp Task Sand Erosion', 'Sand Erosion Notes'] },
      { name: 'water_corrosion', fields: ['Water Corr Measurement ID', 'Water Corr Measurement Date', 'Water Corrosion Allocated', 'Water Corrosion Active', 'Use Expert POF Water Corr', 'Expert POF Water Corr', 'Water Corr Initial Damage Date', 'Water Corr Initial Damage Mean', 'Water Corr Initial Damage SD', 'Water Corr Initial Damage COV', 'Use Expert Rate Water Corr', 'Expert Mean Water Corr', 'Expert SD Water Corr', 'Expert COV Water Corr', 'Cl Concentration Weight', 'Suppress Insp Date Water Corr', 'Use Expert Insp Date Water Corr', 'Expert Insp Date Water Corr', 'Use Expert Insp Task Water Corr', 'Expert Insp Task Water Corr', 'Water Corr Notes'] },
      { name: 'mic', fields: ['MIC Measurement ID', 'MIC Measurement Date', 'MIC Allocated', 'MIC Active', 'Use Expert POF MIC', 'Expert POF MIC', 'Suppress Insp Date MIC', 'Use Expert Insp Date MIC', 'Expert Insp Date MIC', 'MIC Notes'] },
      { name: 'other_degradation', fields: ['Other Deg Measurement ID', 'Other Deg Measurement Date', 'Other Degradation Active', 'Other Degradation Type', 'Expert POF Other', 'Expert Mean Other', 'Expert SD Other', 'Expert COV Other', 'Suppress Insp Date Other', 'Use Expert Insp Date Other', 'Expert Insp Date Other', 'Use Expert Insp Task Other', 'Expert Insp Task Other', 'Other Initial Damage Date', 'Other Initial Damage Mean', 'Other Initial Damage SD', 'Other Initial Damage COV'] }
    ];

    // Create a regular worksheet first
    const tempWorksheet = XLSX.utils.json_to_sheet(data.length > 0 ? data : [{}]);
    
    // Create new worksheet for manual header creation
    const worksheet: any = {};
    worksheet['!ref'] = tempWorksheet['!ref'];
    worksheet['!cols'] = tempWorksheet['!cols'];

    // Calculate total columns
    let totalCols = 0;
    headerGroups.forEach(group => {
      totalCols += group.fields.length;
    });

    // Create first header row (merged cells for group names)
    let colIndex = 0;
    const merges: any[] = [];
    
    headerGroups.forEach(group => {
      const startCol = colIndex;
      const endCol = colIndex + group.fields.length - 1;
      
      // Set the group name in the first cell of the group
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: startCol });
      worksheet[cellAddress] = { t: 's', v: group.name };
      
      // Add merge range if group has more than one field
      if (group.fields.length > 1) {
        merges.push({
          s: { r: 0, c: startCol },
          e: { r: 0, c: endCol }
        });
      }
      
      colIndex += group.fields.length;
    });

    // Create second header row (field names)
    colIndex = 0;
    headerGroups.forEach(group => {
      group.fields.forEach(field => {
        const cellAddress = XLSX.utils.encode_cell({ r: 1, c: colIndex });
        worksheet[cellAddress] = { t: 's', v: field };
        colIndex++;
      });
    });

    // Copy data rows (starting from row 2, index 2)
    if (data.length > 0) {
      data.forEach((row, rowIndex) => {
        let colIdx = 0;
        headerGroups.forEach(group => {
          group.fields.forEach(field => {
            const cellAddress = XLSX.utils.encode_cell({ r: rowIndex + 2, c: colIdx });
            const value = row[field] || '';
            worksheet[cellAddress] = { t: 's', v: value };
            colIdx++;
          });
        });
      });
      
      // Update worksheet range to include data rows
      worksheet['!ref'] = `A1:${XLSX.utils.encode_col(totalCols - 1)}${data.length + 2}`;
    } else {
      // Just headers for empty data
      worksheet['!ref'] = `A1:${XLSX.utils.encode_col(totalCols - 1)}2`;
    }

    // Set merge ranges
    worksheet['!merges'] = merges;

    return worksheet;
  }
}