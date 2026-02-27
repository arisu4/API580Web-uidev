/**
 * Asset Management Routes
 * 
 * Change History
 * ==============
 * 23 Aug, 2025: Created
 * 28 Aug, 2025: Added Parts component route
 */
import { Routes } from '@angular/router';
import { AssetManagementComponent } from './components/asset-home/asset-management.component';
import { FacilityComponent } from './components/facility/facility.component';
import { ProcessUnitComponent } from './components/process-unit/process-unit.component';
import { CorrosionLoopComponent } from './components/corrosion-loop/corrosion-loop.component';
import { EquipmentComponent } from './components/equipment/equipment.component';
import { AssetComponent } from './components/asset/asset.component';
import { PartComponent } from './components/part/part.component';
import { AssetDashboardComponent } from './components/asset-dashboard/asset-dashboard.component';

export const ASSET_MGMT_ROUTES: Routes = [
  { path: 'dashboard', component: AssetDashboardComponent },
  { path: 'facility', component: FacilityComponent },
  { path: 'process-unit', component: ProcessUnitComponent },
  { path: 'corrosion-loop', component: CorrosionLoopComponent },
  { path: 'equipment', component: EquipmentComponent },
  { path: 'asset', component: AssetComponent },
  { path: 'parts', component: PartComponent },
];