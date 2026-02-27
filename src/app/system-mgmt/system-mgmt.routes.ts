/**
 * Asset Management Routes
 * 
 * Change History
 * ==============
 * 23 Aug, 2025: Created
 * 20 Jan, 2025: Replaced UserManagementGuard with generic createPermGuard
 */

import { Routes } from '@angular/router';
import { PageUnderConstructionComponent } from '../misc/page-under-construction.component';
import { MasterDataComponent } from './components/master-data/master-data.component';
import { ViewSettingsComponent } from './components/view-settings/view-settings.component';
import { GeneralSettingComponent } from './components/general-setting/general-setting.component';
import { JobTrackingComponent } from './components/job-tracking/job-tracking.component';
import { AuthGuard,AssetManagementGuard, createPermGuard } from '../auth/services/auth.guard';

export const SYSTEM_MGMT_ROUTES: Routes = [
  { path: 'master-data', component: MasterDataComponent, canActivate: [AuthGuard, createPermGuard('SM', 'MASTER_DATA', 'R')] },
  { path: 'general-settings', component: GeneralSettingComponent, canActivate: [AuthGuard, createPermGuard('SM', 'GENERAL_SETTINGS', 'R')] },
  { path: 'view-settings', component: ViewSettingsComponent, canActivate: [AuthGuard, createPermGuard('SM', 'VIEW_SETTINGS', 'R')] },
  { path: 'backup', component: PageUnderConstructionComponent, canActivate: [AuthGuard, createPermGuard('SM', 'BACKUP', 'R')] },
  { path: 'job-tracking', component: JobTrackingComponent, canActivate: [AuthGuard,createPermGuard('SM', 'JOBHISTORY', 'R')] }
];