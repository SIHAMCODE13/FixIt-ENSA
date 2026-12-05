import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { priorityLabel, statusLabel } from '../../core/labels';
import { DashboardStats } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { ChartComponent, ChartSeries } from '../../shared/chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatIconModule, MatProgressBarModule, ChartComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Tableau de bord</h1>
          <p>{{ subtitle() }}</p>
        </div>
      </div>

      @if (loading()) { <mat-progress-bar mode="indeterminate" /> }

      @if (stats(); as s) {
        <div class="kpis">
          @for (k of kpis(); track k.label) {
            <div class="kpi" [class.alert]="k.alert">
              <mat-icon>{{ k.icon }}</mat-icon>
              <div>
                <div class="value">{{ k.value }}</div>
                <div class="label">{{ k.label }}</div>
              </div>
            </div>
          }
        </div>

        @if (s.total === 0) {
          <div class="panel empty"><mat-icon>insights</mat-icon><p>Aucune donnée à afficher pour le moment.</p></div>
        } @else {
          <div class="charts">
            <section class="panel">
              <h2>Répartition par statut</h2>
              <div class="chart"><app-chart type="doughnut" [labels]="statusLabels()" [series]="statusSeries()" /></div>
            </section>
            <section class="panel">
              <h2>Évolution sur 6 mois</h2>
              <div class="chart"><app-chart type="line" [labels]="monthLabels()" [series]="monthSeries()" /></div>
            </section>
            <section class="panel">
              <h2>Par catégorie</h2>
              <div class="chart"><app-chart type="bar" [horizontal]="true" [labels]="categoryLabels()" [series]="categorySeries()" /></div>
            </section>
            <section class="panel">
              <h2>Par bâtiment</h2>
              <div class="chart"><app-chart type="bar" [labels]="buildingLabels()" [series]="buildingSeries()" /></div>
            </section>
            <section class="panel">
              <h2>Par priorité</h2>
              <div class="chart"><app-chart type="bar" [labels]="priorityLabels()" [series]="prioritySeries()" /></div>
            </section>
            @if (s.technicianLoad.length) {
              <section class="panel">
                <h2>Charge des techniciens (en cours)</h2>
                <div class="chart"><app-chart type="bar" [horizontal]="true" [labels]="techLabels()" [series]="techSeries()" /></div>
              </section>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .kpi { display: flex; align-items: center; gap: 14px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 16px; }
    .kpi mat-icon { color: var(--teal); font-size: 28px; width: 28px; height: 28px; }
    .kpi.alert mat-icon { color: var(--amber); }
    .value { font-size: 1.7rem; font-weight: 700; line-height: 1.1; }
    .label { color: var(--ink-soft); font-size: 13px; }
    .charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 16px; }
    h2 { font-size: 1rem; font-weight: 700; margin-bottom: 12px; }
    .chart { height: 280px; }
    @media (max-width: 420px) { .charts { grid-template-columns: 1fr; } }
  `],
})
export class DashboardComponent implements OnInit {
  private svc = inject(DashboardService);
  private auth = inject(AuthService);

  stats = signal<DashboardStats | null>(null);
  loading = signal(true);

  subtitle(): string {
    const role = this.auth.user()?.role;
    return role === 'ADMIN' ? 'Vue d\'ensemble de la maintenance' : role === 'TECHNICIAN' ? 'Vos interventions' : 'Vos signalements';
  }

  ngOnInit(): void {
    this.svc.stats().subscribe({
      next: (s) => {
        this.stats.set(s);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  kpis() {
    const s = this.stats();
    if (!s) return [];
    const list = [
      { icon: 'assignment', label: 'Signalements', value: String(s.total), alert: false },
      { icon: 'pending_actions', label: 'Ouverts', value: String(s.open), alert: false },
    ];
    if (this.auth.hasRole('ADMIN')) {
      list.push({ icon: 'person_add_alt', label: 'À affecter', value: String(s.unassigned), alert: s.unassigned > 0 });
    }
    list.push(
      { icon: 'build', label: 'En cours', value: String(s.inProgress), alert: false },
      { icon: 'fact_check', label: 'En attente de validation', value: String(s.awaitingValidation), alert: s.awaitingValidation > 0 },
      { icon: 'task_alt', label: 'Clôturés', value: String(s.closed), alert: false },
      { icon: 'schedule', label: 'Délai moyen de résolution', value: s.avgResolutionHours == null ? '—' : this.formatHours(s.avgResolutionHours), alert: false }
    );
    return list;
  }

  private formatHours(h: number): string {
    return h >= 48 ? `${Math.round(h / 24)} j` : `${h} h`;
  }

  private byStatus = computed<Record<string, number>>(() => this.stats()?.byStatus ?? {});
  private byPriority = computed<Record<string, number>>(() => this.stats()?.byPriority ?? {});
  private byCategory = computed<Record<string, number>>(() => this.stats()?.byCategory ?? {});
  private byBuilding = computed<Record<string, number>>(() => this.stats()?.byBuilding ?? {});
  private monthly = computed(() => this.stats()?.monthly ?? []);
  private load = computed(() => this.stats()?.technicianLoad ?? []);

  // Valeurs mémoïsées : références stables pour que les graphiques ne soient pas redessinés à chaque cycle.
  statusLabels = computed(() => Object.keys(this.byStatus()).map(statusLabel));
  statusSeries = computed<ChartSeries[]>(() => [{ label: 'Signalements', data: Object.values(this.byStatus()) }]);
  priorityLabels = computed(() => Object.keys(this.byPriority()).map(priorityLabel));
  prioritySeries = computed<ChartSeries[]>(() => [{ label: 'Signalements', data: Object.values(this.byPriority()), color: '#1565c0' }]);
  categoryLabels = computed(() => Object.keys(this.byCategory()));
  categorySeries = computed<ChartSeries[]>(() => [{ label: 'Signalements', data: Object.values(this.byCategory()), color: '#0f7c7a' }]);
  buildingLabels = computed(() => Object.keys(this.byBuilding()));
  buildingSeries = computed<ChartSeries[]>(() => [{ label: 'Signalements', data: Object.values(this.byBuilding()), color: '#7b4bb7' }]);
  monthLabels = computed(() => this.monthly().map((m) => m.month));
  monthSeries = computed<ChartSeries[]>(() => [
    { label: 'Créés', data: this.monthly().map((m) => m.created), color: '#1565c0' },
    { label: 'Clôturés', data: this.monthly().map((m) => m.closed), color: '#0f7c7a' },
  ]);
  techLabels = computed(() => this.load().map((t) => t.technicianName));
  techSeries = computed<ChartSeries[]>(() => [{ label: 'Interventions actives', data: this.load().map((t) => t.activeTickets), color: '#c27a0e' }]);
}
