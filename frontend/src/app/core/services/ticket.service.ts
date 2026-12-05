import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from '../api';
import { Page, Priority, Ticket, TicketFilter, TicketHistory } from '../models';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);

  list(f: TicketFilter): Observable<Page<Ticket>> {
    let params = new HttpParams()
      .set('page', f.page)
      .set('size', f.size)
      .set('sortBy', f.sortBy)
      .set('direction', f.direction);
    if (f.q && f.q.trim()) params = params.set('q', f.q.trim());
    if (f.status) params = params.set('status', f.status);
    if (f.priority) params = params.set('priority', f.priority);
    if (f.category) params = params.set('category', f.category);
    if (f.building) params = params.set('building', f.building);
    return this.http.get<Page<Ticket>>(`${API}/tickets`, { params });
  }

  get(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${API}/tickets/${id}`);
  }

  history(id: number): Observable<TicketHistory[]> {
    return this.http.get<TicketHistory[]>(`${API}/tickets/${id}/history`);
  }

  create(form: FormData): Observable<Ticket> {
    return this.http.post<Ticket>(`${API}/tickets`, form);
  }

  assign(id: number, technicianId: number, priority: Priority | null): Observable<Ticket> {
    return this.http.patch<Ticket>(`${API}/tickets/${id}/assign`, { technicianId, priority });
  }

  start(id: number): Observable<Ticket> {
    return this.http.patch<Ticket>(`${API}/tickets/${id}/start`, {});
  }

  resolve(id: number, note: string): Observable<Ticket> {
    return this.http.patch<Ticket>(`${API}/tickets/${id}/resolve`, { note });
  }

  validate(id: number, approved: boolean, comment: string): Observable<Ticket> {
    return this.http.patch<Ticket>(`${API}/tickets/${id}/validate`, { approved, comment });
  }

  photo(filename: string): Observable<Blob> {
    return this.http.get(`${API}/files/${filename}`, { responseType: 'blob' });
  }
}
