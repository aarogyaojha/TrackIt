import { StatusCategory } from '../enums/status-category.enum';

export interface WorkflowStageStat {
  key: string;
  name: string;
  category: StatusCategory;
  color?: string;
  count: number;
}

export interface WorkflowStatsSummary {
  workflowId: string;
  workflowName: string;
  isDefault: boolean;
  totalTickets: number;
  stages: WorkflowStageStat[];
}

export interface StaffPerformanceStat {
  userId: string;
  name: string;
  email: string;
  role: string;
  ticketsCreated: number;
  ticketsCompleted: number;
  totalStatusUpdates: number;
  amountCollected?: number;
}

export interface RevenueSummaryAll {
  scope: 'all';
  totalBilled: number;
  totalCollected: number;
  totalPending: number;
  paidTicketsCount: number;
  partialTicketsCount: number;
  unpaidTicketsCount: number;
}

export interface RevenueSummaryOwn {
  scope: 'own';
  myCollectedAmount: number;
  myPaymentsCount: number;
}

export type RevenueDashboardSummary = RevenueSummaryAll | RevenueSummaryOwn;

export interface RecentTicketActivity {
  id: string;
  code: string;
  customerName: string;
  itemDescription: string;
  status: string;
  statusCategory: StatusCategory;
  updatedAt: string;
}

export interface TicketDashboardStatsResponse {
  overview: {
    totalTickets: number;
    activeTickets: number;
    completedTickets: number;
    cancelledTickets: number;
    completionRate: number;
  };
  workflows: WorkflowStatsSummary[];
  staffPerformance: StaffPerformanceStat[];
  recentActivity: RecentTicketActivity[];
  revenue?: RevenueDashboardSummary | null;
}

export type AnalyticsBucket = 'day' | 'week';

export interface AnalyticsKpiMetric {
  current: number;
  previous: number;
  delta: number | null;
}

export interface AnalyticsCompletionRateMetric {
  current: number;
  previous: number;
  deltaPoints: number | null;
}

export interface TicketAnalyticsTimePoint {
  bucketStart: string;
  created: number;
  completed: number;
}

export interface TicketAnalyticsCollectionPoint {
  bucketStart: string;
  collected: number;
}

export interface TicketAnalyticsResponse {
  range: {
    from: string;
    to: string;
    previousFrom: string;
    previousTo: string;
    bucket: AnalyticsBucket;
    timezone: string;
  };
  kpis: {
    created: AnalyticsKpiMetric;
    completed: AnalyticsKpiMetric;
    cancelled: AnalyticsKpiMetric;
    completionRate: AnalyticsCompletionRateMetric;
  };
  series: TicketAnalyticsTimePoint[];
  collections?: TicketAnalyticsCollectionPoint[];
  revenue?: RevenueDashboardSummary | null;
}

