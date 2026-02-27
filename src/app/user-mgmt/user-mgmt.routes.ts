/**
 * User Management Routes
 * 
 * Change History
 * ==============
 * 23 Aug, 2025: Created
 * 22 Nov, 2025: Added Change Password route
 */
import { Routes } from '@angular/router';
import { UserComponent } from './components/user/user.component';
import { RolesComponent } from './components/roles/roles.component';
import { PermissionsComponent } from './components/permissions/permissions.component';
import { UmDashboardComponent } from './components/um-dashboard/um-dashboard.component';
import { UserManagementComponent } from './components/user-management.component';


export const USER_MGMT_ROUTES: Routes = [
  { path: '', component: UserManagementComponent },
  { path: 'dashboard', component: UmDashboardComponent },
  { path: 'user', component: UserComponent },
  { path: 'roles', component: RolesComponent },
  { path: 'permissions', component: PermissionsComponent }
];