import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { API } from '../api';
import { Building, Category, Room } from '../models';

@Injectable({ providedIn: 'root' })
export class ReferenceService {
  private http = inject(HttpClient);
  private categories$?: Observable<Category[]>;
  private buildings$?: Observable<Building[]>;

  categories(): Observable<Category[]> {
    return (this.categories$ ??= this.http.get<Category[]>(`${API}/categories`).pipe(shareReplay(1)));
  }

  buildings(): Observable<Building[]> {
    return (this.buildings$ ??= this.http.get<Building[]>(`${API}/buildings`).pipe(shareReplay(1)));
  }

  rooms(buildingId: number): Observable<Room[]> {
    return this.http.get<Room[]>(`${API}/rooms`, { params: new HttpParams().set('buildingId', buildingId) });
  }
}
