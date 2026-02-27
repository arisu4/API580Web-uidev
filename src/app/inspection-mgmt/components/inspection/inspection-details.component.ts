/**
 * Inspection Details 
 * 
 * Change History
 * ==============
 * 08 Oct, 2025: Back-end integration
 */
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { lastValueFrom } from 'rxjs';

// Angular Material Modules
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { InspectionTask } from '../../../core/model/inspection';
import { InspectionService } from '../../services/inspection.service';

@Component({
  selector: 'app-inspection-details',
  templateUrl: './inspection-details.component.html',
  styleUrls: ['./inspection-details.component.scss'],
  imports: [
      CommonModule,
	  ReactiveFormsModule,
      MatCardModule,
      MatFormFieldModule,
      MatInputModule,
      MatButtonModule,
      MatIconModule,
      MatToolbarModule,
	  MatProgressSpinnerModule,
	  MatSnackBarModule
    ]
})
export class InspectionDetailsComponent implements OnInit {
  loading = false;

  inspectionData? : InspectionTask;
  
  inspectionForm: FormGroup;
  inspectionId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
	private inspectionService: InspectionService,
	private snackBar: MatSnackBar
  ) {
    this.inspectionForm = this.fb.group({
      status: [{ value: '', disabled: true }, Validators.required],
      inspectorName: [{ value: '', disabled: true }, Validators.required],
      partName: [{ value: '', disabled: true }, Validators.required],
      date: [{ value: '', disabled: true }, Validators.required],
      inspectionType: [{ value: '', disabled: true }],
	  inspectionMethod: [{ value: '', disabled: true }]
    });
  }

  ngOnInit(): void {
    this.inspectionId = this.route.snapshot.paramMap.get('id');
    if (this.inspectionId) {
		this.loadInspectionData(this.inspectionId);		
    }
  }
  
  //Load Inspection data for user  
  async loadInspectionData(id : string) {
    this.loading = true;

    //Get current logged-in user
    let user = 'TBD';

    try {
  	    this.inspectionData = await lastValueFrom(this.inspectionService.getInspectionDetails(id));
	    this.populateFormWithData(this.inspectionData);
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

  // Method to populate the form with data
  private populateFormWithData(data: any): void {
    // You can set disabled controls using setValue
    this.inspectionForm.patchValue({
      status: data.inspectionStatus,
      inspectorName: data.inspector,
      partName: data.partName,
      date: data.nextDueDate,
      inspectionType: data.inspectionType,
	  inspectionMethod: data.inspectionMethod
    });
  }

  onSubmit(): void {
      console.log('Inspection data submitted:', this.inspectionForm.getRawValue());
	  let action = 'VIEW';
	  if(this.inspectionData) {
	  	if(this.inspectionData.inspectionStatus == 'In Progress'  || 
			this.inspectionData.inspectionStatus == 'Pending'  ||
			this.inspectionData.inspectionStatus == 'Scheduled') {
			action = 'SUBMIT';
		}
      	this.router.navigate([`/inspection/${this.inspectionData.lineItemId}/submit`],
			{ queryParams: { action: action } });
	  }
  }
}