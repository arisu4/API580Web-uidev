/**
 * Inspection Plan
 * 
 * Change History
 * =============
 * 29 Dec, 2025: Implemented search filter, links for parts
 * 27 Oct, 2025: Delete inspection line item.
 * 06 Sep, 2025: Created
 */
import { Component, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DatePipe } from '@angular/common';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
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

import { InspectionDialogComponent } from './inspection-dialog.component';

import { PartList } from 'src/app/core/components/part-list/part-list.component';

interface FilterParams {
  search: string;
  facility: string;
  processUnit: string;
  circuitOrEquipment: string;
  asset: string;
}

@Component({
  selector: 'inspection-plan',
  imports: [
    CommonModule,
	RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule,
	MatPaginatorModule,
    MatIconModule,
	MatSelectModule,
	MatCardModule,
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
  templateUrl: './inspectionplan.component.html',
  styleUrls: ['./inspectionplan.component.scss']
})
export class InspectionPlanComponent extends PartList implements OnInit {
  displayedColumns: string[] = ['select', 'partName', 'inspectionType', 'scheduledDate', 
	 								'status', 'actions'];
	
  dataSource = new MatTableDataSource<InspectionTask>([]);
  
  selection = new SelectionModel<InspectionTask>(true, []);
  
  loading = false;
  edited = false;
  updatedList: InspectionTask[] = [];
  
  updatedItemsMap: Map<number, InspectionTask> = new Map();
  
  searchTerm = signal('');
  
  // Filter properties
  facilityOptions: string[] = [];
  processUnitOptions: string[] = [];
  circuitOrEquipmentOptions: string[] = [];
  assetOptions: string[] = [];
  
  selectedFacility: string | null = null;
  selectedProcessUnit: string | null = null;
  selectedCircuitOrEquipment: string | null = null;
  selectedAsset: string | null = null;
  
  // Get references to the Paginator
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  
  constructor(private inspectionService: InspectionService,
			  private datePipe: DatePipe) {
				super();
  }
			  
  async ngOnInit() {
    this.loading = true;

    let user = 'TBD';

    try {
		let inspectionData = await lastValueFrom(this.inspectionService.getPendingTasks(user));
		this.dataSource.data = inspectionData;
		this.loading = false;
		
		// Set paginator after data loads
        //  use setTimeout to ensure view is ready
		setTimeout(() => {
			if (this.dataSource.data && this.paginator) {
				this.dataSource.paginator = this.paginator;
			}
		});
		
		this.extractDropdownOptions();
		this.applyFilter(null);
		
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
  }
  
  /**Extract unique values for dropdown options
   */
  extractDropdownOptions(): void {
    const data = this.dataSource.data;
    this.facilityOptions = [...new Set(data.map(item => item.facilityName).filter(Boolean))].sort() as string[];
    this.processUnitOptions = [...new Set(data.map(item => item.processUnitName).filter(Boolean))].sort() as string[];
    this.circuitOrEquipmentOptions = [...new Set(data.map(item => item.circuitOrEquipmentName).filter(Boolean))].sort() as string[];
    this.assetOptions = [...new Set(data.map(item => item.assetName).filter(Boolean))].sort() as string[];
  }
  
  /**
   * Applies the filter value to the table data source.
   * @param event The keyboard event from the search input.
   */
  applyFilter(event: Event | null, facility?: string | null, processUnit?: string | null, 
              circuitOrEquipment?: string | null, asset?: string | null) {
    let search = this.searchTerm();
    if (event) {
      search = (event.target as HTMLInputElement).value.trim().toLowerCase();
      this.searchTerm.set(search);
    }
    
    // Create the filter state object
    const filterState: FilterParams = {
      search,
      facility: facility ?? (this.selectedFacility || ''),
      processUnit: processUnit ?? (this.selectedProcessUnit || ''),
      circuitOrEquipment: circuitOrEquipment ?? (this.selectedCircuitOrEquipment || ''),
      asset: asset ?? (this.selectedAsset || '')
    };

    this.dataSource.filterPredicate = (data: InspectionTask, filter: string): boolean => {
      const parsedFilter: FilterParams = JSON.parse(filter);
      
      const searchMatch = !parsedFilter.search || 
        Object.values(data).join(' ').toLowerCase().includes(parsedFilter.search);
      
      const facilityMatch = !parsedFilter.facility || 
        data.facilityName?.toLowerCase() === parsedFilter.facility.toLowerCase();
        
      const processUnitMatch = !parsedFilter.processUnit || 
        data.processUnitName?.toLowerCase() === parsedFilter.processUnit.toLowerCase();
        
      const circuitOrEquipmentMatch = !parsedFilter.circuitOrEquipment || 
        data.circuitOrEquipmentName?.toLowerCase() === parsedFilter.circuitOrEquipment.toLowerCase();
        
      const assetMatch = !parsedFilter.asset || 
        data.assetName?.toLowerCase() === parsedFilter.asset.toLowerCase();
      
      return searchMatch && facilityMatch && processUnitMatch && circuitOrEquipmentMatch && assetMatch;
    };

    this.dataSource.filter = JSON.stringify(filterState);
    
    // Reset to the first page if filtering hides the current page
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  /**
   * Clears all filters
   */
  clearFilter() {
    this.searchTerm.set('');
    this.selectedFacility = null;
    this.selectedProcessUnit = null;
    this.selectedCircuitOrEquipment = null;
    this.selectedAsset = null;
    this.applyFilter(null);
  }
  
  onFacilityChange(): void {
    this.selectedProcessUnit = null;
    this.selectedCircuitOrEquipment = null;
    this.selectedAsset = null;
    this.applyFilter(null);
  }

  onProcessUnitChange(): void {
    this.selectedCircuitOrEquipment = null;
    this.selectedAsset = null;
    this.applyFilter(null);
  }

  onCircuitOrEquipmentChange(): void {
    this.selectedAsset = null;
    this.applyFilter(null);
  }

  onAssetChange(): void {
    this.applyFilter(null);
  }
  
  getFilteredProcessUnits(): string[] {
    if (!this.selectedFacility) return this.processUnitOptions;
    const filtered = this.dataSource.data.filter(item => item.facilityName === this.selectedFacility);
    return [...new Set(filtered.map(item => item.processUnitName).filter(Boolean))].sort() as string[];
  }

  getFilteredCircuitOrEquipments(): string[] {
    if (!this.selectedProcessUnit) return this.circuitOrEquipmentOptions;
    let filtered = this.dataSource.data.filter(item => item.processUnitName === this.selectedProcessUnit);
    if (this.selectedFacility) {
      filtered = filtered.filter(item => item.facilityName === this.selectedFacility);
    }
    return [...new Set(filtered.map(item => item.circuitOrEquipmentName).filter(Boolean))].sort() as string[];
  }

  getFilteredAssets(): string[] {
    if (!this.selectedCircuitOrEquipment) return this.assetOptions;
    let filtered = this.dataSource.data.filter(item => item.circuitOrEquipmentName === this.selectedCircuitOrEquipment);
    if (this.selectedProcessUnit) {
      filtered = filtered.filter(item => item.processUnitName === this.selectedProcessUnit);
    }
    if (this.selectedFacility) {
      filtered = filtered.filter(item => item.facilityName === this.selectedFacility);
    }
    return [...new Set(filtered.map(item => item.assetName).filter(Boolean))].sort() as string[]
    this.applyFilter(null);
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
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
              const updatedDataSource = [...this.dataSource.data];

              selectedRows.forEach(selectedItem => {
                  const index = updatedDataSource.findIndex(item => item.partId === selectedItem.partId);
                  
                  if (index > -1) {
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
              
              this.dataSource.data = updatedDataSource;
              this.selection.clear();
			  this.updatedList = [...updatedDataSource];
			  this.edited = this.updatedItemsMap.size > 0;

              this.snackBar.open(`${selectedRows.length} inspections updated successfully!`, 'Close', { duration: 3000 });
          }
      });
  }

  async onDelete(element: InspectionTask) {
	let itemId = element.lineItemId;
	let partName = element.partName;
	
    const isConfirmed = confirm(`Are you sure you want to delete Inspection Line Item for Part: ${partName}?`);

    if (!isConfirmed) {
        return;
    }
	
	this.loading = true;
	try {
  	    await lastValueFrom(this.inspectionService.deleteItem(itemId));  	    
  	    this.snackBar.open('Inspection line item delete successfully! ✅', 'Close', { 
  	        duration: 5000,
  	        horizontalPosition: 'center',
  	        verticalPosition: 'top'
  	    });
		
		this.dataSource.data = this.dataSource.data.filter(item => item.lineItemId !== itemId);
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
  }
  
  async onSaveClick() {
  	if (!this.edited) {
  	    this.snackBar.open('No changes detected to save.', 'Close', { duration: 3000 });
  	    return;
  	}

  	this.loading = true;

  	try {
		const itemsToSave = Array.from(this.updatedItemsMap.values());
  	    await lastValueFrom(this.inspectionService.savePlan(itemsToSave));
  	    
  	    this.edited = false;
		this.updatedItemsMap.clear();
  	    this.snackBar.open('Inspection plan saved successfully! ✅', 'Close', { 
  	        duration: 5000,
  	        horizontalPosition: 'center',
  	        verticalPosition: 'top'
  	    });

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
  }
  
}
