import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UserDTO {
  id?: number;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  userid: string;
  email: string;
  passwordChangeRequired?: boolean;
  lastLoggedIn?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserCreateDTO {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  userid: string;
  email: string;
  password: string;
  passwordChangeRequired?: boolean;
  status?: string;
  roleIds?: number[];
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiBaseUrl}/api/um/user`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<UserDTO[]> {
    return this.http.get<UserDTO[]>(this.apiUrl);
  }

  getById(id: number): Observable<UserDTO> {
    return this.http.get<UserDTO>(`${this.apiUrl}/${id}`);
  }

  create(data: UserCreateDTO): Observable<UserDTO> {
    return this.http.post<UserDTO>(this.apiUrl, data);
  }

  update(id: number, data: UserDTO): Observable<UserDTO> {
    return this.http.put<UserDTO>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  geCurrentUser(): Observable<UserDTO> {
    return this.http.get<UserDTO>(`${environment.apiBaseUrl}/api/um/userprofile/get-profile`);
  }

  updateProfile(data: UserDTO): Observable<UserDTO> {
    return this.http.put<UserDTO>(`${environment.apiBaseUrl}/api/um/userprofile/update-profile`, data);
  }

  changePassword(data: ChangePasswordDTO): Observable<ChangePasswordResponse> {
    return this.http.post<ChangePasswordResponse>(`${environment.apiBaseUrl}/api/um/userprofile/change-password`, data);
  }
}
