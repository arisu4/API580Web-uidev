/**
 * Risk Ranking
 * 
 * Change history
 * ==============
 * 26 Sep, 2025: Save to DB
 * 23 Sep, 2025: Export to Excel, Plan Inspection
 * 22 Sep, 2025: Select and Edit
 * 12 Sep, 2025: Filtering based on passed parameters
 * 02 Sep, 2025: Created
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

import {AssetRiskEditDialogComponent} from './assetrisk-edit.component';

import { CommonModule, NgStyle } from '@angular/common';

import { lastValueFrom } from 'rxjs';

import * as XLSX from 'xlsx';

import { InspectionService } from '../../../inspection-mgmt/services/inspection.service';
import { RiskMgmtService } from '../../services/riskmgmt.service';
import { Asset, DBAsset } from '../../../core/model/asset';

import { RiskUtil } from '../risk-analysis/riskutil';

interface FilterParams {
  search : string,
  probability: string;
  consequence: string;
  risk: string;
}

@Component({
  selector: 'asset-risk-ranking',
  imports: [RouterLink, MatCardModule, MatTableModule, MatSortModule, MatButtonModule, MatIconModule,
	        MatPaginatorModule, MatProgressSpinnerModule, MatSnackBarModule, MatCheckboxModule,
			MatFormFieldModule, MatInputModule, MatTooltipModule, MatMenuModule,
	        CommonModule, NgStyle],
  templateUrl: './assetrisk-ranking.component.html',
  styleUrl: './assetrisk-ranking.component.scss' 
})
export class AssetRiskRankingComponent implements OnInit {
  displayedColumns: string[] = ['select', 'assetName', 'pof', 'cof', 'riskLevel'];
  dataSource = new MatTableDataSource<Asset>([]);
  lastAssessedOn = new Date();
  
  selection = new SelectionModel<Asset>(true, []);

  loading = false;
  assets: Asset[] = [];
  
  edited = false;
  updatedAssets : DBAsset[] = [];
  
  filterValue = signal('');
  
  // Filter parameters
  probability = '';
  consequence = '';
  risk = '';
  
  // Get references to the Paginator and Sort components
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  
  private inspectionService = inject(InspectionService);

  
  constructor(private riskService: RiskMgmtService, 
              private snackBar: MatSnackBar,
			  private dialog: MatDialog,
			  private router: Router,
			  private route: ActivatedRoute) {}
			  
  async ngOnInit() {
	this.route.queryParamMap.subscribe(params => {
	  this.probability = params.get('probability') || '';
	  this.consequence = params.get('consequence') || '';
	  this.risk = params.get('risk') || '';
	  this.loadData(this.probability, this.consequence, this.risk);	  
	});
  }
  
  async loadData(probability : string, consequence : string, risk: string) {
	this.loading = true;

	try {
	  let assets = await lastValueFrom(this.riskService.getAssetRiskRanking());
	  this.dataSource.data = RiskUtil.map(assets);
	  this.loading = false;
	  
	  // Filter data
	  if(this.dataSource.data) {
		   this.dataSource.paginator = this.paginator;
		   this.dataSource.sort = this.sort;	
	  }
	  
	  this.applyFilter(null, probability, consequence, risk);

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
   * Applies the filter value to the table data source.
   * @param event The keyboard event from the search input.
   */
  applyFilter(event: Event | null, probability? : string, consequence?: string, risk?: string) {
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
	  risk: risk?? this.risk
	};

	this.dataSource.filterPredicate = (data: Asset, filter: string): boolean => {
	  const parsedFilter: FilterParams = JSON.parse(filter);
	  const searchMatch = !parsedFilter.search || 
	  		Object.values(data).join(' ').toLowerCase().includes(parsedFilter.search);
	  const probabilityMatch = !parsedFilter.probability ||
	  		data.pof.toLowerCase() === parsedFilter.probability.toLowerCase();
	  const consequenceMatch = !parsedFilter.consequence ||
	  		data.cof.toLowerCase() === parsedFilter.consequence.toLowerCase();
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
    checkboxLabel(row?: Asset): string {
      if (!row) {
        return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
      }
      return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.id + 1}`;
    }
	
	/** Show Edit Dialog */
	onEditClick() {
		const dialogRef = this.dialog.open(AssetRiskEditDialogComponent, {
		  width: '400px',
		  data: {
		    assets: this.selection.selected,
		    count: this.selection.selected.length
		  },
		});

		dialogRef.afterClosed().subscribe(updatedAssets => {
		  if (updatedAssets) {
			this.updatedAssets = [];
		    // Find and update the assets in the main data source
		    const newDataSourceData = [...this.dataSource.data];
		    updatedAssets.forEach((updatedAsset: Asset) => {
				let dbAsset = {
					assetId : updatedAsset.id,
					assetName: updatedAsset.assetName,
					pofValue: 100,
					cofValue: 200,
					riskLevel: updatedAsset.riskLevel
				};
				this.updatedAssets.push(dbAsset);
				
		      	const index = newDataSourceData.findIndex(a => a.id === updatedAsset.id);
		      	if (index !== -1) {
		        	newDataSourceData[index] = updatedAsset;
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
	
	planInspection(): void {
		this.inspectionService.setSelectedAssets(this.selection.selected);
	    this.router.navigate(['/inspection/planning']);
	}
	
	// Save the edited assets
	async onSaveClick() {
		if (!this.edited) {
		    this.snackBar.open('No changes detected to save.', 'Close', { duration: 3000 });
		    return;
		}

		this.loading = true;

		try {
		    // Use lastValueFrom to convert the Observable to a Promise
		    await lastValueFrom(this.riskService.saveAssetRiskRanking(this.updatedAssets));
		    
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

}//end RiskRankingComponent
