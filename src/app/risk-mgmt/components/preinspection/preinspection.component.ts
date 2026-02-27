import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

import { InspectionRequest, RiskMgmtService } from '../../services/riskmgmt.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'preinspection-status',
  standalone: true,
  imports: [ 
    MatCardModule, 
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    CommonModule
  ],
  templateUrl: './preinspection.component.html',
  styleUrl: './preinspection.component.scss'
})
export class PreInspectionComponent implements OnInit {
  progressValue: number = 0;
  isCompleted: boolean = false;
  
  requestForm = new FormGroup({
    jobType: new FormControl({ value: 'PRE-INSPECTION', disabled: true }, Validators.required),
    facilityName: new FormControl({ value: 'All Facilities', disabled: true }, Validators.required),
    //facilityName: new FormControl('', Validators.required),
    name: new FormControl('', Validators.required),
    description: new FormControl('')
  });

  constructor(
    private riskMgmtService: RiskMgmtService,
    private location: Location,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {}
  
  ngOnInit() {
    // Read facility name from query parameters
    this.route.queryParams.subscribe(params => {
      if (params['facilityName']) {
        this.requestForm.patchValue({
          facilityName: params['facilityName']
        });
        console.log('Pre-populated facility name from query params:', params['facilityName']);
      }
    });
  }

  onSubmit() {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }

    const inspectionRequest: InspectionRequest = {
      id: 0, // Not required to be set
      name: <string>this.requestForm.get('name')?.value,
      description: <string>this.requestForm.get('description')?.value,
      facilityName: <string>this.requestForm.get('facilityName')?.value,
      status: 'PENDING',
      progress: 0,
      initiatedBy: 'admin', // Get the ID of the current user.
      initiatedOn: new Date()
    };

    this.riskMgmtService.initiatePreInspection(inspectionRequest).subscribe({
      next: (response) => {
        console.log('Inspection request initiated successfully', response);
        this.notificationService.showSuccess('Inspection request initiated successfully. Check Job Tracking for progress.');
        this.requestForm.reset();
        this.requestForm.patchValue({ jobType: 'PRE-INSPECTION' });
      },
      error: (error) => {
        console.error('Failed to initiate inspection request', error);
        this.notificationService.showError('Failed to initiate inspection request');
      }
    });
  }

  goBack(): void {
    this.location.back();
  }
}
