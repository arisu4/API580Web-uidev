/** 
 * DLR List
 * 
 * Change History
 * ==============
 * 22 Dec, 2025: Sort by DLR number
 * 17 Dec, 2025: Show Part details dialog
 * 11 Dec, 2025: Upload Excel
 * 04 Dec, 2025: Created
*/
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table'; 
import { MatDialogModule } from '@angular/material/dialog'; 
import { MatSort, MatSortModule } from '@angular/material/sort'; 
import { MatCardModule } from '@angular/material/card'; 
import { MatButtonModule } from '@angular/material/button'; 
import { MatIconModule } from '@angular/material/icon'; 
import { MatFormFieldModule } from '@angular/material/form-field'; 
import { MatInputModule } from '@angular/material/input'; 
import { CommonModule } from '@angular/common'; 
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule } from '@angular/material/paginator'; // Added for completeness if paginator is used
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { lastValueFrom } from 'rxjs';

import { DLREntryDialogComponent } from './dlr-entry-dialog.component';
import { ExcelUploaderComponent } from '../../../core/components/excel-upload/excel-uploader.component';

import {DLRItem} from '../../../core/model/dlr';
import { DLRService } from '../../services/dlr.service';

import { PartList } from 'src/app/core/components/part-list/part-list.component'

@Component({
  selector: 'app-dlr-register',
  standalone: true, // Added standalone property based on the imports structure
  templateUrl: './dlr-register.component.html',
  styleUrl: './dlr-register.component.scss',
  imports: [
      CommonModule,
      MatTableModule,
      MatSortModule,
      MatDialogModule,
      MatCardModule,
      MatButtonModule,
      MatIconModule,
      MatFormFieldModule,
      MatInputModule,
	  MatProgressSpinnerModule,
	  MatSnackBarModule,
      MatPaginatorModule,
	  ExcelUploaderComponent
    ]
})
export class DLRRegisterComponent extends PartList implements OnInit {
	loading = false;
	uploading = false;
	@ViewChild(ExcelUploaderComponent) uploaderComponent!: ExcelUploaderComponent;
	uploadDLRAction = (file: File) => this.dlrService.uploadDLRList(file);


  displayedColumns: string[] = ['dlrNumber', 'partName', 'nextActionDate', 'remainingLifeDays', 
	'status', 'wrappingDone', 'operations'];
  dataSource!: MatTableDataSource<DLRItem>;
  
  @ViewChild(MatSort) sort!: MatSort;

  private data: DLRItem[] = [];
  
  constructor(private dlrService: DLRService) {
	super();
  }
  
  async ngOnInit() {
	this.fetchDLRList();
  }

  async fetchDLRList() {
	
	this.loading = true;

	//Get current logged-in user
	let user = 'TBD';

	try {
	    const rawData = await lastValueFrom(this.dlrService.getDLRList());
		
		// 1. Sort the raw array first
	    this.data = rawData.sort((a, b) => {
			//Remove the internal space
			const valA = String(a.dlrNumber || '').replace(/\s+/g, '');
			const valB = String(b.dlrNumber || '').replace(/\s+/g, '');
			// Compare the cleaned strings
			return valA.localeCompare(valB, undefined, {
			    numeric: true, // Ensures "DLR15" comes before "DLR100"
			    sensitivity: 'base'
			});
	    });
		
		// Initialise data source with mock data
		this.dataSource = new MatTableDataSource(this.data);
		this.calculateRemainingLife();
	} catch (error) {
	  console.error('Error saving DLR Item:', error);
	  this.snackBar.open('Error fetching DLR List.', 'Close', {
	    duration: 5000,
	    horizontalPosition: 'center',
	    verticalPosition: 'top'
	  });
	} finally {
	  this.loading = false;
	}	
  }//end fetchDLRData()

  // ... (calculateRemainingLife, openAddEditDialog, deleteItem, applyFilter methods remain the same)
  calculateRemainingLife(): void {
    const today = new Date().getTime();
    this.data.forEach(item => {
		if(item.nextActionDate) {
		  const dateObject = new Date(item.nextActionDate);
	      const nradTime = dateObject.getTime();
	      const diffTime = nradTime - today;
	      // Remaining life calculation (approximated for demo)
	      item.remainingLifeDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
	      
	      // Operation: Scheduling & Notification (Updating status based on life)
	      if (item.remainingLifeDays <= 0) {
	        item.status = 'Expired';
	        item.riskLevel = 'High'; // Elevate risk for expired items
	      } else if (item.remainingLifeDays < 365) {
	        item.status = 'Pending Intervention';
	      } else {
	        item.status = 'Active';
	      }
	  }
    });
    this.dataSource.data = this.data; // Refresh table
  }  
  
  openAddEditDialog(item?: DLRItem): void {
    const dialogRef = this.dialog.open(DLREntryDialogComponent, {
      width: '600px', // Set a reasonable width
      data: item // Pass the item if editing, or undefined if creating new
    });

    dialogRef.afterClosed().subscribe(newDlrItem => {
      if (newDlrItem) {
		this.saveDLRItem(newDlrItem);
      }
    });
  }//AddEditDialog
  
  private async saveDLRItem(dlrItem : DLRItem) {
	  this.loading = true;
	
	  //Get current logged-in user
	  let user = 'TBD';
	
	  try {
	      await lastValueFrom(this.dlrService.saveDLR(dlrItem));
	  	
	  	this.snackBar.open('DLR Saved...', 'Close', {
	  	  duration: 5000,
	  	  horizontalPosition: 'center',
	  	  verticalPosition: 'top'
	  	});
	
	  	// Refresh table
	  	this.fetchDLRList();
	  } catch (error) {
	    console.error('Error saving DLR Item:', error);
	    this.snackBar.open('Error saving DLR Item.', 'Close', {
	      duration: 5000,
	      horizontalPosition: 'center',
	      verticalPosition: 'top'
	    });
	  } finally {
	    this.loading = false;
	  }
  }//end saveDLRItem()

  async deleteItem(id: number) {
    if (confirm('Are you sure you want to remove this DLR item? This action should only be taken after intervention.')) {
	
		this.loading = true;
	
		try {
			// Do we need to save in audit table?
		    await lastValueFrom(this.dlrService.deleteDLR(id));
			
			this.snackBar.open('DLR Deleted...', 'Close', {
			  duration: 5000,
			  horizontalPosition: 'center',
			  verticalPosition: 'top'
			});
			
			this.data = this.data.filter(i => i.dlrId !== id);
			this.dataSource.data = this.data;
			console.log(`Item ${id} deleted.`);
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
	}
  }//end deleteDLR()

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
  
  async refreshData() {
      // This runs after a successful upload
      await this.fetchDLRList();
  }
    
}//end DLRRegisterComponent