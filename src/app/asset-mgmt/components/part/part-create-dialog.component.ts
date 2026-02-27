import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';
import { AssetService, AssetDTO } from '../../services/asset.service';
import { PartDTO } from '../../services/part.service';
import { PartMeasurementCo2CorrosionDTO } from '../../services/part-measurement-co2-corrosion.service';
import { PartMeasurementExternalCorrosionDTO } from '../../services/part-measurement-external-corrosion.service';
import { PartMeasurementExternalSccDTO } from '../../services/part-measurement-external-scc.service';
import { PartMeasurementSandErosionDTO } from '../../services/part-measurement-sand-erosion.service';
import { PartMeasurementWaterCorrosionDTO } from '../../services/part-measurement-water-corrosion.service';
import { PartMeasurementMicDTO } from '../../services/part-measurement-mic.service';
import { PartMeasurementOtherDegradationDTO } from '../../services/part-measurement-other-degradation.service';
import { PartGeneralDTO } from '../../services/part-general.service';
import { PartDesignDTO } from '../../services/part-design.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

// DTO Interfaces based on swagger
export interface PartTypeDTO {
  id: number;
  name: string;
  description: string;
}







@Component({
  selector: 'app-part-create-dialog',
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
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './part-create-dialog.component.html',
  styleUrls: ['./part-create-dialog.component.scss']
})
export class PartCreateDialogComponent implements OnInit {
  partForm!: FormGroup;
  generalForm!: FormGroup;
  designForm!: FormGroup;
  measurementForm!: FormGroup;
  externalCorrosionForm!: FormGroup;
  externalSccForm!: FormGroup;
  sandErosionForm!: FormGroup;
  waterCorrosionForm!: FormGroup;
  micForm!: FormGroup;
  otherDegradationForm!: FormGroup;
  isLoading = true;
  
  // Data arrays populated from APIs
  assets: AssetDTO[] = [];
  partTypes: PartTypeDTO[] = [];
  
  // Tab control
  selectedTabIndex = 0;
  
  // Dropdown options for measurement form
  yesNoOptions = [
    { value: 'YES', label: 'Yes' },
    { value: 'NO', label: 'No' }
  ];
  
  waterWettingOptions = [
    { value: 'Water Wet', label: 'Water Wet' },
    { value: 'Oil Wet', label: 'Oil Wet' },
    { value: 'Partially Water Wet', label: 'Partially Water Wet' }
  ];
  
  corrosionTypeOptions = [
    { value: 'Uniform', label: 'Uniform' },
    { value: 'Localized', label: 'Localized' },
    { value: 'Both', label: 'Both' }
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
    private http: HttpClient,
    public dialogRef: MatDialogRef<PartCreateDialogComponent>
  ) {}

  ngOnInit() {
    this.initializeForm();
    this.loadDropdownData();
  }

  private initializeForm() {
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
      productServiceDescription: [''],
      flowRate: [''],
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
    
    this.measurementForm = this.fb.group({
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
    this.isLoading = true;
    
    // Parallel API calls using forkJoin
    forkJoin({
      assets: this.assetService.getAll(),
      partTypes: this.getPartTypes()
    }).subscribe({
      next: (data) => {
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

  private getPartTypes(): Observable<PartTypeDTO[]> {
    return this.http.get<PartTypeDTO[]>(`${environment.apiBaseUrl}/api/md/part-types`);
  }



  onSubmit(event?: Event) {
    if (event) {
      event.preventDefault();
    }
    
    if (this.partForm.valid) {
      const partFormValue = this.partForm.value;
      const generalFormValue = this.generalForm.value;
      const designFormValue = this.designForm.value;
      const measurementFormValue = this.measurementForm.value;
      const externalCorrosionFormValue = this.externalCorrosionForm.value;
      const externalSccFormValue = this.externalSccForm.value;
      const sandErosionFormValue = this.sandErosionForm.value;
      const waterCorrosionFormValue = this.waterCorrosionForm.value;
      const micFormValue = this.micForm.value;
      const otherDegradationFormValue = this.otherDegradationForm.value;

      const partData: PartDTO = {
        partName: partFormValue.partName,
        partDescription: partFormValue.partDescription,
        assetId: Number(partFormValue.assetId),
        partTypeId: Number(partFormValue.partTypeId)
      };
      
      // Prepare all entity data (always create objects even if empty)
      
      // Always create generalData (with values if provided, empty object if not)
      const generalData: PartGeneralDTO = {
        detailedAssessment: generalFormValue.detailedAssessment || undefined,
        reference: generalFormValue.reference || undefined,
        serviceStartDate: generalFormValue.serviceStartDate || undefined,
        micDiagnosed: generalFormValue.micDiagnosed || undefined,
        micCleaning: generalFormValue.micCleaning || undefined,
        micDeallegsControlled: generalFormValue.micDeallegsControlled || undefined,
        isolatableSection: generalFormValue.isolatableSection || undefined,
        externalKey: generalFormValue.externalKey || undefined,
        productService: generalFormValue.productService || undefined,
        productServiceDescription: generalFormValue.productServiceDescription || undefined,
        flowRate: generalFormValue.flowRate ? Number(generalFormValue.flowRate) : undefined,
        minOperatingPressure: generalFormValue.minOperatingPressure ? Number(generalFormValue.minOperatingPressure) : undefined,
        maxOperatingPressure: generalFormValue.maxOperatingPressure ? Number(generalFormValue.maxOperatingPressure) : undefined,
        minActualPressure: generalFormValue.minActualPressure ? Number(generalFormValue.minActualPressure) : undefined,
        maxActualPressure: generalFormValue.maxActualPressure ? Number(generalFormValue.maxActualPressure) : undefined,
        minOperatingTemperature: generalFormValue.minOperatingTemperature ? Number(generalFormValue.minOperatingTemperature) : undefined,
        maxOperatingTemperature: generalFormValue.maxOperatingTemperature ? Number(generalFormValue.maxOperatingTemperature) : undefined,
        minActualTemperature: generalFormValue.minActualTemperature ? Number(generalFormValue.minActualTemperature) : undefined,
        maxActualTemperature: generalFormValue.maxActualTemperature ? Number(generalFormValue.maxActualTemperature) : undefined,
        waterPresent: generalFormValue.waterPresent || undefined,
        sandPresent: generalFormValue.sandPresent || undefined,
        notes: generalFormValue.notes || undefined
      };
      
      // Always create designData (with values if provided, empty object if not)
      const designData: PartDesignDTO = {
        nominalThickness: designFormValue.nominalThickness ? Number(designFormValue.nominalThickness) : undefined,
        outsideDiameter: designFormValue.outsideDiameter ? Number(designFormValue.outsideDiameter) : undefined,
        length: designFormValue.length ? Number(designFormValue.length) : undefined,
        material: designFormValue.material || undefined,
        materialDescription: designFormValue.materialDescription || undefined,
        designLife: designFormValue.designLife ? Number(designFormValue.designLife) : undefined,
        jointEfficiency: designFormValue.jointEfficiency ? Number(designFormValue.jointEfficiency) : undefined,
        minDesignPressure: designFormValue.minDesignPressure ? Number(designFormValue.minDesignPressure) : undefined,
        maxDesignPressure: designFormValue.maxDesignPressure ? Number(designFormValue.maxDesignPressure) : undefined,
        minDesignTemperature: designFormValue.minDesignTemperature ? Number(designFormValue.minDesignTemperature) : undefined,
        maxDesignTemperature: designFormValue.maxDesignTemperature ? Number(designFormValue.maxDesignTemperature) : undefined,
        insulated: designFormValue.insulated || undefined,
        insulationCondition: designFormValue.insulationCondition || undefined,
        insulationDate: designFormValue.insulationDate || undefined,
        waterRetaining: designFormValue.waterRetaining || undefined,
        internalCoating: designFormValue.internalCoating || undefined,
        internalCoatingCondition: designFormValue.internalCoatingCondition || undefined,
        internalCoatingDate: designFormValue.internalCoatingDate || undefined,
        externalCoating: designFormValue.externalCoating || undefined,
        externalCoatingCondition: designFormValue.externalCoatingCondition || undefined,
        externalCoatingDate: designFormValue.externalCoatingDate || undefined,
        coatingType: designFormValue.coatingType || undefined,
        liner: designFormValue.liner || undefined,
        linerType: designFormValue.linerType || undefined,
        linerDate: designFormValue.linerDate || undefined,
        linerCondition: designFormValue.linerCondition || undefined,
        linerMaterial: designFormValue.linerMaterial || undefined,
        linerThickness: designFormValue.linerThickness ? Number(designFormValue.linerThickness) : undefined
      };
      
      // Always create measurementData (with values if provided, empty object if not)
      const measurementData: PartMeasurementCo2CorrosionDTO = {
        measurementDate: measurementFormValue.measurementDate || undefined,
        co2CorrosionAllocated: measurementFormValue.co2CorrosionAllocated || undefined,
        co2CorrosionActive: measurementFormValue.co2CorrosionActive || undefined,
        useExpertPofCo2Corrosion: measurementFormValue.useExpertPofCo2Corrosion || undefined,
        expertPofCo2Corrosion: measurementFormValue.expertPofCo2Corrosion || undefined,
        initialDamageDateCo2Corrosion: measurementFormValue.initialDamageDateCo2Corrosion || undefined,
        initialDamageMeanCo2Corrosion: measurementFormValue.initialDamageMeanCo2Corrosion ? Number(measurementFormValue.initialDamageMeanCo2Corrosion) : undefined,
        initialDamageSdCo2Corrosion: measurementFormValue.initialDamageSdCo2Corrosion ? Number(measurementFormValue.initialDamageSdCo2Corrosion) : undefined,
        initialDamageCovCo2Corrosion: measurementFormValue.initialDamageCovCo2Corrosion ? Number(measurementFormValue.initialDamageCovCo2Corrosion) : undefined,
        useExpertRateCo2Corrosion: measurementFormValue.useExpertRateCo2Corrosion || undefined,
        expertMeanCo2Corrosion: measurementFormValue.expertMeanCo2Corrosion ? Number(measurementFormValue.expertMeanCo2Corrosion) : undefined,
        expertSdCo2Corrosion: measurementFormValue.expertSdCo2Corrosion ? Number(measurementFormValue.expertSdCo2Corrosion) : undefined,
        expertCovCo2Corrosion: measurementFormValue.expertCovCo2Corrosion ? Number(measurementFormValue.expertCovCo2Corrosion) : undefined,
        co2H2sPressure: measurementFormValue.co2H2sPressure ? Number(measurementFormValue.co2H2sPressure) : undefined,
        co2ContentVolume: measurementFormValue.co2ContentVolume ? Number(measurementFormValue.co2ContentVolume) : undefined,
        co2Fugacity: measurementFormValue.co2Fugacity ? Number(measurementFormValue.co2Fugacity) : undefined,
        co2Scaling: measurementFormValue.co2Scaling || undefined,
        ph: measurementFormValue.ph ? Number(measurementFormValue.ph) : undefined,
        co2CondensationRate: measurementFormValue.co2CondensationRate ? Number(measurementFormValue.co2CondensationRate) : undefined,
        glycolWeightFraction: measurementFormValue.glycolWeightFraction ? Number(measurementFormValue.glycolWeightFraction) : undefined,
        co2H2sFactor: measurementFormValue.co2H2sFactor ? Number(measurementFormValue.co2H2sFactor) : undefined,
        co2InhibitorEfficiency: measurementFormValue.co2InhibitorEfficiency ? Number(measurementFormValue.co2InhibitorEfficiency) : undefined,
        waterWetting: measurementFormValue.waterWetting || undefined,
        corrosionType: measurementFormValue.corrosionType || undefined,
        expertLocalRateFactor: measurementFormValue.expertLocalRateFactor ? Number(measurementFormValue.expertLocalRateFactor) : undefined,
        expertUniformRateFactor: measurementFormValue.expertUniformRateFactor ? Number(measurementFormValue.expertUniformRateFactor) : undefined,
        suppressInspDateCo2Corrosion: measurementFormValue.suppressInspDateCo2Corrosion || undefined,
        useExpertInspDateCo2Corrosion: measurementFormValue.useExpertInspDateCo2Corrosion || undefined,
        expertInspDateCo2Corrosion: measurementFormValue.expertInspDateCo2Corrosion || undefined,
        useExpertInspTaskCo2Corrosion: measurementFormValue.useExpertInspTaskCo2Corrosion || undefined,
        expertInspTaskCo2Corrosion: measurementFormValue.expertInspTaskCo2Corrosion || undefined,
        notes: measurementFormValue.notes || undefined
      };
      
      // Always create externalCorrosionData (with values if provided, empty object if not)
      const externalCorrosionData: PartMeasurementExternalCorrosionDTO = {
        measurementDate: externalCorrosionFormValue.measurementDate || undefined,
        externalCorrosionAllocated: externalCorrosionFormValue.externalCorrosionAllocated || undefined,
        externalCorrosionActive: externalCorrosionFormValue.externalCorrosionActive || undefined,
        useExpertPofExternalCorrosion: externalCorrosionFormValue.useExpertPofExternalCorrosion || undefined,
        expertPofExternalCorrosion: externalCorrosionFormValue.expertPofExternalCorrosion || undefined,
        initialDamageDateExternalCorrosion: externalCorrosionFormValue.initialDamageDateExternalCorrosion || undefined,
        initialDamageMeanExternalCorrosion: externalCorrosionFormValue.initialDamageMeanExternalCorrosion ? Number(externalCorrosionFormValue.initialDamageMeanExternalCorrosion) : undefined,
        initialDamageSdExternalCorrosion: externalCorrosionFormValue.initialDamageSdExternalCorrosion ? Number(externalCorrosionFormValue.initialDamageSdExternalCorrosion) : undefined,
        initialDamageCovExternalCorrosion: externalCorrosionFormValue.initialDamageCovExternalCorrosion ? Number(externalCorrosionFormValue.initialDamageCovExternalCorrosion) : undefined,
        useExpertRateExternalCorrosion: externalCorrosionFormValue.useExpertRateExternalCorrosion || undefined,
        expertMeanExternalCorrosion: externalCorrosionFormValue.expertMeanExternalCorrosion ? Number(externalCorrosionFormValue.expertMeanExternalCorrosion) : undefined,
        expertSdExternalCorrosion: externalCorrosionFormValue.expertSdExternalCorrosion ? Number(externalCorrosionFormValue.expertSdExternalCorrosion) : undefined,
        expertCovExternalCorrosion: externalCorrosionFormValue.expertCovExternalCorrosion ? Number(externalCorrosionFormValue.expertCovExternalCorrosion) : undefined,
        suppressInspDateExternalCorrosion: externalCorrosionFormValue.suppressInspDateExternalCorrosion || undefined,
        useExpertInspDateExternalCorrosion: externalCorrosionFormValue.useExpertInspDateExternalCorrosion || undefined,
        expertInspDateExternalCorrosion: externalCorrosionFormValue.expertInspDateExternalCorrosion || undefined,
        useExpertInspTaskExternalCorrosion: externalCorrosionFormValue.useExpertInspTaskExternalCorrosion || undefined,
        expertInspTaskExternalCorrosion: externalCorrosionFormValue.expertInspTaskExternalCorrosion || undefined,
        notes: externalCorrosionFormValue.notes || undefined
      };
      
      // Always create externalSccData (with values if provided, empty object if not)
      const externalSccData: PartMeasurementExternalSccDTO = {
        measurementDate: externalSccFormValue.measurementDate || undefined,
        externalSccAllocated: externalSccFormValue.externalSccAllocated || undefined,
        externalSccActive: externalSccFormValue.externalSccActive || undefined,
        useExpertPofExternalScc: externalSccFormValue.useExpertPofExternalScc || undefined,
        expertPofExternalScc: externalSccFormValue.expertPofExternalScc || undefined,
        suppressInspDateExternalScc: externalSccFormValue.suppressInspDateExternalScc || undefined,
        useExpertInspDateExternalScc: externalSccFormValue.useExpertInspDateExternalScc || undefined,
        expertInspDateExternalScc: externalSccFormValue.expertInspDateExternalScc || undefined,
        notes: externalSccFormValue.notes || undefined
      };
      
      // Always create sandErosionData (with values if provided, empty object if not)
      const sandErosionData: PartMeasurementSandErosionDTO = {
        measurementDate: sandErosionFormValue.measurementDate || undefined,
        sandErosionAllocated: sandErosionFormValue.sandErosionAllocated || undefined,
        sandErosionActive: sandErosionFormValue.sandErosionActive || undefined,
        useExpertPofSandErosion: sandErosionFormValue.useExpertPofSandErosion || undefined,
        expertPofSandErosion: sandErosionFormValue.expertPofSandErosion || undefined,
        initialDamageDateSandErosion: sandErosionFormValue.initialDamageDateSandErosion || undefined,
        initialDamageMeanSandErosion: sandErosionFormValue.initialDamageMeanSandErosion ? Number(sandErosionFormValue.initialDamageMeanSandErosion) : undefined,
        initialDamageSdSandErosion: sandErosionFormValue.initialDamageSdSandErosion ? Number(sandErosionFormValue.initialDamageSdSandErosion) : undefined,
        initialDamageCovSandErosion: sandErosionFormValue.initialDamageCovSandErosion ? Number(sandErosionFormValue.initialDamageCovSandErosion) : undefined,
        useExpertRateSandErosion: sandErosionFormValue.useExpertRateSandErosion || undefined,
        expertMeanSandErosion: sandErosionFormValue.expertMeanSandErosion ? Number(sandErosionFormValue.expertMeanSandErosion) : undefined,
        expertSdSandErosion: sandErosionFormValue.expertSdSandErosion ? Number(sandErosionFormValue.expertSdSandErosion) : undefined,
        expertCovSandErosion: sandErosionFormValue.expertCovSandErosion ? Number(sandErosionFormValue.expertCovSandErosion) : undefined,
        totalMassFlow: sandErosionFormValue.totalMassFlow ? Number(sandErosionFormValue.totalMassFlow) : undefined,
        sandMassFlow: sandErosionFormValue.sandMassFlow ? Number(sandErosionFormValue.sandMassFlow) : undefined,
        gasFractionVolume: sandErosionFormValue.gasFractionVolume ? Number(sandErosionFormValue.gasFractionVolume) : undefined,
        suppressInspDateSandErosion: sandErosionFormValue.suppressInspDateSandErosion || undefined,
        useExpertInspDateSandErosion: sandErosionFormValue.useExpertInspDateSandErosion || undefined,
        expertInspDateSandErosion: sandErosionFormValue.expertInspDateSandErosion || undefined,
        useExpertInspTaskSandErosion: sandErosionFormValue.useExpertInspTaskSandErosion || undefined,
        expertInspTaskSandErosion: sandErosionFormValue.expertInspTaskSandErosion || undefined,
        notes: sandErosionFormValue.notes || undefined
      };
      
      // Always create waterCorrosionData (with values if provided, empty object if not)
      const waterCorrosionData: PartMeasurementWaterCorrosionDTO = {
        measurementDate: waterCorrosionFormValue.measurementDate || undefined,
        waterCorrosionAllocated: waterCorrosionFormValue.waterCorrosionAllocated || undefined,
        waterCorrosionActive: waterCorrosionFormValue.waterCorrosionActive || undefined,
        useExpertPofWaterCorrosion: waterCorrosionFormValue.useExpertPofWaterCorrosion || undefined,
        expertPofWaterCorrosion: waterCorrosionFormValue.expertPofWaterCorrosion || undefined,
        initialDamageDateWaterCorrosion: waterCorrosionFormValue.initialDamageDateWaterCorrosion || undefined,
        initialDamageMeanWaterCorrosion: waterCorrosionFormValue.initialDamageMeanWaterCorrosion ? Number(waterCorrosionFormValue.initialDamageMeanWaterCorrosion) : undefined,
        initialDamageSdWaterCorrosion: waterCorrosionFormValue.initialDamageSdWaterCorrosion ? Number(waterCorrosionFormValue.initialDamageSdWaterCorrosion) : undefined,
        initialDamageCovWaterCorrosion: waterCorrosionFormValue.initialDamageCovWaterCorrosion ? Number(waterCorrosionFormValue.initialDamageCovWaterCorrosion) : undefined,
        useExpertRateWaterCorrosion: waterCorrosionFormValue.useExpertRateWaterCorrosion || undefined,
        expertMeanWaterCorrosion: waterCorrosionFormValue.expertMeanWaterCorrosion ? Number(waterCorrosionFormValue.expertMeanWaterCorrosion) : undefined,
        expertSdWaterCorrosion: waterCorrosionFormValue.expertSdWaterCorrosion ? Number(waterCorrosionFormValue.expertSdWaterCorrosion) : undefined,
        expertCovWaterCorrosion: waterCorrosionFormValue.expertCovWaterCorrosion ? Number(waterCorrosionFormValue.expertCovWaterCorrosion) : undefined,
        clConcentrationWeight: waterCorrosionFormValue.clConcentrationWeight ? Number(waterCorrosionFormValue.clConcentrationWeight) : undefined,
        suppressInspDateWaterCorrosion: waterCorrosionFormValue.suppressInspDateWaterCorrosion || undefined,
        useExpertInspDateWaterCorrosion: waterCorrosionFormValue.useExpertInspDateWaterCorrosion || undefined,
        expertInspDateWaterCorrosion: waterCorrosionFormValue.expertInspDateWaterCorrosion || undefined,
        useExpertInspTaskWaterCorrosion: waterCorrosionFormValue.useExpertInspTaskWaterCorrosion || undefined,
        expertInspTaskWaterCorrosion: waterCorrosionFormValue.expertInspTaskWaterCorrosion || undefined,
        notes: waterCorrosionFormValue.notes || undefined
      };
      
      // Always create micData (with values if provided, empty object if not)
      const micData: PartMeasurementMicDTO = {
        measurementDate: micFormValue.measurementDate || undefined,
        micAllocated: micFormValue.micAllocated || undefined,
        micActive: micFormValue.micActive || undefined,
        useExpertPofMic: micFormValue.useExpertPofMic || undefined,
        expertPofMic: micFormValue.expertPofMic || undefined,
        suppressInspDateMic: micFormValue.suppressInspDateMic || undefined,
        useExpertInspDateMic: micFormValue.useExpertInspDateMic || undefined,
        expertInspDateMic: micFormValue.expertInspDateMic || undefined,
        notes: micFormValue.notes || undefined
      };
      
      // Always create otherDegradationData (with values if provided, empty object if not)
      const otherDegradationData: PartMeasurementOtherDegradationDTO = {
        measurementDate: otherDegradationFormValue.measurementDate || undefined,
        otherDegradationActive: otherDegradationFormValue.otherDegradationActive || undefined,
        otherDegradationType: otherDegradationFormValue.otherDegradationType || undefined,
        expertPof: otherDegradationFormValue.expertPof || undefined,
        expertMean: otherDegradationFormValue.expertMean ? Number(otherDegradationFormValue.expertMean) : undefined,
        expertSd: otherDegradationFormValue.expertSd ? Number(otherDegradationFormValue.expertSd) : undefined,
        expertCov: otherDegradationFormValue.expertCov ? Number(otherDegradationFormValue.expertCov) : undefined,
        suppressInspDateOther: otherDegradationFormValue.suppressInspDateOther || undefined,
        useExpertInspDateOther: otherDegradationFormValue.useExpertInspDateOther || undefined,
        expertInspDateOther: otherDegradationFormValue.expertInspDateOther || undefined,
        useExpertInspTaskOther: otherDegradationFormValue.useExpertInspTaskOther || undefined,
        expertInspTaskOther: otherDegradationFormValue.expertInspTaskOther || undefined,
        initialDamageDate: otherDegradationFormValue.initialDamageDate || undefined,
        initialDamageMean: otherDegradationFormValue.initialDamageMean ? Number(otherDegradationFormValue.initialDamageMean) : undefined,
        initialDamageSd: otherDegradationFormValue.initialDamageSd ? Number(otherDegradationFormValue.initialDamageSd) : undefined,
        initialDamageCov: otherDegradationFormValue.initialDamageCov ? Number(otherDegradationFormValue.initialDamageCov) : undefined
      };
      
      const submitData = { 
        action: 'submit', 
        data: { 
          part: partData,
          general: generalData,
          design: designData,
          measurement: measurementData,
          externalCorrosion: externalCorrosionData,
          externalScc: externalSccData,
          sandErosion: sandErosionData,
          waterCorrosion: waterCorrosionData,
          mic: micData,
          otherDegradation: otherDegradationData 
        } 
      };
      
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

  onButtonClick(event: Event) {
    if (!this.partForm) {
      return;
    }
    
    if (this.partForm.invalid) {
      // Force mark all fields as touched to show validation errors
      this.markFormGroupTouched();
      return;
    }
    
    this.onSubmit(event);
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
    Object.keys(this.measurementForm.controls).forEach(key => {
      const control = this.measurementForm.get(key);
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

  // Helper methods for validation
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
      if (control.errors['min']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${control.errors['min'].min}`;
      }
      if (control.errors['max']) {
        return `${this.getFieldDisplayName(fieldName)} must not exceed ${control.errors['max'].max}`;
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
