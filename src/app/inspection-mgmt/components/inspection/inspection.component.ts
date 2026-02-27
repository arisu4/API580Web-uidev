/**
 * Inspection task list for Inspectors
 * 
 * Change History
 * ==============
 * 29 Dec, 2025: Added links to part names
 * 
 */

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { FormsModule } from '@angular/forms';
import { lastValueFrom } from 'rxjs';

import { InspectionTask } from '../../../core/model/inspection';
import { InspectionService } from '../../services/inspection.service';

import { PartList } from 'src/app/core/components/part-list/part-list.component';

@Component({
  selector: 'app-inspection',
  imports: [
    CommonModule,
	RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
	MatProgressSpinnerModule,
	MatSnackBarModule,
    FormsModule,
	RouterLink
  ],
  templateUrl: './inspection.component.html',
  styleUrls: ['./inspection.component.scss']
})
export class InspectionComponent extends PartList implements OnInit {
  searchTerm = '';
  loading = false;

  // Inspector name and Priority not required for ABO
  //displayedColumns: string[] = ['id', 'partName', 'inspectionType', 'scheduledDate', 
  //'inspector', 'inspectionMethod', 'status', 'priority', 'actions'];

  displayedColumns: string[] = ['id', 'partName', 'inspectionType', 'scheduledDate', 
	'status', 'actions'];
	  
  dataSource: InspectionTask[] = [];
  filteredData: InspectionTask[] = [];
  
  constructor(
	private route: ActivatedRoute,
    private inspectionService: InspectionService) {
		super();
	}

  ngOnInit(): void {
  	this.route.queryParams.subscribe(params => {
    	let status = params['status'];
		if(status) {
			this.loadInspectionData(status);    			
		} else {
			// By default load ACTIVE inspeciton tasks
			this.loadInspectionData('ACTIVE');
		}
    });
  }

  //Load Inspection data for user  
  async loadInspectionData(status : string) {
    this.loading = true;
	
	//Get current logged-in user
	let user = 'TBD';

    try {
      let inspectionData = [];
	  if(status == 'ACTIVE') {
		inspectionData = await lastValueFrom(this.inspectionService.getPendingTasks(user));
	  } else if(status == 'CLOSED') {
		// Completed tasks
		inspectionData = await lastValueFrom(this.inspectionService.getCompletedTasks(user));
	  } else {
		inspectionData = await lastValueFrom(this.inspectionService.getTasksByStatus(user, status));
	  }
      this.dataSource = inspectionData;
      this.filteredData = [...this.dataSource];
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


  onSearch() {
    if (!this.searchTerm.trim()) {
      this.filteredData = [...this.dataSource];
      return;
    }

    const searchLower = this.searchTerm.toLowerCase();
    this.filteredData = this.dataSource.filter(item =>
      item.partId.toString().includes(searchLower) ||
      item.partName.toLowerCase().includes(searchLower) ||
      item.inspectionType.toLowerCase().includes(searchLower) ||
      item.inspector.toLowerCase().includes(searchLower) ||
      item.inspectionStatus.toLowerCase().includes(searchLower)
    );
  }
}//end InspectionListComponent
