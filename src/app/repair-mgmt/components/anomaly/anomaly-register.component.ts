/**
 * Anomaly Register
 * 
 * Change History
 * ==============
 * 12 Dec, 2025: Excel Upload
 * 20 Nov, 2025: Created
*/

import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { AnomalyDetailsDialogComponent } from './anomaly-details-dialog.component';
import { CloseAnomalyDialogComponent } from './close-anomaly-dialog.component';
import { ExcelUploaderComponent } from '../../../core/components/excel-upload/excel-uploader.component';

import { Anomaly } from '../../../core/model/inspection';
import { AnomalyService } from '../../services/anomaly.service';

import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-anomaly-register',
  imports: [
    CommonModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatInputModule, MatFormFieldModule, MatIconModule,
    MatButtonModule, MatTooltipModule, MatDialogModule,
	MatProgressSpinnerModule, MatSnackBarModule,
	MatMenuModule, MatDividerModule,
	ExcelUploaderComponent
  ],
  templateUrl: './anomaly-register.component.html',
  styleUrl: './anomaly-register.component.scss'
})
export class AnomalyRegisterComponent implements OnInit {
  loading = false;  
  uploading = false;
  
  @ViewChild(ExcelUploaderComponent) uploaderComponent!: ExcelUploaderComponent;
  uploadAnomaliesAction = (file: File) => this.anomalyService.uploadAnomalies(file);
  
  anomalies : Anomaly[] = [];
  
  // Columns to display in the table
  displayedColumns: string[] = [
    'part', 
    'anomalyType', 
    //'location', 
    'severity', 
    'foundDate',
	'closureDate',
    'status', 
    'actions'
  ];
  
  // MatTableDataSource handles filtering, sorting, and pagination
  dataSource!: MatTableDataSource<Anomaly>;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(public dialog: MatDialog,
	private snackBar: MatSnackBar,
	private anomalyService: AnomalyService) {
    // Initialize the data source with dummy data
  }
  
  async ngOnInit() {
	this.loadAnomalies();
  }

  async loadAnomalies() {
    // Set paginator and sort after view initialization
	this.loading = true;

	//Get current logged-in user
	let user = 'TBD';

	try {
	    this.anomalies = await lastValueFrom(this.anomalyService.getAnomalies());
		//alert(JSON.stringify(this.anomalies));
		this.dataSource = new MatTableDataSource(this.anomalies);
		this.dataSource.paginator = this.paginator;
		this.dataSource.sort = this.sort;
	} catch (error) {
	  console.error('Error loading anomaly data:', error);
	  this.snackBar.open('Error loading anomaly data.', 'Close', {
	    duration: 5000,
	    horizontalPosition: 'center',
	    verticalPosition: 'top'
	  });
	} finally {
	  this.loading = false;
	}
  }//end ngOnInit()

  ngAfterViewInit() {
  }

  /** Applies the filter entered in the search box */
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  onViewDetails(anomaly: Anomaly): void {
      this.dialog.open(AnomalyDetailsDialogComponent, {
          width: '80vw', // Responsive width
          maxWidth: '1000px', // Max width for desktop
          data: anomaly // Passes the selected row's data to the dialog
      });
  }
  
  /** Triggers the action to officially close an anomaly */
  async onCloseAnomaly(anomaly: Anomaly) {
	const dialogRef = this.dialog.open(CloseAnomalyDialogComponent, {
	      width: '500px', // Standard width for a modal
	      disableClose: true, // Optional: Prevents closing by clicking outside or pressing ESC
	      data: { anomalyId: anomaly.anomalyId }, // Pass the ID to the dialog
	    });

	    // Handle the result when the dialog is closed
	    dialogRef.afterClosed().subscribe((result: string | false) => {
	      console.log('Dialog closed.');
	      if (result && typeof result === 'string') {
	        // 'result' contains the engineer's comment
	        console.log(`Anomaly ${anomaly.anomalyId} is closing with comment: ${result}`);
	        // TODO: Call your service to update the anomaly status and send the comment
	        this.closeAnomalyService(anomaly.anomalyId, result);
	      } else {
	        // The dialog was cancelled or closed without submission
	        console.log('Anomaly closure cancelled.');
	      }
	    });  
	}//close anomaly
	
	async closeAnomalyService(anomalyId : number, reason : string) {
		//alert("Closing anomaly for id:" + anomalyId + ", and result:" + result);
		this.loading = true;

		//Get current logged-in user
		let user = 'TBD';

		try {
		    await lastValueFrom(this.anomalyService.closeAnomaly(anomalyId, reason));
			
			this.snackBar.open('Anomaly closed...', 'Close', {
			  duration: 5000,
			  horizontalPosition: 'center',
			  verticalPosition: 'top'
			});

			// Refresh table
			this.loadAnomalies();
		} catch (error) {
		  console.error('Error closing anomaly:', error);
		  this.snackBar.open('Error closing anomaly data.', 'Close', {
		    duration: 5000,
		    horizontalPosition: 'center',
		    verticalPosition: 'top'
		  });
		} finally {
		  this.loading = false;
		}
	}//end closeanomaly
	
	async refreshData() {
	    // This runs after a successful upload
	    await this.loadAnomalies();
    }
	
}//end AnomalyRegisterComponent