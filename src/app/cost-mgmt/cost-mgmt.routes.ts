/**
 * Cost Management Routes
 * 
 * Change History
 * ==============
 * 01 Jan, 2026: Created
 */
import { Routes } from '@angular/router';

import {CostMgmtHomeComponent} from './components/cost-home.component'
import { CostAnalysisComponent } from './components/cost-analysis/cost-analysis.component';

export const COST_MGMT_ROUTES: Routes = [
  { path: '', component: CostMgmtHomeComponent },
  { path: 'cost-analysis', component: CostAnalysisComponent },

];