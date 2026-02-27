import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';
import { AssetService, AssetDTO } from '../../services/asset.service';
import { PartDisplayData } from '../../services/part.service';
import { PartGeneralService, PartGeneralDTO } from '../../services/part-general.service';
import { PartDesignService, PartDesignDTO } from '../../services/part-design.service';
import { PartMeasurementCo2CorrosionService, PartMeasurementCo2CorrosionDTO } from '../../services/part-measurement-co2-corrosion.service';
import { PartMeasurementExternalCorrosionService, PartMeasurementExternalCorrosionDTO } from '../../services/part-measurement-external-corrosion.service';
import { PartMeasurementExternalSccService, PartMeasurementExternalSccDTO } from '../../services/part-measurement-external-scc.service';
import { PartMeasurementSandErosionService, PartMeasurementSandErosionDTO } from '../../services/part-measurement-sand-erosion.service';
import { PartMeasurementWaterCorrosionService, PartMeasurementWaterCorrosionDTO } from '../../services/part-measurement-water-corrosion.service';
import { PartMeasurementMicService, PartMeasurementMicDTO } from '../../services/part-measurement-mic.service';
import { PartMeasurementOtherDegradationService, PartMeasurementOtherDegradationDTO } from '../../services/part-measurement-other-degradation.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface PartTypeDTO {
  id: number;
  name: string;
  description: string;
}

@Component({
  selector: 'app-part-view-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatTableModule
  ],
  templateUrl: './part-view-dialog.component.html',
  styleUrls: ['./part-view-dialog.component.scss']
})
export class PartViewDialogComponent implements OnInit {
  isLoading = true;
  selectedTabIndex = 0;
  
  // Data properties
  partData: PartDisplayData | null = null;
  assets: AssetDTO[] = [];
  partTypes: PartTypeDTO[] = [];
  generalData: PartGeneralDTO | null = null;
  designData: PartDesignDTO | null = null;
  co2CorrosionData: PartMeasurementCo2CorrosionDTO[] = [];
  selectedCo2Measurement: PartMeasurementCo2CorrosionDTO | null = null;
  co2CorrosionColumns: string[] = ['measurementDate', 'co2CorrosionAllocated', 'co2CorrosionActive', 'corrosionType', 'co2ContentVolume', 'ph'];
  externalCorrosionData: PartMeasurementExternalCorrosionDTO[] = [];
  selectedExternalMeasurement: PartMeasurementExternalCorrosionDTO | null = null;
  externalCorrosionColumns: string[] = ['measurementDate', 'externalCorrosionAllocated', 'externalCorrosionActive', 'useExpertPofExternalCorrosion', 'expertMeanExternalCorrosion'];
  externalSccData: PartMeasurementExternalSccDTO[] = [];
  selectedExternalSccMeasurement: PartMeasurementExternalSccDTO | null = null;
  externalSccColumns: string[] = ['measurementDate', 'externalSccAllocated', 'externalSccActive', 'useExpertPofExternalScc', 'expertPofExternalScc'];
  sandErosionData: PartMeasurementSandErosionDTO[] = [];
  selectedSandErosionMeasurement: PartMeasurementSandErosionDTO | null = null;
  sandErosionColumns: string[] = ['measurementDate', 'sandErosionAllocated', 'sandErosionActive', 'useExpertPofSandErosion', 'expertMeanSandErosion'];
  waterCorrosionData: PartMeasurementWaterCorrosionDTO[] = [];
  selectedWaterCorrosionMeasurement: PartMeasurementWaterCorrosionDTO | null = null;
  waterCorrosionColumns: string[] = ['measurementDate', 'waterCorrosionAllocated', 'waterCorrosionActive', 'useExpertPofWaterCorrosion', 'expertMeanWaterCorrosion'];
  micData: PartMeasurementMicDTO[] = [];
  selectedMicMeasurement: PartMeasurementMicDTO | null = null;
  micColumns: string[] = ['measurementDate', 'micAllocated', 'micActive', 'useExpertPofMic', 'expertPofMic'];
  otherDegradationData: PartMeasurementOtherDegradationDTO | null = null;

  constructor(
    private assetService: AssetService,
    private partGeneralService: PartGeneralService,
    private partDesignService: PartDesignService,
    private partMeasurementCo2CorrosionService: PartMeasurementCo2CorrosionService,
    private partMeasurementExternalCorrosionService: PartMeasurementExternalCorrosionService,
    private partMeasurementExternalSccService: PartMeasurementExternalSccService,
    private partMeasurementSandErosionService: PartMeasurementSandErosionService,
    private partMeasurementWaterCorrosionService: PartMeasurementWaterCorrosionService,
    private partMeasurementMicService: PartMeasurementMicService,
    private partMeasurementOtherDegradationService: PartMeasurementOtherDegradationService,
    private http: HttpClient,
    public dialogRef: MatDialogRef<PartViewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { part: PartDisplayData }
  ) {}

  ngOnInit() {
    this.partData = this.data.part;
    this.loadReferenceData();
    this.loadGeneralData();
    this.loadDesignData();
    this.loadCo2CorrosionData();
    this.loadExternalCorrosionData();
    this.loadExternalSccData();
    this.loadSandErosionData();
    this.loadWaterCorrosionData();
    this.loadMicData();
    this.loadOtherDegradationData();
  }

  private loadReferenceData() {
    console.log('📥 Loading reference data for part view...');
    this.isLoading = true;
    
    forkJoin({
      assets: this.assetService.getAll(),
      partTypes: this.getPartTypes()
    }).subscribe({
      next: (data) => {
        console.log('✅ Reference data loaded:', {
          assets: data.assets?.length || 0,
          partTypes: data.partTypes?.length || 0
        });
        this.assets = data.assets;
        this.partTypes = data.partTypes;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading reference data:', error);
        // Continue with displaying basic data even if reference data fails
        this.isLoading = false;
      }
    });
  }

  private getPartTypes(): Observable<PartTypeDTO[]> {
    return this.http.get<PartTypeDTO[]>(`${environment.apiBaseUrl}/api/md/part-types`);
  }

  private loadGeneralData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading general data');
      return;
    }

    console.log('📥 Loading general data for part ID:', this.partData.partId);
    this.partGeneralService.getByPartId(this.partData.partId).subscribe({
      next: (generalDataArray) => {
        console.log('✅ General data loaded:', generalDataArray);
        // Take the first record if available
        this.generalData = generalDataArray && generalDataArray.length > 0 ? generalDataArray[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading general data:', error);
        this.generalData = null;
      }
    });
  }

  private loadDesignData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading design data');
      return;
    }

    console.log('📥 Loading design data for part ID:', this.partData.partId);
    this.partDesignService.getByPartId(this.partData.partId).subscribe({
      next: (designDataArray) => {
        console.log('✅ Design data loaded:', designDataArray);
        // Take the first record if available
        this.designData = designDataArray && designDataArray.length > 0 ? designDataArray[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading design data:', error);
        this.designData = null;
      }
    });
  }

  private loadCo2CorrosionData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading CO2 corrosion data');
      return;
    }

    console.log('📥 Loading CO2 corrosion data for part ID:', this.partData.partId);
    this.partMeasurementCo2CorrosionService.getByPartId(this.partData.partId).subscribe({
      next: (co2CorrosionDataArray) => {
        console.log('✅ CO2 corrosion data loaded:', co2CorrosionDataArray);
        // Store all records
        this.co2CorrosionData = co2CorrosionDataArray || [];
        // Auto-select the first record if available
        this.selectedCo2Measurement = this.co2CorrosionData.length > 0 ? this.co2CorrosionData[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading CO2 corrosion data:', error);
        this.co2CorrosionData = [];
        this.selectedCo2Measurement = null;
      }
    });
  }

  selectCo2Measurement(measurement: PartMeasurementCo2CorrosionDTO) {
    this.selectedCo2Measurement = measurement;
  }

  private loadExternalCorrosionData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading external corrosion data');
      return;
    }

    console.log('📥 Loading external corrosion data for part ID:', this.partData.partId);
    this.partMeasurementExternalCorrosionService.getByPartId(this.partData.partId).subscribe({
      next: (externalCorrosionDataArray) => {
        console.log('✅ External corrosion data loaded:', externalCorrosionDataArray);
        // Store all records
        this.externalCorrosionData = externalCorrosionDataArray || [];
        // Auto-select the first record if available
        this.selectedExternalMeasurement = this.externalCorrosionData.length > 0 ? this.externalCorrosionData[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading external corrosion data:', error);
        this.externalCorrosionData = [];
        this.selectedExternalMeasurement = null;
      }
    });
  }

  selectExternalMeasurement(measurement: PartMeasurementExternalCorrosionDTO) {
    this.selectedExternalMeasurement = measurement;
  }

  private loadExternalSccData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading external SCC data');
      return;
    }

    console.log('📥 Loading external SCC data for part ID:', this.partData.partId);
    this.partMeasurementExternalSccService.getByPartId(this.partData.partId).subscribe({
      next: (externalSccDataArray) => {
        console.log('✅ External SCC data loaded:', externalSccDataArray);
        // Store all records
        this.externalSccData = externalSccDataArray || [];
        // Auto-select the first record if available
        this.selectedExternalSccMeasurement = this.externalSccData.length > 0 ? this.externalSccData[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading external SCC data:', error);
        this.externalSccData = [];
        this.selectedExternalSccMeasurement = null;
      }
    });
  }

  selectExternalSccMeasurement(measurement: PartMeasurementExternalSccDTO) {
    this.selectedExternalSccMeasurement = measurement;
  }

  private loadSandErosionData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading sand erosion data');
      return;
    }

    console.log('📥 Loading sand erosion data for part ID:', this.partData.partId);
    this.partMeasurementSandErosionService.getByPartId(this.partData.partId).subscribe({
      next: (sandErosionDataArray) => {
        console.log('✅ Sand erosion data loaded:', sandErosionDataArray);
        // Store all records
        this.sandErosionData = sandErosionDataArray || [];
        // Auto-select the first record if available
        this.selectedSandErosionMeasurement = this.sandErosionData.length > 0 ? this.sandErosionData[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading sand erosion data:', error);
        this.sandErosionData = [];
        this.selectedSandErosionMeasurement = null;
      }
    });
  }

  selectSandErosionMeasurement(measurement: PartMeasurementSandErosionDTO) {
    this.selectedSandErosionMeasurement = measurement;
  }

  private loadWaterCorrosionData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading water corrosion data');
      return;
    }

    console.log('📥 Loading water corrosion data for part ID:', this.partData.partId);
    this.partMeasurementWaterCorrosionService.getByPartId(this.partData.partId).subscribe({
      next: (waterCorrosionDataArray) => {
        console.log('✅ Water corrosion data loaded:', waterCorrosionDataArray);
        // Store all records
        this.waterCorrosionData = waterCorrosionDataArray || [];
        // Auto-select the first record if available
        this.selectedWaterCorrosionMeasurement = this.waterCorrosionData.length > 0 ? this.waterCorrosionData[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading water corrosion data:', error);
        this.waterCorrosionData = [];
        this.selectedWaterCorrosionMeasurement = null;
      }
    });
  }

  selectWaterCorrosionMeasurement(measurement: PartMeasurementWaterCorrosionDTO) {
    this.selectedWaterCorrosionMeasurement = measurement;
  }

  private loadMicData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading MIC data');
      return;
    }

    console.log('📥 Loading MIC data for part ID:', this.partData.partId);
    this.partMeasurementMicService.getByPartId(this.partData.partId).subscribe({
      next: (micDataArray) => {
        console.log('✅ MIC data loaded:', micDataArray);
        // Store all records
        this.micData = micDataArray || [];
        // Auto-select the first record if available
        this.selectedMicMeasurement = this.micData.length > 0 ? this.micData[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading MIC data:', error);
        this.micData = [];
        this.selectedMicMeasurement = null;
      }
    });
  }

  selectMicMeasurement(measurement: PartMeasurementMicDTO) {
    this.selectedMicMeasurement = measurement;
  }

  private loadOtherDegradationData() {
    if (!this.partData?.partId) {
      console.log('⚠️ No part ID available for loading other degradation data');
      return;
    }

    console.log('📥 Loading other degradation data for part ID:', this.partData.partId);
    this.partMeasurementOtherDegradationService.getByPartId(this.partData.partId).subscribe({
      next: (otherDegradationDataArray) => {
        console.log('✅ Other degradation data loaded:', otherDegradationDataArray);
        // Take the first record if available
        this.otherDegradationData = otherDegradationDataArray && otherDegradationDataArray.length > 0 ? otherDegradationDataArray[0] : null;
      },
      error: (error) => {
        console.error('❌ Error loading other degradation data:', error);
        this.otherDegradationData = null;
      }
    });
  }

  getAssetName(assetId: number | undefined): string {
    if (!assetId || !this.assets) return 'N/A';
    const asset = this.assets.find(a => a.assetId === assetId);
    return asset ? `${asset.assetName} (${asset.assetTag})` : 'N/A';
  }

  getPartTypeName(partTypeId: number | undefined): string {
    if (!partTypeId || !this.partTypes) return 'N/A';
    const partType = this.partTypes.find(pt => pt.id === partTypeId);
    return partType ? partType.name : 'N/A';
  }
}