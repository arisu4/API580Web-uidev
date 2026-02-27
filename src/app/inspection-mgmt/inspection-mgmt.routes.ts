/**
 * Inspection Management Routes
 * 
 * Change History
 * ==============
 * 06 Dec, 2025: DLR and CML management
 * 27 Oct, 2025: Anomaly register
 * 29 Aug, 2025: Inspection Plan Component
 * 23 Aug, 2025: Created
 */

import { Routes } from '@angular/router';
import { InspectionMgmtHomeComponent } from './components/inspection/inspection-mgmt-home.component';
import { InspectorDashboardComponent } from './components/inspection/inspector-dashboard.component';
import { InspectionPlanComponent } from './components/inspection/inspectionplan.component';
import { InspectionComponent } from './components/inspection/inspection.component';
import { InspectionDetailsComponent } from './components/inspection/inspection-details.component';
import { InspectionHistoryComponent } from './components/inspection/inspection-history.component';
import { InspectionFormSelectorComponent } from './components/inspection/inspection-form.component';

import { CMLListComponent } from './components/cml/cml-list.component';

import { NDTComponent } from './components/ndt/ndt.component';
import { ScheduleComponent } from './components/schedule/schedule.component';

import { ApproverComponent } from './components/inspection/workflow/approver.component';
import { InspectionReportsComponent } from './components/reports/reports.component';


export const INSPECTION_MGMT_ROUTES: Routes = [
  { path: '', component: InspectionMgmtHomeComponent },

  { path: 'dashboard', component: InspectorDashboardComponent },

  { path: 'cml', component: CMLListComponent },
  
  { path: 'ndt', component: NDTComponent },
  { path: 'schedule', component: ScheduleComponent },
    
  { path: 'reports', component: InspectionReportsComponent },

  { path: 'list', component: InspectionComponent },  
  { path: 'planning', component: InspectionPlanComponent },
  { path: ':id', component: InspectionDetailsComponent },
  { path: ':id/history', component: InspectionHistoryComponent },
  { path: ':id/report/:formType', component: InspectionFormSelectorComponent },
  
];

export const APPROVAL_MGMT_ROUTES: Routes = [
  { path: '', component: InspectionMgmtHomeComponent },
  { path: 'dashboard', component: InspectorDashboardComponent },
  { path: 'list', component: ApproverComponent },
];