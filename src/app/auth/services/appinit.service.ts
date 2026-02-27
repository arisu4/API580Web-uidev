/**
 * App Initializer - creates the security token
 * 
 * Change History
 * ==============
 * 16 Sep, 2025: Using expirable cookie service instead of localStorage
 * 13 Sep, 2025: Created
 */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import {CookieService} from 'ngx-cookie-service';

import { environment } from '../../../environments/environment';

export interface AuthResponse {
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppInitService {
	
  private readonly apiUrl = `${environment.apiBaseUrl}/api/auth/token`;

  constructor(private http: HttpClient, 
	          private cookieService: CookieService) {}

  public async getAuthToken(): Promise<any> {
    const loginRequest = {

    };

    try {
      // Make the API call to your Spring Boot /api/auth/token endpoint
	  console.log("AppInit Getting authentication token..");
      const response = await firstValueFrom(
        this.http.post<AuthResponse>(this.apiUrl, loginRequest)
      );

      // Store the token in local storage
	  const expiresAfterOneDay = 1; // 1 day
	  this.cookieService.set('jwt_token', response.token, expiresAfterOneDay);

      return Promise.resolve(true);

    } catch (error) {
      console.error('Failed to get auth token on app initialization:', error);
      return Promise.resolve(false);
    }
  }
}