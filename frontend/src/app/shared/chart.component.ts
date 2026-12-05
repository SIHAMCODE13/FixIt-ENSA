import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { Chart, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);
Chart.defaults.font.family = "'Plus Jakarta Sans', Roboto, sans-serif";
Chart.defaults.color = '#5b6b7d';

export interface ChartSeries {
  label: string;
  data: number[];
  color?: string;
}

export const PALETTE = ['#0f7c7a', '#1565c0', '#c27a0e', '#7b4bb7', '#c62828', '#4f8a3c', '#00838f', '#6d7b8c'];

@Component({
  selector: 'app-chart',
  standalone: true,
  template: `<div class="box"><canvas #cv></canvas></div>`,
  styles: [`.box { position: relative; height: 100%; min-height: 240px; }`],
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartType = 'bar';
  @Input() labels: string[] = [];
  @Input() series: ChartSeries[] = [];
  @Input() colors: string[] = PALETTE;
  @Input() horizontal = false;

  @ViewChild('cv') cv!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  ngAfterViewInit(): void {
    this.render();
  }

  ngOnChanges(): void {
    if (this.cv) this.render();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private render(): void {
    this.chart?.destroy();
    const round = this.type === 'doughnut' || this.type === 'pie';
    const datasets = this.series.map((s, i) => {
      const color = s.color ?? this.colors[i % this.colors.length];
      return {
        label: s.label,
        data: s.data,
        backgroundColor: round ? this.colors : color,
        borderColor: round ? '#ffffff' : color,
        borderWidth: round ? 2 : 2,
        borderRadius: this.type === 'bar' ? 4 : 0,
        tension: 0.3,
        fill: false,
      };
    });
    const options: any = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: this.horizontal ? 'y' : 'x',
      plugins: {
        legend: { display: round || this.series.length > 1, position: round ? 'right' : 'bottom' },
      },
    };
    if (!round) {
      const valueAxis = { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#e8edf2' } };
      const labelAxis = { grid: { display: false } };
      options.scales = this.horizontal ? { x: valueAxis, y: labelAxis } : { y: valueAxis, x: labelAxis };
    }
    this.chart = new Chart(this.cv.nativeElement, {
      type: this.type,
      data: { labels: this.labels, datasets: datasets as any },
      options,
    });
  }
}
