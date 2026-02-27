/**
 * Part Risk Ranking
 * 
 * Change history
 * ==============
 * 15 Dec, 2025: Support for filtering based on 'Future' risk matrix
 * 29 Sep, 2025: Created
 * 
 */
import { Component, OnInit, ViewChild, signal, inject } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';

import { SelectionModel } from '@angular/cdk/collections';

import {PartRiskEditDialogComponent} from './partrisk-edit.component';

import { CommonModule, NgStyle } from '@angular/common';

import { lastValueFrom } from 'rxjs';

import * as XLSX from 'xlsx';

import { InspectionService } from '../../../inspection-mgmt/services/inspection.service';
import { RiskMgmtService } from '../../services/riskmgmt.service';
import { RiskMatrixService } from '../../services/risk-matrix.service';

import { PartRiskAssessmentDetail } from '../../../core/model/part';

import { RiskUtil } from '../risk-analysis/riskutil';

interface FilterParams {
  search : string,
  probability: string;
  consequence: string;
  cofType: string;
  risk: string;
}

@Component({
  selector: 'part-risk-ranking',
  imports: [RouterLink, MatCardModule, MatTableModule, MatSortModule, MatButtonModule, MatIconModule,
	        MatPaginatorModule, MatProgressSpinnerModule, MatSnackBarModule, MatCheckboxModule,
			MatFormFieldModule, MatInputModule, MatTooltipModule, MatMenuModule,
	        CommonModule, NgStyle],
  templateUrl: './partrisk-ranking.component.html',
  styleUrl: './partrisk-ranking.component.scss' 
})
export class PartRiskRankingComponent implements OnInit {
  displayedColumns: string[] = ['select', 'partName', 'pofLabel', 'cofLabelEconomic', 
				'cofLabelSafety', 'cofLabelEnvironment', 'riskLevel'];

  dataSource = new MatTableDataSource<PartRiskAssessmentDetail>([]);
  lastAssessedOn = new Date();
  
  selection = new SelectionModel<PartRiskAssessmentDetail>(true, []);

  loading = false;
  parts: PartRiskAssessmentDetail[] = [];
  
  edited = false;
  updatedParts : PartRiskAssessmentDetail[] = [];
  
  filterValue = signal('');
  
  // Filter parameters
  probability = '';
  consequence = '';
  cofType = '';
  risk = '';
  category = 'Current'; // Defaults to Current
  
  // Get references to the Paginator and Sort components
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  
  private inspectionService = inject(InspectionService);

  
  constructor(private riskService: RiskMgmtService,
	          private riskMatrixService: RiskMatrixService, 
              private snackBar: MatSnackBar,
			  private dialog: MatDialog,
			  private router: Router,
			  private route: ActivatedRoute) {}
			  
  async ngOnInit() {
	this.route.queryParamMap.subscribe(params => {
	  this.probability = params.get('probability') || '';
	  this.category = params.get('category') || 'Current';
	  this.consequence = params.get('consequence') || '';
	  this.risk = params.get('risk') || '';
	  this.cofType = params.get('cof_type') || '';
	  this.loadData(this.category, this.probability, this.consequence, this.cofType, this.risk);	  
	});
  }
  
  async loadData(category: string, probability : string, consequence : string, cofType: string, risk: string) {
	this.loading = true;

	try {
	  let parts = await lastValueFrom(this.riskService.getPartRiskRanking());
	  //console.log("Risk data:" + JSON.stringify(parts));
	  let mappedParts = this.riskService.mapParts(parts);
	  //console.log("Mapped risk data:" + JSON.stringify(mappedParts));

	  this.dataSource.data = mappedParts;
	  this.loading = false;
	  
	  // Filter data
	  if(this.dataSource.data) {
		   this.dataSource.paginator = this.paginator;
		   this.dataSource.sort = this.sort;	
	  }
	  
	  this.applyFilter(null, category, probability, consequence, cofType, risk);

	} catch (error) {
	  console.error('Error loading risk ranking data:', error);
	  this.snackBar.open('Error loading risk ranking data.', 'Close', {
	    duration: 5000,
	    horizontalPosition: 'center',
	    verticalPosition: 'top'
	  });
	} finally {
	  this.loading = false;
	}
  }//loadData()

  getRiskColor(riskValue: string): string {
	return RiskUtil.getRiskColor(riskValue);
  }
  
  /**
   * Returns either currentPofLabel or futurePofLabel based on the categoryValue.
   */
  public getPoFLabel(element: any): string {
      // Note: Use a comparison that matches the logic used to set the categoryValue
      if (this.category === 'Current') {
          return element.currentPofLabel;
      } 
      // Add other categories if needed, otherwise default to futurePofLabel
      return element.futurePofLabel;
  }
  
  /**
   * Applies the filter value to the table data source.
   * @param event The keyboard event from the search input.
   */
  applyFilter(event: Event | null, category? : string, probability? : string, consequence?: string, 
				cofType?: string, risk?: string) {
	let search = this.filterValue();
	if (event) {
	  search = (event.target as HTMLInputElement).value.trim().toLowerCase();
	  this.filterValue.set(search);
	}
	
	// Create the filter state object, prioritizing URL params if provided
	const filterState: FilterParams = {
	  search,
	  probability: probability?? this.probability,
	  consequence: consequence?? this.consequence,
	  cofType: cofType?? this.cofType,
	  risk: risk?? this.risk
	};

	this.dataSource.filterPredicate = (data: PartRiskAssessmentDetail, filter: string): boolean => {
	  const parsedFilter: FilterParams = JSON.parse(filter);
	  const searchMatch = !parsedFilter.search || 
	  		Object.values(data).join(' ').toLowerCase().includes(parsedFilter.search);
			
	  const pofLabel = category === 'Current' ? data.currentPofLabel.toLowerCase() :
	  						data.futurePofLabel.toLowerCase();
	  const probabilityMatch = !parsedFilter.probability ||
	  		pofLabel.toLowerCase() === parsedFilter.probability.toLowerCase();
			
	  let cof = '';
	  if(parsedFilter.cofType == 'Economic') cof = data.cofEconomic;
	  if(parsedFilter.cofType == 'Safety') cof = data.cofSafety;
	  if(parsedFilter.cofType == 'Environment') cof = data.cofEnvironment;
	  let cofCat = this.riskMatrixService.getCofCategory(cof)
	  const consequenceMatch = !parsedFilter.consequence ||
	  		cofCat.toLowerCase() === parsedFilter.consequence.toLowerCase();
			
	  const riskMatch = !parsedFilter.risk ||
					data.riskLevel.toLowerCase() === parsedFilter.risk.toLowerCase();
			
	  return searchMatch && probabilityMatch && consequenceMatch && riskMatch;
	};

	this.dataSource.filter = JSON.stringify(filterState);
	
    // Reset to the first page if filtering hides the current page
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  /**
   * Clears the filter value.
   */
  clearFilter() {
	this.filterValue.set('');
	this.applyFilter(null);
  }  
  
    /** Whether the number of selected elements matches the total number of rows. */
    isAllSelected() {
      const numSelected = this.selection.selected.length;
      const numRows = this.dataSource.data.length;
      return numSelected === numRows;
    }

    /** Selects all rows if they are not all selected; otherwise clear selection. */
    toggleAllRows() {
      if (this.isAllSelected()) {
        this.selection.clear();
        return;
      }

      this.selection.select(...this.dataSource.data);
    }

    /** The label for the checkbox on the passed row */
    checkboxLabel(row?: PartRiskAssessmentDetail): string {
      if (!row) {
        return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
      }
      return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.partId + 1}`;
    }
	
	/** Show Edit Dialog */
	onEditClick() {
		const dialogRef = this.dialog.open(PartRiskEditDialogComponent, {
		  width: '400px',
		  data: {
		    parts: this.selection.selected,
		    count: this.selection.selected.length
		  },
		});

		dialogRef.afterClosed().subscribe(updatedParts => {
		  if (updatedParts) {
			this.updatedParts = [];
		    // Find and update the assets in the main data source
		    const newDataSourceData = [...this.dataSource.data];
		    updatedParts.forEach((updatedPart: PartRiskAssessmentDetail) => {
				let dbPart = updatedPart;
				this.updatedParts.push(dbPart);
				
		      	const index = newDataSourceData.findIndex(a => a.partId === updatedPart.partId);
		      	if (index !== -1) {
		        	newDataSourceData[index] = updatedPart;
					this.edited = true;
		      	}
		    });
		    this.dataSource.data = newDataSourceData;
		    this.selection.clear();
		  }
		});
	}//onEdit()
	
	onExportExcel() {
		//alert("Export to Excel");
		/* Get the raw data from the data source */
		const data = this.dataSource.data;

		/* Create a worksheet from the JSON data */
		const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);

		/* Create a workbook and add the worksheet */
		const wb: XLSX.WorkBook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Risk Ranking');

		/* Save the file */
		const timestamp = Date.now();
		const fileName = `risk_ranking_table_${timestamp}.xlsx`;
		XLSX.writeFile(wb, fileName);
		
		this.snackBar.open('Excel file exported as ' + fileName, 'Close', {
		  duration: 5000,
		  horizontalPosition: 'center',
		  verticalPosition: 'top'
		});
	}//end exportToExcel()
	
	async planInspection() {
		let partsForInspection: PartRiskAssessmentDetail[] = this.selection.selected;
		
		//alert(partsForInspection.length + " parts seleced for inspection..");
		//alert("Selected parts for inspection:" + JSON.stringify(partsForInspection));

		this.loading = true;
		try {
	  	    // Use lastValueFrom to convert the Observable to a Promise
	  	    await lastValueFrom(this.inspectionService.createInspectionPlans(partsForInspection));
	  	    this.snackBar.open('Inspection plan saved successfully! ✅', 'Close', { 
	  	        duration: 5000,
	  	        horizontalPosition: 'center',
	  	        verticalPosition: 'top'
	  	    });
			  
			this.router.navigate(['/inspection/planning'])
	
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
	}//end planInspection()
	
	// Save the edited assets
	async onSaveClick() {
		if (!this.edited) {
		    this.snackBar.open('No changes detected to save.', 'Close', { duration: 3000 });
		    return;
		}

		this.loading = true;

		try {
		    // Use lastValueFrom to convert the Observable to a Promise
			//alert(JSON.stringify(this.updatedParts));
		    await lastValueFrom(this.riskService.savePartRiskRanking(this.updatedParts));
		    
		    this.edited = false; // Reset the edited flag on successful save
		    this.snackBar.open('Risk ranking saved successfully! ✅', 'Close', { 
		        duration: 5000,
		        horizontalPosition: 'center',
		        verticalPosition: 'top'
		    });
		    
		    // Optionally, reload data to ensure sync, or just rely on the edited=false reset
		    // this.loadData(this.probability, this.consequence, this.risk);

		} catch (error) {
		    console.error('Error saving risk ranking data:', error);
		    this.snackBar.open('Error saving risk ranking data. Please try again.', 'Close', {
		        duration: 5000,
		        horizontalPosition: 'center',
		        verticalPosition: 'top'
		    });
		} finally {
		    this.loading = false;
		}
	}//end onSave()
	
	onImportExcel() : void {
		alert("To be implemented...");
	}
	
	navigateToPartDetail(partId: number) {
		this.router.navigate(['/risk/parts', partId], {
			state: { fromRanking: true }
		});
	}

}//end RiskRankingComponent
