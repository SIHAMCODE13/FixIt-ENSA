import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API, SILENT } from '../api';
import { AppNotification } from '../models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);

  list(silent = false): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(`${API}/notifications`, {
      context: new HttpContext().set(SILENT, silent),
    });
  }

  unreadCount(silent = false): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${API}/notifications/unread-count`, {
      context: new HttpContext().set(SILENT, silent),
    });
  }

  markRead(id: number): Observable<AppNotification> {
    return this.http.patch<AppNotification>(`${API}/notifications/${id}/read`, {});
  }

  markAllRead(): Observable<void> {
    return this.http.patch<void>(`${API}/notifications/read-all`, {});
  }
}
