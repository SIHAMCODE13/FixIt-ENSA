import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from '../api';
import { Page, ProfileType, Role, User } from '../models';

export interface UserForm {
  fullName: string;
  email?: string;
  password?: string | null;
  role: Role;
  profileType: ProfileType;
  phone: string | null;
  active?: boolean;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  list(q: string, role: string, page: number, size: number): Observable<Page<User>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (q.trim()) params = params.set('q', q.trim());
    if (role) params = params.set('role', role);
    return this.http.get<Page<User>>(`${API}/users`, { params });
  }

  technicians(): Observable<User[]> {
    return this.http.get<User[]>(`${API}/users/technicians`);
  }

  create(body: UserForm): Observable<User> {
    return this.http.post<User>(`${API}/users`, body);
  }

  update(id: number, body: UserForm): Observable<User> {
    return this.http.put<User>(`${API}/users/${id}`, body);
  }
}
