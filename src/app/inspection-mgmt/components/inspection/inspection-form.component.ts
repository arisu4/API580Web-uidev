/**
 * Inspection Form
 * 
 * Change History
 * ==============
 * 27 Dec, 2025: Converted this to orchestrator component
 * 25 Dec, 2025: Support for different form types: GVI, PT,...
 */
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, ParamMap, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, Validators, FormControl, ReactiveFormsModule } from '@angular/forms';

import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


import { lastValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { AnomalyFormComponent } from './forms/elements/anomaly-form.component';
import { InspectionAttachmentsComponent } from './forms/elements/inspection-attachments.component';
import { ReportUploadComponent } from './forms/elements/report-upload.component';
import { RejectionDialogComponent, DialogData, RejectionData } from './workflow/rejection-dialog.component';

import {UTMeasurementsComponent} from './forms/elements/ut-measurements.component';
import {PTMeasurementsComponent} from './forms/elements/pt-measurements.component';
import {RTMeasurementsComponent} from './forms/elements/rt-measurements.component';

import { InspectionTaskStatus, BaseInspectionReport, UploadedFile, InspectionData,
	RTInspectionReport, UTInspectionReport, PTInspectionReport, VisualInspectionReport } 
   from '../../../core/model/inspection';
   
import { InspectionService} from '../../services/inspection.service';
import { Util } from '../../../core/services/util';

interface FlawSizingControls {
  measurementType: FormControl<string>;
  measurementValue: FormControl<number | null>;
}

// Anomaly is common for all forms
export interface InspectionAnomalyControls {
  anomalyId: FormControl<number>;
  description: FormControl<string>;
  anomalyType: FormControl<string>;
  //location: FormControl<string>;
  severity: FormControl<string>;
  //damageMechanism: FormControl<string>;
  recommendedAction: FormControl<string>;
  status: FormControl<string>;
  //flawSizing: FormArray<FormGroup<FlawSizingControls>>; 
}

@Component({
  selector: 'inspection-selector',
  templateUrl: './inspection-form.component.html',
  styleUrls: ['./inspection-form.component.scss'],
  imports : [CommonModule, RouterLink,
			ReactiveFormsModule,
			MatButtonModule,
			MatFormFieldModule,
	    	MatSnackBarModule,
			MatTabsModule,
		    MatInputModule,
		    MatDatepickerModule,
		    MatNativeDateModule,
		    MatSelectModule,
		    MatCheckboxModule,
			MatListModule,
			MatIconModule,
			MatProgressSpinnerModule,
			InspectionAttachmentsComponent,
			ReportUploadComponent,
			UTMeasurementsComponent,
			PTMeasurementsComponent,
			RTMeasurementsComponent
  ]
})
export class InspectionFormSelectorComponent implements OnInit, OnDestroy {
  loading = false;

  action = 'VIEW';
  inspectionId: string | null = null;
  
  partName : string = '';
  inspectionMethodType: string = '';
  
  isViewMode = true;

  // You would typically set this based on user selection or loaded data.
  inspectionType: string = '';
  private routeSubscription!: Subscription; 
  
  inspectionCategory: string = '';
  
  inspectionData? : any;
  inspectionReport? : BaseInspectionReport;
  filesToUpload: File[] = [];
  uploadedFiles: UploadedFile[] = [];
  
  inspectionForm!: FormGroup;

  snackBar = inject(MatSnackBar);
  inspectionService = inject(InspectionService);
  dialog = inject(MatDialog);
  
  thicknessReadings! : FormArray;
  rtReadings! : FormArray;
  ptIndications! : FormArray;
  
  severityOptions: string[] = ['Critical', 'High', 'Medium', 'Low'];
  anomalyTypeOptions: string[] = ['Crack', 'Lack of Fusion', 'Slag Inclusion', 'Porosity', 'Wall Thinning'];

  urgencyOptions = ['Immediate action required', 'Schedule for next outage', 'Monitor', 'No action required'];
  actionOptions = ['Repair', 'Replace', 'Further non-destructive testing (NDT)', 'Re-rate', 'Immediate action required'];
  
  constructor(protected fb: FormBuilder,
			  private route: ActivatedRoute, 
			  private router: Router) { }  
  
  ngOnInit(): void {
	  this.inspectionId = this.route.snapshot.paramMap.get('id');
	  this.initForm();
	
	  if (this.inspectionId) {	
		let type = this.route.snapshot.paramMap.get('formType');
		if(type) {
			this.inspectionType = type;
			console.log('Current formType from route:', this.inspectionType);
			this.inspectionCategory = this.getInspectionCategory(this.inspectionType);
		} else {
			console.error("Inspection type is required for form selection...");
		}
		
	  	this.route.queryParamMap.subscribe((params: ParamMap) => {
	  		let action = params.get('action');
	  		if(action) {
	  			this.action = action;
	  		}
	  		this.fetchInspectionData(this.inspectionId!);
	
	  		if (this.action == 'VIEW' || this.action == 'REVIEW') {
	  			this.isViewMode = true;
	  		  	this.inspectionForm.disable();
	  		} else {
	  			this.isViewMode = false;
	  		}
	  	});
	  }
  }//end ngOnInit()
  
  initForm(): void {
	this.inspectionForm = this.fb.group({
	  status: [{ value: '', disabled: true }, Validators.required],
	  notes: [{value: '', disabled: true}],
	  partCondition: [''],
	  defectDescription: [''],
	  defectLocation: [''],
	  defectSize: [''],
	  defectMethod: [''],
	  minWallThickness: [null],
	  originalWallThickness: [null],
	  corrosionRate: [null],
	  serviceFluid: [''],
	  urgency: [''],
	  actions: this.fb.array([]),
	  nextInspectionInterval: [''],
	  
	  reportNumber: this.fb.control('', { nonNullable: true, validators: Validators.required }),
	  inspectionDate: this.fb.control<Date | null>(new Date(), { validators: Validators.required }),
	  inspectorName: this.fb.control('', { nonNullable: true, validators: Validators.required }),
	  drawingReference: this.fb.control('', { nonNullable: true }),
	  findings: this.fb.control('', { nonNullable: true }),
	  recommendations: this.fb.control('', { nonNullable: true }),
	  remedialActionsTaken: this.fb.control('', { nonNullable: true }),
	  nextRecommendedDueDate: this.fb.control<Date | null>(null),
	  intervalBasis: this.fb.control('', { nonNullable: true }),
	  anomalies: this.fb.array<FormGroup<InspectionAnomalyControls>>([]),
	  
	  //Reading for RT, UT, PT
	  thicknessReadings: this.fb.array([]),
	  ptIndications: this.fb.array([])  
	});
  }
  
  	
  cancel() {
	this.router.navigate(['/inspector-dashboard']);
  }
	
  isSubmitButtonEnabled(): boolean {	    
	return this.inspectionForm.valid && !this.inspectionForm.pending;
  }
	
  ngOnDestroy(): void {
      if (this.routeSubscription) {
        this.routeSubscription.unsubscribe();
      }
  }
  
  //Load Inspection data for user  
  async fetchInspectionData(id : string) {
    this.loading = true;

    //Get current logged-in user
    let user = 'TBD';

    try {
  	    this.inspectionData = await lastValueFrom(this.inspectionService.getInspectionDetails(id));
  		if(this.inspectionData) {
        	this.populateFormWithInspectionData(this.inspectionData);
  		
  		if(this.inspectionData.inspectionStatus != InspectionTaskStatus.Pending ) {
  			let report = await lastValueFrom(this.inspectionService.getInspectionReportByLineItem(
  								this.inspectionData.lineItemId));
  			if(report) {
  				this.inspectionReport = report;
  				//alert(JSON.stringify(this.inspectionReport));					
  				if(this.inspectionReport) {
  					// Get uploaded files						
  					this.uploadedFiles = await lastValueFrom(this.inspectionService.getUploadedFilesForReport(
  										this.inspectionReport.inspectionReportId));
  					//alert(fileList.length + " files found for report " + this.inspectionReport.inspectionReportId);
  					
  					// Now populate the form
  					this.populateFormWithReportData(this.inspectionReport);
  				}
  			}				
  		}//end for completed forms
  		
  		if (this.isViewMode) {
  		  this.inspectionForm.disable();
  		}
  	}
    } catch (error) {
      console.error('Error loading inspection data:', error);
      this.snackBar.open('Error loading inspection data.', 'Close', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
    } finally {
        this.loading = false;
    }
  }//end load inspection data
  
  private getInspectionCategory(type: string): string {
    if (!type) {
      return '<Unknown>';
    }

    // Use startsWith() for pattern matching
    if (type.startsWith('UT')) {
      return 'UT';
    }
    if (type.startsWith('RT')) {
      return 'RT';
    }
    
    if (type.startsWith('PT')) {
    	return 'PT';
    }
  		
    if (type.startsWith('GVI') || type.startsWith('CVI') || type.startsWith('Visual')) {
      return 'Visual';
    }
    
    // Catch-all for any other case
    return '<Unknown>';
  }//end getInspectionCategorY()


  // Method to populate the form with inspection plan data
  private populateFormWithInspectionData(data: any): void {
  	this.partName = data.partName;
  	this.inspectionMethodType = data.inspectionType;
    this.inspectionForm.patchValue({
    	reportNumber: this.generateReportNumber(data),	
     	date: data.scheduledDate,
      	inspectionMethodType: data.inspectionType,
    });
  }

  // Method to populate the form with report data
  private populateFormWithReportData(data: BaseInspectionReport): void {
  	// You can set disabled controls using setValue
      this.inspectionForm.patchValue({
  		reportNumber: data.reportNumber,
  		inspectorName: data.inspectorName,
  	  	findings: data.findings,
		recommendations: data.recommendations,
  		inspectionDate: data.inspectionDate,
  		drawingReference: data.drawingReference
      });
    
	  // 2. Clear and Populate Anomalies FormArray
	  const anomaliesArray = this.anomalies; // uses your 'get anomalies()' getter
	  anomaliesArray.clear();

	  if (data.inspectionDataList) {
	    data.inspectionDataList.forEach(item => {
	      // Check if this specific data item contains anomalies
	      if (item.anomalies && item.anomalies.length > 0) {
	        item.anomalies.forEach(anomaly => {
	          const group = this.createAnomalyGroup();
	          group.patchValue(anomaly);
	          anomaliesArray.push(group);
	        });
	      }
	    });
	  }
    //this.loadFormData(data);
  }

  protected loadFormData(reportData: BaseInspectionReport) {
  // Derived classes need to override this
  }

  // Method to handle form submission
  async onSubmit() {
     if (this.inspectionForm.valid) {
       // alert('Form Submitted!' + JSON.stringify(this.inspectionForm.value));
       //Submit the data to Backend
     const formValue = this.inspectionForm.getRawValue();
     const methodType: string = this.inspectionMethodType;	   
     let formData = this.getFormData(methodType, formValue);
     
     try {
  		this.loading = true;
  		let reportData = this.mapToReportData(formData);
     		await lastValueFrom(this.inspectionService.submitInspectionData(reportData));
  		
  		this.snackBar.open('Inspection report submitted successfully! ✅', 'Close', { 
  		    duration: 5000,
  		    horizontalPosition: 'center',
  		    verticalPosition: 'top'
  		});
  		
  		this.router.navigate(['/inspector-dashboard']);

     } catch (error) {
       	console.error('Error submitting inspection report:', error);
       	this.snackBar.open('Error submitting inspection report.', 'Close', {
         	duration: 5000,
         	horizontalPosition: 'center',
         	verticalPosition: 'top'
       });
     } finally {
       	this.loading = false;
     }
     }
  }//end onSubmit()
  
  handleFilesDropped(files: FileList): void {
    const fileArray = Array.from(files);
    fileArray.forEach(file => {
      this.filesToUpload.push(file);
    });
  }

  onFileSelected(event: Event): void {
    const element = event.currentTarget as HTMLInputElement;
    let fileList: FileList | null = element.files;
    if (fileList) {
      for (let i = 0; i < fileList.length; i++) {
        this.filesToUpload.push(fileList[i]);
      }
    }
    // Clear the input value so the same file can be selected again if removed
    element.value = ''; 
  }

  removeFile(index: number): void {
    this.filesToUpload.splice(index, 1);
  }


  mapToReportData(formReportData : any) : FormData | null {
	  const inspectionDateObject = new Date(formReportData.inspectionDate);
	
	  if (isNaN(inspectionDateObject.getTime())) {
	      console.error("The date from the Material Date Picker is invalid:", formReportData.inspectionDate);
	      // Throw an error or handle UI feedback here to prevent the crash.
	      throw new Error("Invalid inspection date format received from form.");
	  }
	
	  const isoLocalDateString: string = inspectionDateObject.toISOString().substring(0, 10); 
	  const nextRecommendedDate = new Date(inspectionDateObject);
	  nextRecommendedDate.setDate(inspectionDateObject.getDate() + 30);
	  const nextRecommendedDueDateString: string = nextRecommendedDate.toISOString().substring(0, 10);
	
	  //alert("Form data:" + JSON.stringify(formReportData));
	
	  const formData = new FormData();
	
	  if(this.inspectionId) {
	  	//Assumption: User is already logged in
	  	let user = localStorage.getItem('currentUser');
	  	let userId = ''; 
	  	if(user) {
	  		let userObj = JSON.parse(user);
	  		userId = userObj.username;
	  	}
	  	let reportData : BaseInspectionReport = {
	  		inspectionReportId : 0,  // For new report
	  		reportNumber : formReportData.reportNumber,
	  		lineItemId : parseInt(this.inspectionId),
	  		//status: formReportData.status,
	  		inspectorName: formReportData.inspectorName,
	  		inspectorId: userId,
	  		inspectionDate: isoLocalDateString,
	  		inspectionMethodType: this.inspectionMethodType,
	  		drawingReference : formReportData.drawingReference,
	  		findings: formReportData.findings,
			recommendations: formReportData.recommendations,
	  		
	  		remedialActionsTaken: '',
	  		nextRecommendedDueDate: nextRecommendedDueDateString,
	  		inspectionDataList : this.getInspectionDataList(formReportData),
	  	};
	  							
	  	formData.append('reportData', JSON.stringify(reportData));
	  	
	  	// Append uploaded files
	  	this.filesToUpload.forEach(file => {
	  	  // 'files' is the key the Java backend will expect for the files
	  	  formData.append('files', file, file.name); 
	  	});
	  	
		return formData;
  }//end if(inspectionData)

  return null;

  }//end mapToReportData()
    
  //Approve report
  async approve() {
    try {
    	this.loading = true;
  		let userId = 'admin'; //TBD read from localStorage
    	await lastValueFrom(this.inspectionService.approveReport(this.inspectionId, userId));
    	
    	this.snackBar.open('Inspection report approved successfully! ✅', 'Close', { 
    	    duration: 5000,
    	    horizontalPosition: 'center',
    	    verticalPosition: 'top'
    	});
  	
  		this.router.navigate(['/approver-dashboard']);

    } catch (error) {
      	console.error('Error approving inspection report:', error);
      	this.snackBar.open('Error approving inspection report.', 'Close', {
        	duration: 5000,
        	horizontalPosition: 'center',
        	verticalPosition: 'top'
      });
    } finally {
      	this.loading = false;
    }
  }//end approve()

  //Save report as in progress
  async save() {
   const formValue = this.inspectionForm.getRawValue();
   const methodType: string = this.inspectionMethodType;	   
   let formData = this.getFormData(methodType, formValue);

     try {
  		this.loading = true;
  		let reportData = this.mapToReportData(formData);
     	await lastValueFrom(this.inspectionService.submitInspectionData(reportData, true));
  		
  		this.snackBar.open('Inspection report saved successfully! ✅', 'Close', { 
  		    duration: 5000,
  		    horizontalPosition: 'center',
  		    verticalPosition: 'top'
  		});
  		
  		this.router.navigate(['/inspector-dashboard']);

     } catch (error : any) {
       	console.error('Error saving inspection report:', error);
  		this.processError(error, "Error saving inspection report");
     } finally {
       	this.loading = false;
     }
  }//end save()


  //Show rejection dialog
  reject() {
    const dialogRef = this.dialog.open(RejectionDialogComponent, {
      width: '400px',
      data: { } as DialogData
    });

    // Handle the result when the dialog closes
    dialogRef.afterClosed().subscribe((result: RejectionData | undefined) => {
      if (result) {
        // Only proceed if result (RejectionData) is returned (user clicked Reject)
        this.processRejection(result);
      } else {
        console.log('Rejection cancelled.');
      }
    });
  }//end reject()

  //Reject report
  async processRejection(rejectionData : RejectionData) {
    try {
    	this.loading = true;
  		let userId = 'admin';
  		let notes = rejectionData.notes? rejectionData.notes : '';
    	await lastValueFrom(this.inspectionService.rejectReport(this.inspectionId, 
  			userId, 
  			rejectionData.rejectionReason,
  			notes));
    	
    	this.snackBar.open('Inspection report rejected successfully! ✅', 'Close', { 
    	    duration: 5000,
    	    horizontalPosition: 'center',
    	    verticalPosition: 'top'
    	});
  	
  		this.router.navigate(['/approver-dashboard']);

    } catch (error) {
      	console.error('Error rejecting inspection report:', error);
      	this.snackBar.open('Error reject inspection report.', 'Close', {
        	duration: 5000,
        	horizontalPosition: 'center',
        	verticalPosition: 'top'
      	});
    } finally {
      	this.loading = false;
    }
  }//end reject()


  generateReportNumber(data : any) {
  	return 'R-' + data.partId + '-' + data.lineItemId;
  }

  isFormEnabled(): boolean {
  	return this.inspectionForm.valid && !this.inspectionForm.pending;
  }

  // Get form data - for save() and submit()
  private getFormData(methodType: string, formValue: any) {
	  let baseData: BaseInspectionReport | null = null;
	  let formData: BaseInspectionReport | null = null;
	
	  if(methodType.startsWith('UT')) {
	  	baseData = (this.inspectionData || {}) as UTInspectionReport;
	  	formData = Object.assign(baseData!, formValue) as UTInspectionReport;
	  } else if (methodType.startsWith('RT')) {
	  	baseData = (this.inspectionData || {}) as RTInspectionReport;
	  	formData = Object.assign(baseData!, formValue) as RTInspectionReport;
	  } else if (methodType.startsWith('PT')) {
	  	baseData = (this.inspectionData || {}) as PTInspectionReport;
	  	formData = Object.assign(baseData!, formValue) as PTInspectionReport;
	  } else if (methodType.startsWith('CVI') || methodType.startsWith("GVI")) {
	  	baseData = (this.inspectionData || {}) as VisualInspectionReport;
	  	formData = Object.assign(baseData!, formValue) as VisualInspectionReport;
	  } else {
	  	alert("Invalid method type:" + methodType);
	  }
	
	  return formData;
  }//end getFormData()

  //
  // Form InspectionDataList object for backend
  //
  private getInspectionDataList(formData: any): InspectionData[] {
    const inspectionDataList: InspectionData[] = [];

    // 1. Process UT/RT/Thickness Measurements
    if (formData.thicknessReadings) {
      formData.thicknessReadings.forEach((row: any) => {
        const isRT = row.measurementType === 'RT-Density';

        // --- NEW CONVERSION LAYER ---
        // Rebuild the Map object from the UI's FormArray
        const flattenedReadings: { [key: string]: any } = {};
        if (Array.isArray(row.measurementReadings)) {
          row.measurementReadings.forEach((m: any) => {
            if (m.label) {
              // Keep the key consistent with your DB (e.g., "0" instead of "0°")
              const key = m.label.replace('°', '').trim();
              flattenedReadings[key] = m.value;
            }
          });
        } else {
          // If it's already an object (e.g. RT data), use as is
          Object.assign(flattenedReadings, row.measurementReadings);
        }
        // ----------------------------

        inspectionDataList.push({
          inspectionDataId: row.inspectionDataId || 0,
          cmlId: row.cmlId || 0,
          cmlTag: row.cmlTag,
          feature: row.feature || '',      // Added
          remarks: row.remarks || '',      // Added
          measurementType: isRT ? 'RT-Density' : (row.measurementType || 'Thickness'),
          measurementUnit: isRT ? 'H&D' : (row.measurementUnit || 'in'),
          
          // Use the converted flattened object
          measurementReadings: flattenedReadings, 
          
          scanCoveragePercent: row.scanCoveragePercent || 0,
          anomalies: row.anomalies || []   // Restored original structure
        });
      });
    }

    // 2. Process PT Indications (Surface findings)
    if (formData.ptIndications) {
      formData.ptIndications.forEach((ind: any) => {
        inspectionDataList.push({
          inspectionDataId: ind.inspectionDataId || 0,
          cmlId: 0,
          cmlTag: ind.cmlTag,
          feature: 'Surface Indication',
          measurementType: 'PT-Indication',
          measurementUnit: 'mm',
          measurementReadings: {
            type: ind.indicationType,
            length: ind.length,
            width: ind.width,
            evaluation: ind.evaluation
          },
          remarks: ind.remarks || '',
          scanCoveragePercent: 100,
          anomalies: []
        });
      });
    }

    // 3. Process Decoupled Global Anomalies
    if (formData.anomalies) {
      formData.anomalies.forEach((anomaly: any) => {
        inspectionDataList.push({
          inspectionDataId: 0,
          cmlId: 0,
          cmlTag: 'REPORT-ANOMALY',
          measurementType: 'FINDING',
          measurementUnit: 'N/A',
          measurementReadings: {}, 
          scanCoveragePercent: 0,
          anomalies: [anomaly] 
        });
      });
    }

    return inspectionDataList;
  }//end getInspectionDataList

  /**
   * Common error handler for API and Runtime errors
   * @param err The error object from catch
   * @param context A friendly prefix (e.g., 'Error saving report')
   */
  private processError(err: unknown, context: string): void {
    console.error(`${context}:`, err);

    let message = 'An unexpected error occurred.';

    if (err instanceof HttpErrorResponse) {
      // Case A: The backend returned a specialized error message
      if (typeof err.error === 'string') {
        message = err.error;
      } 
      // Case B: The backend returned a JSON error object (e.g. Spring Boot default error)
      else if (err.error && err.error.message) {
        message = err.error.message;
      } 
      // Case C: Network error or server is down
      else {
        message = `Server unreachable (${err.statusText})`;
      }
    } else if (err instanceof Error) {
      // Case D: Local JavaScript/Logic error
      message = err.message;
    }

    this.snackBar.open(`${context}: ${message}`, 'Close', {
      duration: 10000,
      panelClass: ['error-snackbar'],
      horizontalPosition: 'center',
      verticalPosition: 'top'
    });
  }//end processError()

  get anomalies(): FormArray<FormGroup<InspectionAnomalyControls>> {
    return this.inspectionForm.get('anomalies') as FormArray<FormGroup<InspectionAnomalyControls>>;
  }

  createAnomalyGroup(): FormGroup<InspectionAnomalyControls> {
    return this.fb.group<InspectionAnomalyControls>({
      anomalyId: this.fb.control(-1, { nonNullable: true, validators: Validators.required }),
      description: this.fb.control('', { nonNullable: true, validators: Validators.required }),
      anomalyType: this.fb.control('Slag Inclusion', { nonNullable: true, validators: Validators.required }),
      //location: this.fb.control('', { nonNullable: true }),
      severity: this.fb.control('Medium', { nonNullable: true, validators: Validators.required }),
      //damageMechanism: this.fb.control('Mechanical Fatigue', { nonNullable: true }),
      recommendedAction: this.fb.control('FFS Required', { nonNullable: true }),
      status: this.fb.control('Open', { nonNullable: true })
      //flawSizing: this.fb.array<FormGroup<FlawSizingControls>>([this.createFlawSizingGroup()]) 
    });
  }

  createFlawSizingGroup(): FormGroup<FlawSizingControls> {
    return this.fb.group<FlawSizingControls>({
      measurementType: this.fb.control('Flaw Length', { nonNullable: true, validators: Validators.required }),
      measurementValue: this.fb.control<number | null>(null, [Validators.min(0)]),
    });
  }

  openAnomalyDialog(anomalyGroup?: FormGroup<InspectionAnomalyControls>, index?: number): void {
    const isEdit = !!anomalyGroup;
    const dialogRef = this.dialog.open(AnomalyFormComponent, {
      width: '800px',
      data: { 
          anomaly: isEdit ? anomalyGroup?.value : this.createAnomalyGroup().value,
          isViewMode: this.isViewMode,
          severityOptions: this.severityOptions,
          anomalyTypeOptions: this.anomalyTypeOptions
      } 
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (isEdit && index !== undefined) {
            this.anomalies.at(index).patchValue(result.anomalyData);
        } else {
            const group = this.createAnomalyGroup();
            group.patchValue(result.anomalyData);
            this.anomalies.push(group);
        }
      }
    });
  }//end openAnomalyDialog()

  // This method is triggered when the child component calls .emit()
  handleParsedData(data: BaseInspectionReport): void {
      console.log('Data received from child:', data);
    
    //Set base data
    const inspectionDateObject = Util.convertDate(data.inspectionDate);
    const nextDueDateObject = Util.convertDate(data.nextRecommendedDueDate);

    this.inspectionForm.patchValue({
        reportNumber: data.reportNumber,
        inspectorName: data.inspectorName,
        findings: data.findings || '',
		recommendations: data.recommendations || '',
        inspectionDate: inspectionDateObject,
        nextRecommendedDueDate: nextDueDateObject,
        drawingReference: data.drawingReference
    });
	
	this.inspectionReport = data;
    
    //Let indidividual forms populate their own data
    this.loadFormData(data);	  
  }//end handleParseData()

  onActionChange(action: string, isChecked: boolean) {
    // This method handles adding/removing selected actions from the form array.
    const actionsFormArray = this.inspectionForm.get('actions') as FormArray;
    if (isChecked) {
      actionsFormArray.push(new FormControl(action));
    } else {
      const index = actionsFormArray.controls.findIndex(x => x.value === action);
      actionsFormArray.removeAt(index);
    }
  }
  
  addAnomaly(): void {
    this.anomalies.push(this.createAnomalyGroup());
  }

  removeAnomaly(index: number): void {
    this.anomalies.removeAt(index);
  }

}//end InspectionFormComponent