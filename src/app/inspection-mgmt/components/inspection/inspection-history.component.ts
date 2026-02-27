import { Component, Input, OnInit, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common'; // Required for *ngIf, *ngFor, etc.
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator'; // Import both class and module
import { MatSort, MatSortModule } from '@angular/material/sort'; // Import both class and module
import { lastValueFrom } from 'rxjs';


// Angular Material Modules used in the HTML template
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { FormsModule } from '@angular/forms'; // Needed for forms/input 

import { InspectionTaskHistory, InspectionService } from '../../services/inspection.service'; 

@Component({
  selector: 'app-inspection-history',
  templateUrl: './inspection-history.component.html',
  styleUrls: ['./inspection-history.component.scss'],
  imports: [
      CommonModule,
      FormsModule, // For filtering functionality

      // Angular Material Modules
      MatCardModule,
      MatTableModule,
      MatPaginatorModule,
      MatSortModule,
      MatProgressSpinnerModule,
      MatIconModule,
      MatFormFieldModule,
      MatInputModule,
	  MatSnackBarModule
    ],
  changeDetection: ChangeDetectionStrategy.OnPush // Optimize change detection
})
export class InspectionHistoryComponent implements OnInit {
  @Input() lineItemId!: number; // Input for the ID of the line item

  displayedColumns: string[] = [
    'changeTimestamp', 
    'status', 
    'changedBy', 
    'rejectionReason', 
    'notes'
  ];
  dataSource = new MatTableDataSource<InspectionTaskHistory>([]);
  isLoading = true;
  errorMessage: string | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
	private route: ActivatedRoute,
    private historyService: InspectionService,
	private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef // For ChangeDetectionStrategy.OnPush
  ) { }

  async ngOnInit() {
	const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
	  this.lineItemId = +idParam;
      this.loadInspectionHistory();
    } else {
      this.errorMessage = 'No Inspection Line Item ID provided.';
      this.isLoading = false;
    }
  }

  async loadInspectionHistory() {
    this.isLoading = true;
    this.errorMessage = null;
	
	try {
	  let history = await lastValueFrom(this.historyService.getHistoryForLineItem(this.lineItemId));
	  this.dataSource.data = history;
	  this.cdr.detectChanges(); // Manually trigger change detection
	} catch (error) {
	  console.error('Error loading inspection data:', error);
	  this.snackBar.open('Error loading inspection data.', 'Close', {
	    duration: 5000,
	    horizontalPosition: 'center',
	    verticalPosition: 'top'
	  });
	} finally {
	  this.isLoading = false;
	  this.cdr.detectChanges();
	}
  }//end loadInspectionHistory()

  // Optional: Filter function for the table if you add a search input
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}