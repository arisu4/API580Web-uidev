import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { forkJoin } from 'rxjs';
import { AssetService, AssetDTO } from '../../services/asset.service';
import { PartDTO } from '../../services/part.service';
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
  selector: 'app-part-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTabsModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule
  ],
  templateUrl: './part-edit-dialog.component.html',
  styleUrls: ['./part-edit-dialog.component.scss']
})
export class PartEditDialogComponent implements OnInit {
  isLoading = true;
  selectedTabIndex = 0;
  
  // Forms
  partForm!: FormGroup;
  generalForm!: FormGroup;
  designForm!: FormGroup;
  co2CorrosionForm!: FormGroup;
  externalCorrosionForm!: FormGroup;
  externalSccForm!: FormGroup;
  sandErosionForm!: FormGroup;
  waterCorrosionForm!: FormGroup;
  micForm!: FormGroup;
  otherDegradationForm!: FormGroup;
  
  // Data properties
  assets: AssetDTO[] = [];
  partTypes: PartTypeDTO[] = [];
  
  // Design data
  designData: PartDesignDTO | null = null;
  
  // CO2 Corrosion data
  co2CorrosionData: PartMeasurementCo2CorrosionDTO | null = null;
  
  // External Corrosion data
  externalCorrosionData: PartMeasurementExternalCorrosionDTO | null = null;
  
  // External SCC data
  externalSccData: PartMeasurementExternalSccDTO | null = null;
  
  // Sand Erosion data
  sandErosionData: PartMeasurementSandErosionDTO | null = null;
  
  // Water Corrosion data
  waterCorrosionData: PartMeasurementWaterCorrosionDTO | null = null;
  
  // MIC data
  micData: PartMeasurementMicDTO | null = null;
  
  // Other Degradation data
  otherDegradationData: PartMeasurementOtherDegradationDTO | null = null;
  
  // Dropdown options
  yesNoOptions = [
    { value: 'YES', label: 'Yes' },
    { value: 'NO', label: 'No' }
  ];
  
  conditionOptions = [
    { value: 'Excellent', label: 'Excellent' },
    { value: 'Good', label: 'Good' },
    { value: 'Fair', label: 'Fair' },
    { value: 'Poor', label: 'Poor' },
    { value: 'Very Poor', label: 'Very Poor' },
    { value: 'Unknown', label: 'Unknown' }
  ];

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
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
    public dialogRef: MatDialogRef<PartEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { part: PartDTO }
  ) {}

  ngOnInit() {
    this.initializeForms();
    this.loadDropdownData();
    this.loadExistingData();
  }

  private initializeForms() {
    this.partForm = this.fb.group({
      partName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      partDescription: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
      assetId: ['', [Validators.required]],
      partTypeId: ['', [Validators.required]]
    });

    this.generalForm = this.fb.group({
      detailedAssessment: [''],
      reference: [''],
      serviceStartDate: [''],
      micDiagnosed: [''],
      micCleaning: [''],
      micDeallegsControlled: [''],
      isolatableSection: [''],
      externalKey: [''],
      productService: [''],
      flowRate: [''],
      productServiceDescription: [''],
      minOperatingPressure: [''],
      maxOperatingPressure: [''],
      minActualPressure: [''],
      maxActualPressure: [''],
      minOperatingTemperature: [''],
      maxOperatingTemperature: [''],
      minActualTemperature: [''],
      maxActualTemperature: [''],
      waterPresent: [''],
      sandPresent: [''],
      notes: ['']
    });

    this.designForm = this.fb.group({
      nominalThickness: [''],
      outsideDiameter: [''],
      length: [''],
      material: [''],
      materialDescription: [''],
      designLife: [''],
      jointEfficiency: [''],
      minDesignPressure: [''],
      maxDesignPressure: [''],
      minDesignTemperature: [''],
      maxDesignTemperature: [''],
      insulated: [''],
      insulationCondition: [''],
      insulationDate: [''],
      waterRetaining: [''],
      internalCoating: [''],
      internalCoatingCondition: [''],
      internalCoatingDate: [''],
      externalCoating: [''],
      externalCoatingCondition: [''],
      externalCoatingDate: [''],
      coatingType: [''],
      liner: [''],
      linerType: [''],
      linerDate: [''],
      linerCondition: [''],
      linerMaterial: [''],
      linerThickness: ['']
    });

    this.co2CorrosionForm = this.fb.group({
      measurementDate: [''],
      co2CorrosionAllocated: [''],
      co2CorrosionActive: [''],
      useExpertPofCo2Corrosion: [''],
      expertPofCo2Corrosion: [''],
      initialDamageDateCo2Corrosion: [''],
      initialDamageMeanCo2Corrosion: [''],
      initialDamageSdCo2Corrosion: [''],
      initialDamageCovCo2Corrosion: [''],
      useExpertRateCo2Corrosion: [''],
      expertMeanCo2Corrosion: [''],
      expertSdCo2Corrosion: [''],
      expertCovCo2Corrosion: [''],
      co2H2sPressure: [''],
      co2ContentVolume: [''],
      co2Fugacity: [''],
      co2Scaling: [''],
      ph: [''],
      co2CondensationRate: [''],
      glycolWeightFraction: [''],
      co2H2sFactor: [''],
      co2InhibitorEfficiency: [''],
      waterWetting: [''],
      corrosionType: [''],
      expertLocalRateFactor: [''],
      expertUniformRateFactor: [''],
      suppressInspDateCo2Corrosion: [''],
      useExpertInspDateCo2Corrosion: [''],
      expertInspDateCo2Corrosion: [''],
      useExpertInspTaskCo2Corrosion: [''],
      expertInspTaskCo2Corrosion: [''],
      notes: ['']
    });

    this.externalCorrosionForm = this.fb.group({
      measurementDate: [''],
      externalCorrosionAllocated: [''],
      externalCorrosionActive: [''],
      useExpertPofExternalCorrosion: [''],
      expertPofExternalCorrosion: [''],
      initialDamageDateExternalCorrosion: [''],
      initialDamageMeanExternalCorrosion: [''],
      initialDamageSdExternalCorrosion: [''],
      initialDamageCovExternalCorrosion: [''],
      useExpertRateExternalCorrosion: [''],
      expertMeanExternalCorrosion: [''],
      expertSdExternalCorrosion: [''],
      expertCovExternalCorrosion: [''],
      suppressInspDateExternalCorrosion: [''],
      useExpertInspDateExternalCorrosion: [''],
      expertInspDateExternalCorrosion: [''],
      useExpertInspTaskExternalCorrosion: [''],
      expertInspTaskExternalCorrosion: [''],
      notes: ['']
    });

    this.externalSccForm = this.fb.group({
      measurementDate: [''],
      externalSccAllocated: [''],
      externalSccActive: [''],
      useExpertPofExternalScc: [''],
      expertPofExternalScc: [''],
      suppressInspDateExternalScc: [''],
      useExpertInspDateExternalScc: [''],
      expertInspDateExternalScc: [''],
      notes: ['']
    });

    this.sandErosionForm = this.fb.group({
      measurementDate: [''],
      sandErosionAllocated: [''],
      sandErosionActive: [''],
      useExpertPofSandErosion: [''],
      expertPofSandErosion: [''],
      initialDamageDateSandErosion: [''],
      initialDamageMeanSandErosion: [''],
      initialDamageSdSandErosion: [''],
      initialDamageCovSandErosion: [''],
      useExpertRateSandErosion: [''],
      expertMeanSandErosion: [''],
      expertSdSandErosion: [''],
      expertCovSandErosion: [''],
      totalMassFlow: [''],
      sandMassFlow: [''],
      gasFractionVolume: [''],
      suppressInspDateSandErosion: [''],
      useExpertInspDateSandErosion: [''],
      expertInspDateSandErosion: [''],
      useExpertInspTaskSandErosion: [''],
      expertInspTaskSandErosion: [''],
      notes: ['']
    });

    this.waterCorrosionForm = this.fb.group({
      measurementDate: [''],
      waterCorrosionAllocated: [''],
      waterCorrosionActive: [''],
      useExpertPofWaterCorrosion: [''],
      expertPofWaterCorrosion: [''],
      initialDamageDateWaterCorrosion: [''],
      initialDamageMeanWaterCorrosion: [''],
      initialDamageSdWaterCorrosion: [''],
      initialDamageCovWaterCorrosion: [''],
      useExpertRateWaterCorrosion: [''],
      expertMeanWaterCorrosion: [''],
      expertSdWaterCorrosion: [''],
      expertCovWaterCorrosion: [''],
      clConcentrationWeight: [''],
      suppressInspDateWaterCorrosion: [''],
      useExpertInspDateWaterCorrosion: [''],
      expertInspDateWaterCorrosion: [''],
      useExpertInspTaskWaterCorrosion: [''],
      expertInspTaskWaterCorrosion: [''],
      notes: ['']
    });

    this.micForm = this.fb.group({
      measurementDate: [''],
      micAllocated: [''],
      micActive: [''],
      useExpertPofMic: [''],
      expertPofMic: [''],
      suppressInspDateMic: [''],
      useExpertInspDateMic: [''],
      expertInspDateMic: [''],
      notes: ['']
    });

    this.otherDegradationForm = this.fb.group({
      measurementDate: [''],
      otherDegradationActive: [''],
      otherDegradationType: [''],
      expertPof: [''],
      expertMean: [''],
      expertSd: [''],
      expertCov: [''],
      suppressInspDateOther: [''],
      useExpertInspDateOther: [''],
      expertInspDateOther: [''],
      useExpertInspTaskOther: [''],
      expertInspTaskOther: [''],
      initialDamageDate: [''],
      initialDamageMean: [''],
      initialDamageSd: [''],
      initialDamageCov: ['']
    });
  }

  private loadDropdownData() {
    console.log('📥 Loading dropdown data for edit...');
    this.isLoading = true;
    
    forkJoin({
      assets: this.assetService.getAll(),
      partTypes: this.getPartTypes()
    }).subscribe({
      next: (data) => {
        console.log('✅ Dropdown data loaded:', {
          assets: data.assets?.length || 0,
          partTypes: data.partTypes?.length || 0
        });
        this.assets = data.assets;
        this.partTypes = data.partTypes;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading dropdown data:', error);
        this.snackBar.open('Error loading dropdown data', 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.isLoading = false;
      }
    });
  }

  private loadExistingData() {
    if (this.data && this.data.part) {
      const part = this.data.part;
      console.log('📝 Loading existing part data:', part);
      
      // Load basic part data
      this.partForm.patchValue({
        partName: part.partName,
        partDescription: part.partDescription,
        assetId: part.assetId,
        partTypeId: part.partTypeId
      });
      
      console.log('✅ Basic part data loaded into form');
      
      // Load general data if available
      if (part.partId) {
        this.loadGeneralData(part.partId);
        this.loadDesignData(part.partId);
        this.loadCo2CorrosionData(part.partId);
        this.loadExternalCorrosionData(part.partId);
        this.loadExternalSccData(part.partId);
        this.loadSandErosionData(part.partId);
        this.loadWaterCorrosionData(part.partId);
        this.loadMicData(part.partId);
        this.loadOtherDegradationData(part.partId);
      }
    }
  }

  private loadGeneralData(partId: number) {
    console.log('📥 Loading general data for part:', partId);
    
    // Check if general data exists for this part
    this.partGeneralService.getByPartId(partId).subscribe({
      next: (generalDataArray: PartGeneralDTO[]) => {
        console.log('✅ General data loaded:', generalDataArray);
        
        if (generalDataArray && generalDataArray.length > 0) {
          const generalData = generalDataArray[0]; // Take the first record
          
          // Convert date string to Date object if exists
          if (generalData.serviceStartDate) {
            generalData.serviceStartDate = new Date(generalData.serviceStartDate);
          }
          
          this.generalForm.patchValue(generalData);
          console.log('✅ General data loaded into form');
        }
      },
      error: (error) => {
        // This is expected if no general data exists yet
        console.log('ℹ️ No general data found for part (this is normal for new parts)');
      }
    });
  }

  private loadDesignData(partId: number) {
    console.log('📥 Loading design data for part:', partId);
    
    // Check if design data exists for this part
    this.partDesignService.getByPartId(partId).subscribe({
      next: (designDataArray: PartDesignDTO[]) => {
        console.log('✅ Design data loaded:', designDataArray);
        
        if (designDataArray && designDataArray.length > 0) {
          this.designData = designDataArray[0]; // Store the first record
          const designData = { ...this.designData };
          
          // Convert date strings to Date objects if they exist
          if (designData.insulationDate) {
            designData.insulationDate = new Date(designData.insulationDate);
          }
          if (designData.internalCoatingDate) {
            designData.internalCoatingDate = new Date(designData.internalCoatingDate);
          }
          if (designData.externalCoatingDate) {
            designData.externalCoatingDate = new Date(designData.externalCoatingDate);
          }
          if (designData.linerDate) {
            designData.linerDate = new Date(designData.linerDate);
          }
          
          // Patch the form with existing design data
          this.designForm.patchValue(designData);
          console.log('✅ Design data loaded into form');
        }
      },
      error: (error) => {
        // This is expected if no design data exists yet
        console.log('ℹ️ No design data found for part (this is normal for new parts)');
      }
    });
  }

  private loadCo2CorrosionData(partId: number) {
    console.log('📥 Loading CO2 corrosion data for part:', partId);
    
    // Check if CO2 corrosion data exists for this part
    this.partMeasurementCo2CorrosionService.getByPartId(partId).subscribe({
      next: (co2CorrosionDataArray: PartMeasurementCo2CorrosionDTO[]) => {
        console.log('✅ CO2 corrosion data loaded:', co2CorrosionDataArray);
        
        if (co2CorrosionDataArray && co2CorrosionDataArray.length > 0) {
          this.co2CorrosionData = co2CorrosionDataArray[0]; // Store the first record
          const co2CorrosionData = { ...this.co2CorrosionData };
          
          // Convert date strings to Date objects if they exist
          if (co2CorrosionData.measurementDate) {
            co2CorrosionData.measurementDate = new Date(co2CorrosionData.measurementDate);
          }
          if (co2CorrosionData.expertInspDateCo2Corrosion) {
            co2CorrosionData.expertInspDateCo2Corrosion = new Date(co2CorrosionData.expertInspDateCo2Corrosion);
          }
          if (co2CorrosionData.initialDamageDateCo2Corrosion) {
            co2CorrosionData.initialDamageDateCo2Corrosion = new Date(co2CorrosionData.initialDamageDateCo2Corrosion);
          }
          
          // Patch the form with existing CO2 corrosion data
          this.co2CorrosionForm.patchValue(co2CorrosionData);
          console.log('✅ CO2 corrosion data loaded into form');
        }
      },
      error: (error) => {
        // This is expected if no CO2 corrosion data exists yet
        console.log('ℹ️ No CO2 corrosion data found for part (this is normal for new parts)');
      }
    });
  }

  private loadExternalCorrosionData(partId: number) {
    console.log('📥 Loading external corrosion data for part:', partId);
    
    // Check if external corrosion data exists for this part
    this.partMeasurementExternalCorrosionService.getByPartId(partId).subscribe({
      next: (externalCorrosionDataArray: PartMeasurementExternalCorrosionDTO[]) => {
        console.log('✅ External corrosion data loaded:', externalCorrosionDataArray);
        
        if (externalCorrosionDataArray && externalCorrosionDataArray.length > 0) {
          this.externalCorrosionData = externalCorrosionDataArray[0]; // Store the first record
          const externalCorrosionData = { ...this.externalCorrosionData };
          
          // Convert date strings to Date objects if they exist
          if (externalCorrosionData.measurementDate) {
            externalCorrosionData.measurementDate = new Date(externalCorrosionData.measurementDate);
          }
          if (externalCorrosionData.expertInspDateExternalCorrosion) {
            externalCorrosionData.expertInspDateExternalCorrosion = new Date(externalCorrosionData.expertInspDateExternalCorrosion);
          }
          if (externalCorrosionData.initialDamageDateExternalCorrosion) {
            externalCorrosionData.initialDamageDateExternalCorrosion = new Date(externalCorrosionData.initialDamageDateExternalCorrosion);
          }
          
          // Patch the form with existing external corrosion data
          this.externalCorrosionForm.patchValue(externalCorrosionData);
          console.log('✅ External corrosion data loaded into form');
        }
      },
      error: (error) => {
        // This is expected if no external corrosion data exists yet
        console.log('ℹ️ No external corrosion data found for part (this is normal for new parts)');
      }
    });
  }

  private loadExternalSccData(partId: number) {
    console.log('📥 Loading external SCC data for part:', partId);
    
    // Check if external SCC data exists for this part
    this.partMeasurementExternalSccService.getByPartId(partId).subscribe({
      next: (externalSccDataArray: PartMeasurementExternalSccDTO[]) => {
        console.log('✅ External SCC data loaded:', externalSccDataArray);
        
        if (externalSccDataArray && externalSccDataArray.length > 0) {
          this.externalSccData = externalSccDataArray[0]; // Store the first record
          const externalSccData = { ...this.externalSccData };
          
          // Convert date strings to Date objects for form use
          const formData = { ...externalSccData };
          if (externalSccData.measurementDate) {
            formData.measurementDate = new Date(externalSccData.measurementDate) as any;
          }
          if (externalSccData.expertInspDateExternalScc) {
            formData.expertInspDateExternalScc = new Date(externalSccData.expertInspDateExternalScc) as any;
          }
          
          // Patch the form with existing external SCC data
          this.externalSccForm.patchValue(formData);
          console.log('✅ External SCC data loaded into form');
        }
      },
      error: (error) => {
        // This is expected if no external SCC data exists yet
        console.log('ℹ️ No external SCC data found for part (this is normal for new parts)');
      }
    });
  }

  private loadSandErosionData(partId: number) {
    console.log('📥 Loading sand erosion data for part:', partId);
    
    this.partMeasurementSandErosionService.getByPartId(partId).subscribe({
      next: (sandErosionDataArray: PartMeasurementSandErosionDTO[]) => {
        console.log('✅ Sand erosion data loaded:', sandErosionDataArray);
        
        if (sandErosionDataArray && sandErosionDataArray.length > 0) {
          this.sandErosionData = sandErosionDataArray[0];
          const formData = { ...this.sandErosionData };
          
          if (this.sandErosionData.measurementDate) {
            formData.measurementDate = new Date(this.sandErosionData.measurementDate) as any;
          }
          if (this.sandErosionData.initialDamageDateSandErosion) {
            formData.initialDamageDateSandErosion = new Date(this.sandErosionData.initialDamageDateSandErosion) as any;
          }
          if (this.sandErosionData.expertInspDateSandErosion) {
            formData.expertInspDateSandErosion = new Date(this.sandErosionData.expertInspDateSandErosion) as any;
          }
          
          this.sandErosionForm.patchValue(formData);
          console.log('✅ Sand erosion data loaded into form');
        }
      },
      error: (error) => {
        console.log('ℹ️ No sand erosion data found for part (this is normal for new parts)');
      }
    });
  }

  private loadWaterCorrosionData(partId: number) {
    console.log('📥 Loading water corrosion data for part:', partId);
    
    this.partMeasurementWaterCorrosionService.getByPartId(partId).subscribe({
      next: (waterCorrosionDataArray: PartMeasurementWaterCorrosionDTO[]) => {
        console.log('✅ Water corrosion data loaded:', waterCorrosionDataArray);
        
        if (waterCorrosionDataArray && waterCorrosionDataArray.length > 0) {
          this.waterCorrosionData = waterCorrosionDataArray[0];
          const formData = { ...this.waterCorrosionData };
          
          if (this.waterCorrosionData.measurementDate) {
            formData.measurementDate = new Date(this.waterCorrosionData.measurementDate) as any;
          }
          if (this.waterCorrosionData.initialDamageDateWaterCorrosion) {
            formData.initialDamageDateWaterCorrosion = new Date(this.waterCorrosionData.initialDamageDateWaterCorrosion) as any;
          }
          if (this.waterCorrosionData.expertInspDateWaterCorrosion) {
            formData.expertInspDateWaterCorrosion = new Date(this.waterCorrosionData.expertInspDateWaterCorrosion) as any;
          }
          
          this.waterCorrosionForm.patchValue(formData);
          console.log('✅ Water corrosion data loaded into form');
        }
      },
      error: (error) => {
        console.log('ℹ️ No water corrosion data found for part (this is normal for new parts)');
      }
    });
  }

  private loadMicData(partId: number) {
    console.log('📥 Loading MIC data for part:', partId);
    
    this.partMeasurementMicService.getByPartId(partId).subscribe({
      next: (micDataArray: PartMeasurementMicDTO[]) => {
        console.log('✅ MIC data loaded:', micDataArray);
        
        if (micDataArray && micDataArray.length > 0) {
          this.micData = micDataArray[0];
          const formData = { ...this.micData };
          
          if (this.micData.measurementDate) {
            formData.measurementDate = new Date(this.micData.measurementDate) as any;
          }
          if (this.micData.expertInspDateMic) {
            formData.expertInspDateMic = new Date(this.micData.expertInspDateMic) as any;
          }
          
          this.micForm.patchValue(formData);
          console.log('✅ MIC data loaded into form');
        }
      },
      error: (error) => {
        console.log('ℹ️ No MIC data found for part (this is normal for new parts)');
      }
    });
  }

  private loadOtherDegradationData(partId: number) {
    console.log('📥 Loading other degradation data for part:', partId);
    
    this.partMeasurementOtherDegradationService.getByPartId(partId).subscribe({
      next: (otherDegradationDataArray: PartMeasurementOtherDegradationDTO[]) => {
        console.log('✅ Other degradation data loaded:', otherDegradationDataArray);
        
        if (otherDegradationDataArray && otherDegradationDataArray.length > 0) {
          this.otherDegradationData = otherDegradationDataArray[0];
          const formData = { ...this.otherDegradationData };
          
          if (this.otherDegradationData.measurementDate) {
            formData.measurementDate = new Date(this.otherDegradationData.measurementDate) as any;
          }
          if (this.otherDegradationData.expertInspDateOther) {
            formData.expertInspDateOther = new Date(this.otherDegradationData.expertInspDateOther) as any;
          }
          if (this.otherDegradationData.initialDamageDate) {
            formData.initialDamageDate = new Date(this.otherDegradationData.initialDamageDate) as any;
          }
          
          this.otherDegradationForm.patchValue(formData);
          console.log('✅ Other degradation data loaded into form');
        }
      },
      error: (error) => {
        console.log('ℹ️ No other degradation data found for part (this is normal for new parts)');
      }
    });
  }

  private getPartTypes(): Observable<PartTypeDTO[]> {
    return this.http.get<PartTypeDTO[]>(`${environment.apiBaseUrl}/api/md/part-types`);
  }

  onSubmit() {
    console.log('💾 Edit form submission attempted');
    
    if (this.partForm.valid) {
      console.log('✅ Form is valid, preparing update data...');
      
      const partData: PartDTO = {
        partId: this.data.part.partId,
        partName: this.partForm.value.partName,
        partDescription: this.partForm.value.partDescription,
        assetId: Number(this.partForm.value.assetId),
        partTypeId: Number(this.partForm.value.partTypeId)
      };

      // Prepare general data (only include non-empty values)
      const generalData: any = {};
      Object.keys(this.generalForm.value).forEach(key => {
        const value = this.generalForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          generalData[key] = value;
        }
      });
      // Always include partId if there's any general data
      if (Object.keys(generalData).length > 0) {
        generalData.partId = this.data.part.partId;
      }
      
      // Prepare design data (only include non-empty values)
      const designData: any = {};
      Object.keys(this.designForm.value).forEach(key => {
        const value = this.designForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          designData[key] = value;
        }
      });
      // Always include partId if there's any design data
      if (Object.keys(designData).length > 0) {
        designData.partId = this.data.part.partId;
      }

      // Prepare CO2 corrosion data (only include non-empty values)
      const co2CorrosionData: any = {};
      Object.keys(this.co2CorrosionForm.value).forEach(key => {
        const value = this.co2CorrosionForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          co2CorrosionData[key] = value;
        }
      });
      // Always include partId if there's any CO2 corrosion data
      if (Object.keys(co2CorrosionData).length > 0) {
        co2CorrosionData.partId = this.data.part.partId;
      }

      // Prepare external corrosion data (only include non-empty values)
      const externalCorrosionData: any = {};
      Object.keys(this.externalCorrosionForm.value).forEach(key => {
        const value = this.externalCorrosionForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          externalCorrosionData[key] = value;
        }
      });
      // Always include partId if there's any external corrosion data
      if (Object.keys(externalCorrosionData).length > 0) {
        externalCorrosionData.partId = this.data.part.partId;
      }

      // Prepare external SCC data (only include non-empty values)
      const externalSccData: any = {};
      Object.keys(this.externalSccForm.value).forEach(key => {
        const value = this.externalSccForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          externalSccData[key] = value;
        }
      });
      // Always include partId if there's any external SCC data
      if (Object.keys(externalSccData).length > 0) {
        externalSccData.partId = this.data.part.partId;
      }

      // Prepare sand erosion data (only include non-empty values)
      const sandErosionData: any = {};
      Object.keys(this.sandErosionForm.value).forEach(key => {
        const value = this.sandErosionForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          sandErosionData[key] = value;
        }
      });
      // Always include partId if there's any sand erosion data
      if (Object.keys(sandErosionData).length > 0) {
        sandErosionData.partId = this.data.part.partId;
      }

      // Prepare water corrosion data (only include non-empty values)
      const waterCorrosionData: any = {};
      Object.keys(this.waterCorrosionForm.value).forEach(key => {
        const value = this.waterCorrosionForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          waterCorrosionData[key] = value;
        }
      });
      // Always include partId if there's any water corrosion data
      if (Object.keys(waterCorrosionData).length > 0) {
        waterCorrosionData.partId = this.data.part.partId;
      }

      // Prepare MIC data (only include non-empty values)
      const micData: any = {};
      Object.keys(this.micForm.value).forEach(key => {
        const value = this.micForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          micData[key] = value;
        }
      });
      // Always include partId if there's any MIC data
      if (Object.keys(micData).length > 0) {
        micData.partId = this.data.part.partId;
      }

      // Prepare other degradation data (only include non-empty values)
      const otherDegradationData: any = {};
      Object.keys(this.otherDegradationForm.value).forEach(key => {
        const value = this.otherDegradationForm.value[key];
        if (value !== null && value !== undefined && value !== '') {
          otherDegradationData[key] = value;
        }
      });
      // Always include partId if there's any other degradation data
      if (Object.keys(otherDegradationData).length > 0) {
        otherDegradationData.partId = this.data.part.partId;
      }
      
      console.log('📝 General form values:', this.generalForm.value);
      console.log('📝 Filtered general data (includes partId):', generalData);
      console.log('📝 Design form values:', this.designForm.value);
      console.log('📝 Filtered design data (includes partId):', designData);
      console.log('📝 CO2 corrosion form values:', this.co2CorrosionForm.value);
      console.log('📝 Filtered CO2 corrosion data (includes partId):', co2CorrosionData);
      console.log('📝 External corrosion form values:', this.externalCorrosionForm.value);
      console.log('📝 Filtered external corrosion data (includes partId):', externalCorrosionData);
      console.log('📝 External SCC form values:', this.externalSccForm.value);
      console.log('📝 Filtered external SCC data (includes partId):', externalSccData);
      console.log('📝 Sand erosion form values:', this.sandErosionForm.value);
      console.log('📝 Filtered sand erosion data (includes partId):', sandErosionData);
      console.log('📝 Water corrosion form values:', this.waterCorrosionForm.value);
      console.log('📝 Filtered water corrosion data (includes partId):', waterCorrosionData);
      console.log('📝 MIC form values:', this.micForm.value);
      console.log('📝 Filtered MIC data (includes partId):', micData);
      console.log('📝 Other degradation form values:', this.otherDegradationForm.value);
      console.log('📝 Filtered other degradation data (includes partId):', otherDegradationData);
      
      const submitData = { 
        action: 'submit', 
        data: { 
          part: partData,
          general: Object.keys(generalData).length > 0 ? generalData : null,
          design: Object.keys(designData).length > 0 ? designData : null,
          co2Corrosion: Object.keys(co2CorrosionData).length > 0 ? co2CorrosionData : null,
          externalCorrosion: Object.keys(externalCorrosionData).length > 0 ? externalCorrosionData : null,
          externalScc: Object.keys(externalSccData).length > 0 ? externalSccData : null,
          sandErosion: Object.keys(sandErosionData).length > 0 ? sandErosionData : null,
          waterCorrosion: Object.keys(waterCorrosionData).length > 0 ? waterCorrosionData : null,
          mic: Object.keys(micData).length > 0 ? micData : null,
          otherDegradation: Object.keys(otherDegradationData).length > 0 ? otherDegradationData : null
        } 
      };
      
      console.log('🚀 Closing dialog with update data:', submitData);
      this.dialogRef.close(submitData);
    } else {
      this.markFormGroupTouched();
      this.snackBar.open('Please fill in all required fields correctly', 'Close', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  private markFormGroupTouched() {
    Object.keys(this.partForm.controls).forEach(key => {
      const control = this.partForm.get(key);
      control?.markAsTouched();
    });
    
    Object.keys(this.generalForm.controls).forEach(key => {
      const control = this.generalForm.get(key);
      control?.markAsTouched();
    });
    
    Object.keys(this.designForm.controls).forEach(key => {
      const control = this.designForm.get(key);
      control?.markAsTouched();
    });

    Object.keys(this.co2CorrosionForm.controls).forEach(key => {
      const control = this.co2CorrosionForm.get(key);
      control?.markAsTouched();
    });

    Object.keys(this.externalCorrosionForm.controls).forEach(key => {
      const control = this.externalCorrosionForm.get(key);
      control?.markAsTouched();
    });

    Object.keys(this.externalSccForm.controls).forEach(key => {
      const control = this.externalSccForm.get(key);
      control?.markAsTouched();
    });

    Object.keys(this.sandErosionForm.controls).forEach(key => {
      const control = this.sandErosionForm.get(key);
      control?.markAsTouched();
    });

    Object.keys(this.waterCorrosionForm.controls).forEach(key => {
      const control = this.waterCorrosionForm.get(key);
      control?.markAsTouched();
    });

    Object.keys(this.micForm.controls).forEach(key => {
      const control = this.micForm.get(key);
      control?.markAsTouched();
    });

    Object.keys(this.otherDegradationForm.controls).forEach(key => {
      const control = this.otherDegradationForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldErrorMessage(fieldName: string): string {
    const control = this.partForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} is required`;
      }
      if (control.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
      }
      if (control.errors['maxlength']) {
        return `${this.getFieldDisplayName(fieldName)} must not exceed ${control.errors['maxlength'].requiredLength} characters`;
      }
    }
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const fieldNames: { [key: string]: string } = {
      partName: 'Part Name',
      partDescription: 'Part Description',
      assetId: 'Asset',
      partTypeId: 'Part Type'
    };
    return fieldNames[fieldName] || fieldName;
  }
}