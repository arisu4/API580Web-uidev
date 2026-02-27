/**
 * Main App Routes
 * 
 * Change History
 * ==============
 * 01 Jan, 2026: Added cost and repair managment modules
 * 23 Aug, 2025: Created
 */

import { Routes } from '@angular/router';

import { DashboardComponent } from './dashboard-mgmt/components/dashboard/dashboard.component';
import { AccessDeniedComponent } from './auth/components/access-denied/access-denied.component';
import { DataLoadingComponent } from './shared/components/data-loading/data-loading.component';
import { LoginComponent } from './auth/components/login/login.component';
import { ForgotPasswordComponent } from './auth/components/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './auth/components/reset-password/reset-password.component';
import { AssetManagementComponent } from './asset-mgmt/components/asset-home/asset-management.component';

import { RiskHomeComponent } from './risk-mgmt/risk-home.component';
import { AnalystDashboardComponent } from './risk-mgmt/components/risk-analysis/analyst-dashboard.component';

import { UserManagementComponent } from './user-mgmt/components/user-management.component';
import { SystemSettingComponent } from './system-mgmt/components/system-setting/system-setting.component';

import { InspectionHomeComponent } from './inspection-mgmt/components/inspection-home.component';

import { CostMgmtHomeComponent } from './cost-mgmt/components/cost-home.component';
import { RepairMgmtHomeComponent } from './repair-mgmt/components/repair-home.component';

import { MyProfileComponent } from './user-mgmt/components/my-profile/my-profile.component';

import { AuthGuard, AssetManagementGuard, UserManagementGuard, 
	InspectionGuard, SeniorInspectionGuard, CostManagementGuard, RepairManagementGuard,
    RiskManagementGuard} from './auth/services/auth.guard';

import {ASSET_MGMT_ROUTES} from './asset-mgmt/asset-mgmt.routes';
import {RISK_MGMT_ROUTES} from './risk-mgmt/risk-mgmt.routes';
import {USER_MGMT_ROUTES} from './user-mgmt/user-mgmt.routes';
import {SYSTEM_MGMT_ROUTES} from './system-mgmt/system-mgmt.routes';
import {INSPECTION_MGMT_ROUTES, APPROVAL_MGMT_ROUTES} from './inspection-mgmt/inspection-mgmt.routes';
import {REPAIR_MGMT_ROUTES} from './repair-mgmt/repair-mgmt.routes';
import {COST_MGMT_ROUTES} from './cost-mgmt/cost-mgmt.routes';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'dataloading', component: DataLoadingComponent },
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  { path: 'my-profile', 
    component: MyProfileComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  { path: 'access-denied', 
    component: AccessDeniedComponent
  },
  {
    path: 'asset-home',
    component: AssetManagementComponent, 
    canActivate: [AuthGuard, AssetManagementGuard],
    children: ASSET_MGMT_ROUTES
  },
  {
    path: 'risk',
    component: RiskHomeComponent,
    canActivate: [AuthGuard, RiskManagementGuard],
    children: RISK_MGMT_ROUTES
  },
  {
     // This is for analyst users
     path: 'analyst-dashboard',
     component: AnalystDashboardComponent,
     canActivate: [AuthGuard, AssetManagementGuard]
   },
   
   {
      path: 'cost',
      component: CostMgmtHomeComponent,
      canActivate: [AuthGuard, CostManagementGuard],
      children: COST_MGMT_ROUTES
   },
   
   {
      path: 'repair',
      component: RepairMgmtHomeComponent,
      canActivate: [AuthGuard, RepairManagementGuard],
      children: REPAIR_MGMT_ROUTES
   },
   
  {
    path: 'user',
    component: UserManagementComponent, // This can be a parent component that acts as an outlet for children
    canActivate: [AuthGuard, UserManagementGuard],
    children: USER_MGMT_ROUTES
  },
  {
    path: 'system',
    component: SystemSettingComponent, // This can be a parent component that acts as an outlet for children
    canActivate: [AuthGuard],
    children: SYSTEM_MGMT_ROUTES
  },
  {
	// This is for admins users
    path: 'inspection',
    component: InspectionHomeComponent,
    canActivate: [AuthGuard, InspectionGuard],
    children: INSPECTION_MGMT_ROUTES
  },
  {
  	// This is for Senior Inspector Engineer
      path: 'approval',
      component: InspectionHomeComponent,
      canActivate: [AuthGuard, SeniorInspectionGuard],
	  children: APPROVAL_MGMT_ROUTES
  },
  
  { path: '**', redirectTo: '/login' } // Wildcard route for any other invalid path
];