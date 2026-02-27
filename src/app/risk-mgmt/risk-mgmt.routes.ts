/**
 * Risk Management Routes
 * 
 * Change History
 * ==============
 * 21 Dec, 2025: Added cost analysis
 * 16 Oct, 2025: Added Full Risk Table
 * 23 Aug, 2025: Created
 */
import { Routes } from '@angular/router';

import { PreInspectionComponent } from './components/preinspection/preinspection.component';

import { RiskAnalysisComponent } from './components/risk-analysis/risk-analysis.component';
import { RiskAssessmentComponent } from './components/risk-analysis/risk-assessment.component';
import { RiskMatrixDefinitionComponent } from './components/risk-analysis/risk-matrixdef.component';
import { RiskTableComponent } from './components/risk-analysis/risk-table.component';

import { AssetRiskMatrixComponent } from './components/asset-risk-analysis/assetrisk-matrix.component';
import { AssetRiskRankingComponent } from './components/asset-risk-analysis/assetrisk-ranking.component';
import { AssetRiskHistoryComponent } from './components/asset-risk-analysis/assetrisk-history.component';

import { PartRiskMatrixComponent } from './components/part-risk-analysis/partrisk-matrix.component';
import { PartRiskRankingComponent } from './components/part-risk-analysis/partrisk-ranking.component';
import { PartRiskHistoryComponent } from './components/part-risk-analysis/partrisk-history.component';

import { SummaryRiskReportComponent } from './components/risk-report/summaryrisk-report.component';
import { AssetRiskReportComponent } from './components/risk-report/assetrisk-report.component';

import { RiskTrendsComponent } from './components/risk-trends/risk-trends.component';
import { TrendDetailsComponent } from './components/risk-trends/trend-details.component';

export const RISK_MGMT_ROUTES: Routes = [
  { path: '', redirectTo: 'assessment', pathMatch: 'full' },
  { path: 'pre-inspection', component: PreInspectionComponent },

  { path: 'analysis', component: RiskAnalysisComponent },
  { path: 'assessment', component: RiskAssessmentComponent },
  { path: 'matrix', component: RiskMatrixDefinitionComponent },
  { path: 'table', component: RiskTableComponent },
  
  { path: 'assets/matrix', component: AssetRiskMatrixComponent },
  { path: 'assets/ranking', component: AssetRiskRankingComponent },
  { path: 'assets/:id', component: AssetRiskHistoryComponent },

  { path: 'parts/matrix', component: PartRiskMatrixComponent },
  { path: 'parts/ranking', component: PartRiskRankingComponent },
  { path: 'parts/:id', component: PartRiskHistoryComponent },

  { path: 'reports', component: SummaryRiskReportComponent },
  { path: 'reports/:id', component: AssetRiskReportComponent },
  
  { path: 'trends', component: RiskTrendsComponent },
  { path: 'trends/:partId', component: TrendDetailsComponent }

];