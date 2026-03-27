import { AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApexOptions } from 'ng-apexcharts';
import { FinanceService } from 'app/modules/admin/dashboards/finance/finance.service';


import {
  ApexChart,
  ApexDataLabels,
  ApexLegend,
  ApexNonAxisChartSeries,
  ApexPlotOptions,
  ApexResponsive,
  ApexStroke,
  ApexTooltip
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  colors: string[];
  legend: ApexLegend;
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  tooltip: ApexTooltip;
  responsive: ApexResponsive[];
};

interface SummaryCard {
  title: string;
  value: string;
  subText: string;
  trend: 'up' | 'down' | 'neutral';
  icon: string;
  badge?: string;
}

interface PipelineItem {
  supplier: string;
  category: string;
  status: 'LIVE' | 'Scheduled' | 'Closed';
  timeLeft: string;
  suppliers: number;
  bids: number;
  currentPrice: number;
}

interface ActivityItem {
  icon: string;
  supplier: string;
  message: string;
  auction?: string;
  amount?: number;
  timeAgo: string;
}

interface LegendItem {
  label: string;
  value: string;
  color: string;
}

@Component({
  selector: 'app-dashboards',
  templateUrl: './dashboards.component.html',
  styleUrls: ['./dashboards.component.scss'],
  
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardsComponent {
searchText = '';
  selectedCategory = 'All Category';

  categories: string[] = ['All Category', 'Energy', 'Materials', 'Transport'];

  summaryCards: SummaryCard[] = [
    {
      title: 'Active Auctions',
      value: '7',
      subText: '+4.2% vs Last Week',
      trend: 'up',
      icon: 'gavel'
    },
    {
      title: 'Suppliers Participating',
      value: '43',
      subText: '+5% vs Last Week',
      trend: 'up',
      icon: 'groups'
    },
    {
      title: 'Funding Requires',
      value: '43',
      subText: '$5.3M vs Last Week',
      trend: 'up',
      icon: 'person'
    },
    // {
    //   title: 'Avg Bid Reduction',
    //   value: '12.5%',
    //   subText: '-1.5% vs Last Week',
    //   trend: 'down',
    //   icon: 'trending_down'
    // }
  ];

  profitOverview = {
    title: 'Total Profit Overview',
    value: '$23,243',
    badge: '+6.8k',
    subText: '$5.40K vs Last Week'
  };

  participationMetrics = [
    { label: 'Total Suppliers', value: 43, bar: false, color: 'green' },
    { label: 'Active Suppliers', value: 34, bar: true, color: 'green' },
    { label: 'Bids Placed', value: 6, bar: true, color: 'orange' }
  ];

  savingsBars = [30, 45, 55, 95, 82];

  pipelineColumns: string[] = [
    'select',
    'supplier',
    'category',
    'status',
    'timeLeft',
    'suppliers',
    'bids',
    'currentPrice'
  ];

  pipelineData: PipelineItem[] = [
    {
      supplier: 'Fuel Supply',
      category: 'Energy',
      status: 'LIVE',
      timeLeft: '00:14:23',
      suppliers: 6,
      bids: 6,
      currentPrice: 102.30
    },
    {
      supplier: 'Packaging',
      category: 'Materials',
      status: 'Scheduled',
      timeLeft: '2 days',
      suppliers: 9,
      bids: 4,
      currentPrice: 85.10
    },
    {
      supplier: 'Logistics',
      category: 'Transport',
      status: 'Closed',
      timeLeft: '-',
      suppliers: 4,
      bids: 4,
      currentPrice: 85.10
    }
  ];

  recentActivitiesLeft: ActivityItem[] = [
    {
      icon: 'notifications',
      supplier: 'Supplier B',
      message: 'Submit now lowest bid',
      auction: 'Fuel Supply',
      timeAgo: '5 min ago'
    },
    {
      icon: 'forum',
      supplier: 'Supplier Messages',
      message: 'Discuss requirements and scope of work',
      timeAgo: '12 min ago'
    },
    {
      icon: 'task_alt',
      supplier: 'Supplier C',
      message: 'Submit bid of',
      amount: 102.45,
      timeAgo: '20 min ago'
    }
  ];

  recentActivitiesRight: ActivityItem[] = [
    {
      icon: 'inventory_2',
      supplier: 'Supplier B',
      message: 'Submit new lowest bid',
      amount: 102.30,
      timeAgo: '5 min ago'
    },
    {
      icon: 'mail',
      supplier: 'Supplier Messages',
      message: 'Discuss requirements and scope',
      timeAgo: '12 min ago'
    },
    {
      icon: 'task_alt',
      supplier: 'Supplier C',
      message: 'Submit bid of',
      amount: 102.45,
      timeAgo: '20 min ago'
    },
    {
      icon: 'refresh',
      supplier: 'Supplier A',
      message: 'Submit bid of',
      amount: 102.30,
      timeAgo: '30 min ago'
    }
  ];

  auctionEventsLegend: LegendItem[] = [
    { label: 'Active', value: '800', color: '#16a34a' },
    { label: 'Scheduled', value: '45', color: '#3366cc' },
    { label: 'Closed', value: '50', color: '#f04b13' },
    { label: 'Pending', value: '100', color: '#f4c20d' }
  ];

  categorySpendLegend: LegendItem[] = [
    { label: 'Utilities', value: '$ 100K', color: '#16a34a' },
    { label: 'MRO', value: '$ 250K', color: '#b00020' },
    { label: 'Capital Expenditures', value: '$ 180K', color: '#3366cc' },
    { label: 'Office Supplies', value: '$ 120K', color: '#f04b13' },
    { label: 'Logistics & Transportation', value: '$ 180K', color: '#f4c20d' }
  ];

  auctionEventsChart: Partial<ChartOptions> = {
    series: [800, 45, 50, 100],
    chart: {
      type: 'donut',
      height: 280
    },
    labels: ['Active', 'Scheduled', 'Closed', 'Pending'],
    colors: ['#16a34a', '#3366cc', '#f04b13', '#f4c20d'],
    legend: {
      show: false
    },
    stroke: {
      colors: ['#ffffff'],
      width: 4
    },
    dataLabels: {
      enabled: false
    },
    plotOptions: {
      pie: {
        donut: {
          size: '72%'
        }
      }
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val}`
      }
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            height: 240
          }
        }
      }
    ]
  };

  categorySpendChart: Partial<ChartOptions> = {
    series: [100, 250, 180, 120, 180],
    chart: {
      type: 'donut',
      height: 280
    },
    labels: [
      'Utilities',
      'MRO',
      'Capital Expenditures',
      'Office Supplies',
      'Logistics & Transportation'
    ],
    colors: ['#16a34a', '#b00020', '#3366cc', '#f04b13', '#f4c20d'],
    legend: {
      show: false
    },
    stroke: {
      colors: ['#ffffff'],
      width: 4
    },
    dataLabels: {
      enabled: false
    },
    plotOptions: {
      pie: {
        donut: {
          size: '72%'
        }
      }
    },
    tooltip: {
      y: {
        formatter: (val: number) => `$ ${val}K`
      }
    },
    responsive: [
      {
        breakpoint: 768,
        options: {
          chart: {
            height: 240
          }
        }
      }
    ]
  };

  get filteredPipelineData(): PipelineItem[] {
    return this.pipelineData.filter(item => {
      const matchesCategory =
        this.selectedCategory === 'All Category' ||
        item.category === this.selectedCategory;

      const search = this.searchText.trim().toLowerCase();
      const matchesSearch =
        !search ||
        item.supplier.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search) ||
        item.status.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }

  getTrendClass(trend: string): string {
    if (trend === 'up') return 'positive';
    if (trend === 'down') return 'negative';
    return 'neutral';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'LIVE':
        return 'live';
      case 'Scheduled':
        return 'scheduled';
      case 'Closed':
        return 'closed';
      default:
        return '';
    }
  }

  trackByIndex(index: number): number {
    return index;
  }
}