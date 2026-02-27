/** 
 *  CML List
 * 
 * Change History
 * ==============
 * 06 Dec, 2025: Created 
*/
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table'; 
import { MatDialog, MatDialogModule } from '@angular/material/dialog'; 
import { MatSort, MatSortModule } from '@angular/material/sort'; 
import { MatCardModule } from '@angular/material/card'; 
import { MatButtonModule } from '@angular/material/button'; 
import { MatIconModule } from '@angular/material/icon'; 
import { MatFormFieldModule } from '@angular/material/form-field'; 
import { MatInputModule } from '@angular/material/input'; 
import { CommonModule } from '@angular/common'; 
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';

import { lastValueFrom } from 'rxjs';

import { CmlEntryDialogComponent } from './cml-entry-dialog.component';

// Assuming CmlDto is the model defined in your core/model folder
import { CML } from '../../../core/model/cml'; 
import { CMLService } from '../../services/cml.service'; // Assuming you have CmlService

@Component({
  selector: 'app-cml-register',
  standalone: true,
  templateUrl: './cml-list.component.html',
  styleUrl: './cml-list.component.scss',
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
	  MatSnackBarModule
    ]
})
export class CMLListComponent implements OnInit {
	loading = false;

  displayedColumns: string[] = [
    'cmlTag', 
    'partName', 
    'materialOfConstruction', 
    'nominalThickness', 
	'minimumRequiredThickness', 
	'description',
	'operations'
  ];
  dataSource!: MatTableDataSource<CML>;
  
  @ViewChild(MatSort) sort!: MatSort;

  private data: CML[] = [];
  
  constructor(private dialog: MatDialog,
				private snackBar: MatSnackBar, 
				private cmlService: CMLService) {} 
  
  async ngOnInit() {
	this.fetchCMLList();
  }

  async fetchCMLList() {
	
	this.loading = true;

	try {
	    // Assuming cmlService.getAllCmls() returns Observable<CmlDto[]>
	    this.data = await lastValueFrom(this.cmlService.getCMLList());
		
		// Initialise data source
		this.dataSource = new MatTableDataSource(this.data);
		this.dataSource.sort = this.sort;
		
		this.snackBar.open('CML list loaded.', 'Close', {
		  duration: 3000,
		  horizontalPosition: 'center',
		  verticalPosition: 'top'
		});

	} catch (error) {
	  console.error('Error fetching CML List:', error);
	  this.snackBar.open('Error fetching CML list.', 'Close', {
	    duration: 5000,
	    horizontalPosition: 'center',
	    verticalPosition: 'top'
	  });
	} finally {
	  this.loading = false;
	}	
  }//end fetchCMLList()

  
  openAddEditDialog(item?: CML): void {
    const dialogRef = this.dialog.open(CmlEntryDialogComponent, {
      width: '700px', // Slightly wider for more fields
      data: item // Pass the item if editing, or undefined if creating new
    });

    dialogRef.afterClosed().subscribe(newCmlItem => {
      if (newCmlItem) {
		this.saveCMLItem(newCmlItem);
      }
    });
  }//openAddEditDialog

  private async saveCMLItem(cmlItem : CML) {
	  this.loading = true;
	  try {
	      // Assuming saveCML handles both creation (cmlId=null) and update (cmlId!=null)
	      await lastValueFrom(this.cmlService.saveCML(cmlItem));
	  	
	  	this.snackBar.open('CML Saved successfully.', 'Close', {
	  	  duration: 5000,
	  	  horizontalPosition: 'center',
	  	  verticalPosition: 'top'
	  	});
	
	  	// Refresh table
	  	this.fetchCMLList();
	  } catch (error) {
	    console.error('Error saving CML Item:', error);
	    this.snackBar.open('Error saving CML Item.', 'Close', {
	      duration: 5000,
	      horizontalPosition: 'center',
	      verticalPosition: 'top'
	    });
	  } finally {
	    this.loading = false;
	  }
  }//end saveCMLItem()

  async deleteItem(id: number) {
    if (confirm('Are you sure you want to delete this CML?')) {
	
		this.loading = true;
	
		try {
		    await lastValueFrom(this.cmlService.deleteCML(id));
			
			this.snackBar.open('CML Deleted...', 'Close', {
			  duration: 5000,
			  horizontalPosition: 'center',
			  verticalPosition: 'top'
			});
			
			// Remove the item from the local data array
			this.data = this.data.filter(i => i.cmlId !== id);
			this.dataSource.data = this.data; // Refresh table data source
			console.log(`CML ${id} deleted.`);
		} catch (error) {
		  console.error('Error deleting CML:', error);
		  this.snackBar.open('Error deleting CML data.', 'Close', {
		    duration: 5000,
		    horizontalPosition: 'center',
		    verticalPosition: 'top'
		  });
		} finally {
		  this.loading = false;
		}
	}
  }//end deleteItem()

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}