import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { RouterModule } from '@angular/router';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent, ChartConstructorType } from 'highcharts-angular';

interface UserStatistics {
  totalUsers: number;
  activeUsers: number;
  loggedInUsers: number;
  inactiveUsers: number;
}

interface UserStatRow {
  category: string;
  count: number;
  level: number; // 0 = top level, 1 = sub-category, 2 = sub-sub-category
  isParent?: boolean;
}

interface RoleDistribution {
  roleName: string;
  userCount: number;
  percentage: number;
}

@Component({
  selector: 'app-um-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    RouterModule,
    HighchartsChartComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './um-dashboard.component.html',
  styleUrls: ['./um-dashboard.component.scss']
})
export class UmDashboardComponent implements OnInit {
  
  // User statistics
  userStats: UserStatistics = {
    totalUsers: 150,
    activeUsers: 120,
    loggedInUsers: 45,
    inactiveUsers: 18  // Not logged in for > 7 days
  };

  // Calculated value: active but not currently logged in
  get notLoggedInActiveUsers(): number {
    return this.userStats.activeUsers - this.userStats.loggedInUsers;
  }

  get nonActiveUsers(): number {
    return this.userStats.totalUsers - this.userStats.activeUsers;
  }

  // User statistics table data
  userStatsTable: UserStatRow[] = [];
  userStatsColumns: string[] = ['category', 'count'];

  // Role distribution data
  roleDistribution: RoleDistribution[] = [
    { roleName: 'Admin', userCount: 5, percentage: 3.3 },
    { roleName: 'Inspector', userCount: 35, percentage: 23.3 },
    { roleName: 'Analyst', userCount: 40, percentage: 26.7 },
    { roleName: 'Senior Inspection Engineer', userCount: 25, percentage: 16.7 },
    { roleName: 'Viewer', userCount: 45, percentage: 30.0 }
  ];

  displayedColumns: string[] = ['roleName', 'userCount', 'percentage'];

  // Highcharts configuration
  Highcharts: typeof Highcharts = Highcharts;
  userStatsChartOptions: Highcharts.Options = {};
  roleChartOptions: Highcharts.Options = {};
  updateFlag: boolean = false;

  constructor() { }

  ngOnInit(): void {
    this.prepareUserStatsTable();
    this.setupUserStatsPieChart();
    this.setupRolePieChart();
  }

  prepareUserStatsTable(): void {
    const notLoggedInActive = this.notLoggedInActiveUsers;
    const nonActive = this.nonActiveUsers;
    
    this.userStatsTable = [
      { category: 'Total Users', count: this.userStats.totalUsers, level: 0, isParent: true },
      { category: 'Active Users', count: this.userStats.activeUsers, level: 1, isParent: true },
      { category: 'Currently Logged In', count: this.userStats.loggedInUsers, level: 2 },
      { category: 'Not Logged In (Active)', count: notLoggedInActive, level: 2 },
      { category: 'Non-Active Users', count: nonActive, level: 1, isParent: true },
      { category: 'Inactive (>7 Days)', count: this.userStats.inactiveUsers, level: 2 }
    ];
  }

  setupUserStatsPieChart(): void {
    const notLoggedInActive = this.notLoggedInActiveUsers;
    const nonActive = this.nonActiveUsers;
    
    this.userStatsChartOptions = {
      chart: {
        type: 'pie',
        height: 220
      },
      title: {
        text: '',
        style: { display: 'none' }
      },
      tooltip: {
        pointFormat: '<b>{point.y}</b> users ({point.percentage:.1f}%)'
      },
      plotOptions: {
        pie: {
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {
            enabled: true,
            format: '{point.y}',
            distance: 5,
            style: {
              fontSize: '9px',
              fontWeight: 'normal'
            }
          },
          showInLegend: false,
          size: '95%'
        }
      },
      series: [{
        name: 'Users',
        type: 'pie',
        innerSize: '40%',
        data: [
          { 
            name: 'Logged In', 
            y: this.userStats.loggedInUsers, 
            color: '#2196f3' 
          },
          { 
            name: 'Active (Not Logged In)', 
            y: notLoggedInActive, 
            color: '#4caf50' 
          },
          { 
            name: 'Inactive (>7 Days)', 
            y: this.userStats.inactiveUsers, 
            color: '#ff9800' 
          },
          { 
            name: 'Other Non-Active', 
            y: nonActive - this.userStats.inactiveUsers, 
            color: '#f44336' 
          }
        ]
      }],
      credits: {
        enabled: false
      }
    };
  }

  setupRolePieChart(): void {
    this.roleChartOptions = {
      chart: {
        type: 'pie',
        height: 220
      },
      title: {
        text: '',
        style: { display: 'none' }
      },
      tooltip: {
        pointFormat: '<b>{point.y}</b> users ({point.percentage:.1f}%)'
      },
      plotOptions: {
        pie: {
          allowPointSelect: true,
          cursor: 'pointer',
          dataLabels: {
            enabled: true,
            format: '{point.percentage:.0f}%',
            distance: 5,
            style: {
              fontSize: '9px',
              fontWeight: 'normal'
            }
          },
          showInLegend: false,
          size: '95%'
        }
      },
      series: [{
        name: 'Users',
        type: 'pie',
        data: this.roleDistribution.map(role => ({
          name: role.roleName,
          y: role.userCount
        }))
      }],
      credits: {
        enabled: false
      }
    };
    this.updateFlag = true;
  }
}
