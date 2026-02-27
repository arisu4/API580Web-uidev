/**
 * Repir Management Routes
 * 
 * Change History
 * ==============
 * 01 Jan, 2026: Created
 */

import { Routes } from '@angular/router';

import { RepairMgmtHomeComponent } from './components/repair-home.component';
import { AnomalyRegisterComponent } from './components/anomaly/anomaly-register.component';

import { DLRRegisterComponent } from './components/dlr/dlr-register.component';

export const REPAIR_MGMT_ROUTES: Routes = [
  { path: '', component: RepairMgmtHomeComponent },

  { path: 'dlr', component: DLRRegisterComponent },
  { path: 'anomalies', component: AnomalyRegisterComponent }
  
];