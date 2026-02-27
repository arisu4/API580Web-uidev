/**
 * Schedule Management
 * 
 * Change History
 * =============
 * 31 Dec, 2025: Created
 */
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DatePipe } from '@angular/common';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { SelectionModel } from '@angular/cdk/collections';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

import { FormsModule } from '@angular/forms';

import { lastValueFrom } from 'rxjs';

import { InspectionTask } from '../../../core/model/inspection';
import { InspectionService } from '../../services/inspection.service';
import { RBICostService } from 'src/app/cost-mgmt/services/risk-cost.service';

import { InspectionDialogComponent } from '../inspection/inspection-dialog.component';

import { PartList } from 'src/app/core/components/part-list/part-list.component';

@Component({
  selector: 'inspection-schedule',
  imports: [
    CommonModule,
	RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
    MatIconModule,
	MatSnackBarModule,
	MatCheckboxModule,
	MatDialogModule,
	MatProgressSpinnerModule,
	MatTooltipModule,
	MatMenuModule,
	MatDividerModule,
    FormsModule
  ],
  providers: [DatePipe],
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.scss']
})
export class ScheduleComponent extends PartList implements OnInit {
  searchTerm = '';
    
  displayedColumns: string[] = ['select', 'partName', 'inspectionType', 'scheduledDate', 
	 							'cost', 'status', 'actions'];
	
  loading = false;
  dataSource: InspectionTask[] = [];

  filteredData: InspectionTask[] = [...this.dataSource];
  
  selection = new SelectionModel<InspectionTask>(true, []);
  edited = false;
  updatedList : InspectionTask[] = [];
  
  updatedItemsMap: Map<number, InspectionTask> = new Map(); // Key: partId, Value: updated row
  
  constructor(private inspectionService: InspectionService,
			  private costService: RBICostService) {
				super();
  }
			  
  //Load Inspection plan  
  async ngOnInit() {
      this.loading = true;
      let user = 'TBD';

      try {
          // 1. Fetch the pending tasks
          let inspectionList = await lastValueFrom(this.inspectionService.getPendingTasks(user));
          const today = new Date();

          // 2. Map through the list and attach costs
          // We use Promise.all to handle the asynchronous cost fetching for all tasks in parallel
          await Promise.all(inspectionList.map(async (inspectionTask) => {
              
              // --- Logic for Status ---
              const taskDate = new Date(inspectionTask.nextDueDate);
              if (taskDate < today) {
                  inspectionTask.inspectionStatus = 'Delayed';
              } else if (inspectionTask.inspectionStatus === 'Pending') {
                  inspectionTask.inspectionStatus = 'Scheduled';
              }

              // --- Logic for Cost ---
              // Fetch cost using the methodCode from the task
              try {
                  const cost = await lastValueFrom(this.costService.getCostByInspectionMethod(inspectionTask.inspectionType));
                  inspectionTask.cost = cost; // Add the dynamic cost attribute
              } catch (costError) {
                  console.warn(`Could not fetch cost for code: ${inspectionTask.inspectionType}`, costError);
                  inspectionTask.cost = 0; // Fallback
              }
          }));

          this.dataSource = inspectionList;
          this.filteredData = [...this.dataSource];
      } catch (error) {
          console.error('Error loading inspection plan:', error);
          this.snackBar.open('Error loading inspection plan.', 'Close', {
              duration: 5000,
              horizontalPosition: 'center',
              verticalPosition: 'top'
          });
      } finally {
          this.loading = false;
      }
  }//end load inspection plan
  
  onSearch() {
      const term = this.searchTerm?.trim().toLowerCase();

      if (!term) {
          this.filteredData = [...this.dataSource];
          return;
      }

      this.filteredData = this.dataSource.filter(item => {
          // Pre-check for nulls to avoid crashes
          const partId = item.partId?.toString() || '';
          const name = item.partName?.toLowerCase() || '';
          const type = item.inspectionType?.toLowerCase() || '';
          const inspector = item.inspector?.toLowerCase() || '';
          const status = item.inspectionStatus?.toLowerCase() || '';

          return partId.includes(term) || 
                 name.includes(term) || 
                 type.includes(term) || 
                 inspector.includes(term) || 
                 status.includes(term);
      });
  }//end onSearch()

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.filteredData.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected() ?
      this.selection.clear() :
      this.filteredData.forEach(row => this.selection.select(row));
  }
  
  onEdit(): void {
      const selectedRows = this.selection.selected;

      if (selectedRows.length === 0) {
          this.snackBar.open('Please select one or more rows to edit.', 'Close', { duration: 3000 });
          return;
      }

      const initialData = { ...selectedRows[0] }; 

      const dialogRef = this.dialog.open(InspectionDialogComponent, {
          width: '400px',
          data: initialData
      });

      dialogRef.afterClosed().subscribe(result => {
          if (result) {
              
              // 1. Create a deep copy of the current dataSource to modify
              const updatedDataSource = [...this.dataSource];

              selectedRows.forEach(selectedItem => {
                  // Find the index in the working array copy
                  const index = updatedDataSource.findIndex(item => item.partId === selectedItem.partId);
                  
                  if (index > -1) {
                      // Update the row in the working copy
					  const isoLocalDateString: string = result.scheduledDate.toISOString().substring(0, 10); 

                      const updatedRow: InspectionTask = {
                          ...selectedItem,
                          inspectionType: result.inspectionType,
                          nextDueDate: isoLocalDateString,
                          inspector: result.inspector,
                          priority: result.priority
                      };
                      
                      updatedDataSource[index] = updatedRow;
					  
					  this.updatedItemsMap.set(updatedRow.partId, updatedRow);
                  }
              });
              
              // 2. Assign the NEW array reference to this.dataSource
              this.dataSource = updatedDataSource;
              
              // Clear the selection after the successful update
              this.selection.clear();
			  
			  this.updatedList = [...updatedDataSource];
			  this.edited = this.updatedItemsMap.size > 0;

              // 3. Re-run search, which also assigns a NEW array to filteredData
              // This step is crucial for refreshing the table display
              this.onSearch();
              this.snackBar.open(`${selectedRows.length} inspections updated successfully!`, 'Close', { duration: 3000 });
          }
      });
  }

  
  async onDelete(element: InspectionTask) {
	let itemId = element.lineItemId;
	let partName = element.partName;
	
	// 1. Native JavaScript Confirmation
    const isConfirmed = confirm(`Are you sure you want to delete Inspection Line Item for Part: ${partName}?`);

    // 2. Only proceed if the user clicked "OK"
    if (!isConfirmed) {
        return; // Exit the function if they cancelled
    }
	
	this.loading = true;
	try {
  	    // Use lastValueFrom to convert the Observable to a Promise
  	    await lastValueFrom(this.inspectionService.deleteItem(itemId));  	    
  	    this.snackBar.open('Inspection line item delete successfully! ✅', 'Close', { 
  	        duration: 5000,
  	        horizontalPosition: 'center',
  	        verticalPosition: 'top'
  	    });
		
		this.dataSource = this.dataSource.filter(item => item.lineItemId !== itemId);	
		this.filteredData = [...this.dataSource];	            
	  } catch (error) {
	  	console.error('Error deleting inspection line item data:', error);
	  	this.snackBar.open('Error deleting inspection line item data. Please try again.', 'Close', {
	  	        duration: 5000,
	  	        horizontalPosition: 'center',
	  	        verticalPosition: 'top'
	  	});
	  } finally {
	  	this.loading = false;
	  }
  }//end onDelete()
  
  // Save the edited assets
  async onSaveClick() {
  	if (!this.edited) {
  	    this.snackBar.open('No changes detected to save.', 'Close', { duration: 3000 });
  	    return;
  	}

  	this.loading = true;

  	try {
  	    // Use lastValueFrom to convert the Observable to a Promise
		const itemsToSave = Array.from(this.updatedItemsMap.values());
  	    await lastValueFrom(this.inspectionService.savePlan(itemsToSave));
  	    
  	    this.edited = false; // Reset the edited flag on successful save
		this.updatedItemsMap.clear(); // Clear the map after saving successfully
  	    this.snackBar.open('Inspection plan saved successfully! ✅', 'Close', { 
  	        duration: 5000,
  	        horizontalPosition: 'center',
  	        verticalPosition: 'top'
  	    });
  	    
  	    // Optionally, reload data to ensure sync, or just rely on the edited=false reset
  	    // this.loadData(this.probability, this.consequence, this.risk);

  	} catch (error) {
  	    console.error('Error saving inspection plan data:', error);
  	    this.snackBar.open('Error saving inspection plan data. Please try again.', 'Close', {
  	        duration: 5000,
  	        horizontalPosition: 'center',
  	        verticalPosition: 'top'
  	    });
  	} finally {
  	    this.loading = false;
  	}
  }//end onSave()
  
  get totalFilteredCost(): number {
    return this.filteredData ? this.filteredData.reduce((acc, curr) => acc + (curr.cost || 0), 0) : 0;
  }
  
}//end ScheduleManagement

