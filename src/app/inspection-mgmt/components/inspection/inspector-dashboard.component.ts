import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';

import { lastValueFrom } from 'rxjs';

import { InspectionTaskStatus } from 'src/app/core/model/inspection';
import {InspectionService} from '../../services/inspection.service';

/**
 * Interface for the inspection task summary data.
 */
interface TaskStatus {
  title: string;
  count: number;
  icon: string;
  color: string;
  backgroundColor: string; // Added backgroundColor property
  routeStatusKey: string; 
}

@Component({
  selector: 'app-inspector-dashboard',
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatToolbarModule,
    MatDividerModule,
	MatProgressSpinnerModule,
	MatSnackBarModule,
	RouterModule
  ],
  templateUrl: './inspector-dashboard.component.html',
  styleUrl: './inspector-dashboard.component.scss',
})
export class InspectorDashboardComponent implements OnInit {
  taskStatuses: TaskStatus[] = [];
  
  loading = false;
  
  constructor(private snackBar: MatSnackBar,
			  private inspectionService: InspectionService) {}

  async ngOnInit() {
    // Mock data - In a real app, this would come from an API call
	this.loading = true;
	let countMap: { [key: string]: number } = {};
	try {
		countMap = await lastValueFrom(this.inspectionService.getDashboardCounts());
	} catch (error) {
		// Set default values if the API fails, so the dashboard doesn't break
	    countMap = {
		  [InspectionTaskStatus.InProgress] : 0,
	      [InspectionTaskStatus.Completed]: 0,
	      [InspectionTaskStatus.Pending]: 0,
	      [InspectionTaskStatus.Approved]: 0,
	      [InspectionTaskStatus.Rejected]: 0,
	    };
	  	console.error('Error loading dashboard data:', error);
	  	this.snackBar.open('Error loading inspection plan.', 'Close', {
	    	duration: 5000,
	    	horizontalPosition: 'center',
	    	verticalPosition: 'top'
	  });
	} finally {
	  	this.loading = false;
	}

	const inProgressTasks = countMap[InspectionTaskStatus.InProgress] ?? 0;	
	const completedTasks = countMap[InspectionTaskStatus.Completed] ?? 0;
	const pendingTasks = countMap[InspectionTaskStatus.Pending] ?? 0;
	const approvedTasks = countMap[InspectionTaskStatus.Approved] ?? 0;
	const rejectedTasks = countMap[InspectionTaskStatus.Rejected] ?? 0;
	
	const totalTasks = completedTasks + inProgressTasks + pendingTasks + approvedTasks + rejectedTasks;

    this.taskStatuses = [
      {
        title: 'Total Inspections',
        count: totalTasks,
        icon: 'assignment',
        color: 'primary',
        backgroundColor: '#e3f2fd', // Light blue
		routeStatusKey: 'all', // Key for "View All" link (if needed)
      },
	  {
      	title: 'In Progress',
        count: inProgressTasks,
        icon: 'hourglass_empty',
        color: 'warn',
        backgroundColor: '#FFF59D', 
  		routeStatusKey: 'In Progress',
	  },
      {
        title: 'Completed',
        count: completedTasks,
        icon: 'check_circle',
        color: 'accent',
        backgroundColor: '#e8f5e9', // Light green
		routeStatusKey: 'Completed', // Matches the backend string
      },
      {
        title: 'Pending',
        count: pendingTasks,
        icon: 'schedule',
        color: 'warn',
        backgroundColor: '#fff3e0', // Light 
		routeStatusKey: 'Pending' // Matches the backend string
      },
      {
        title: 'Approved',
        count: approvedTasks,
        icon: 'thumb_up',
        color: 'primary',
        backgroundColor: '#e0f2f7', // Lighter blue
		routeStatusKey: 'Approved'
      },
      {
        title: 'Rejected',
        count: rejectedTasks,
        icon: 'cancel',
        color: 'warn',
        backgroundColor: '#ffebee', // Light red
		routeStatusKey: 'Rejected'
      },
    ];
  }//end ngOnInit()
  
  
}