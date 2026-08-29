/**
 * Business Analytics & KPI Calculation Engine
 *
 * Implements proportional expense calculations, time-series generation,
 * pipeline metrics, sentiment analysis, and profit calculations for the admin dashboard.
 */

import { 
  Order, 
  Expense, 
  Client, 
  Review, 
  DateRangeFilter, 
  AnalyticsSummary, 
  TimeSeriesDataPoint,
  ExpenseCategoryPoint,
  SentimentDataPoint,
  PipelineDataPoint,
  OrderStatusDataPoint,
  ExpenseCategory
} from '../../types';

// Helper: Calculate Date Boundaries for filtering
export function getDateRangeBoundary(dateRange: DateRangeFilter): { startDate: Date | null; monthsCount: number } {
  const now = new Date();
  
  if (dateRange === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { startDate: start, monthsCount: 1 };
  }
  
  if (dateRange === '3months') {
    const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    return { startDate: start, monthsCount: 3 };
  }
  
  if (dateRange === 'year') {
    const start = new Date(now.getFullYear(), 0, 1);
    return { startDate: start, monthsCount: 12 };
  }
  
  // 'all'
  return { startDate: null, monthsCount: 12 };
}

// Helper: Filter records by date range
export function filterItemsByDateRange<T extends { created_at?: string; date?: string; completed_at?: string | null }>(
  items: T[],
  dateRange: DateRangeFilter,
  dateField: 'created_at' | 'date' | 'completed_at' = 'created_at'
): T[] {
  const { startDate } = getDateRangeBoundary(dateRange);
  if (!startDate) return items;

  return items.filter((item) => {
    const val = item[dateField] || item.created_at || item.date;
    if (!val) return true;
    const itemDate = new Date(val);
    return itemDate >= startDate;
  });
}

/**
 * 1. Calculate Total Revenue (Completed Orders only)
 */
export function calculateRevenue(orders: Order[], dateRange: DateRangeFilter = 'all'): number {
  const filteredOrders = filterItemsByDateRange(
    orders.filter((o) => o.status === 'completed'),
    dateRange,
    'completed_at'
  );

  return filteredOrders.reduce((sum, ord) => sum + (Number(ord.amount) || 0), 0);
}

/**
 * 2. Calculate Total Expenses (One-time + Pro-rated Recurring Costs)
 * Recurring expenses (monthly, yearly) are factored proportionally based on selected date range duration.
 */
export function calculateExpenses(expenses: Expense[], dateRange: DateRangeFilter = 'all'): number {
  const { startDate, monthsCount } = getDateRangeBoundary(dateRange);

  let totalOneTime = 0;
  let totalRecurring = 0;

  for (const exp of expenses) {
    const amount = Number(exp.amount) || 0;

    if (!exp.is_recurring || exp.billing_cycle === 'one-time') {
      // One-time expenses filtered strictly by their timestamp
      if (!startDate || new Date(exp.date) >= startDate) {
        totalOneTime += amount;
      }
    } else if (exp.is_recurring) {
      // Pro-rate recurring expenses based on the active timeframe
      if (exp.billing_cycle === 'monthly') {
        totalRecurring += amount * monthsCount;
      } else if (exp.billing_cycle === 'yearly') {
        totalRecurring += (amount / 12) * monthsCount;
      }
    }
  }

  return Math.round((totalOneTime + totalRecurring) * 100) / 100;
}

/**
 * 3. Calculate Net Profit & Margin
 */
export function calculateProfit(revenue: number, expenses: number): {
  netProfit: number;
  marginPercent: number;
  isPositive: boolean;
} {
  const netProfit = Math.round((revenue - expenses) * 100) / 100;
  const marginPercent = revenue > 0 ? Math.round((netProfit / revenue) * 100) : 0;
  return {
    netProfit,
    marginPercent,
    isPositive: netProfit >= 0,
  };
}

/**
 * 4. Calculate Customer Satisfaction & Sentiment Metrics
 */
export function calculateSatisfaction(reviews: Review[], dateRange: DateRangeFilter = 'all'): {
  averageRating: number;
  totalReviews: number;
  positiveCount: number;
  neutralCount: number;
  negativeCount: number;
  positivePercent: number;
  neutralPercent: number;
  negativePercent: number;
} {
  const filtered = filterItemsByDateRange(reviews, dateRange, 'created_at');
  const total = filtered.length;

  if (total === 0) {
    return {
      averageRating: 5.0,
      totalReviews: 0,
      positiveCount: 0,
      neutralCount: 0,
      negativeCount: 0,
      positivePercent: 100,
      neutralPercent: 0,
      negativePercent: 0,
    };
  }

  const sumRatings = filtered.reduce((sum, r) => sum + (Number(r.rating) || 5), 0);
  const averageRating = Math.round((sumRatings / total) * 10) / 10;

  let positiveCount = 0;
  let neutralCount = 0;
  let negativeCount = 0;

  for (const r of filtered) {
    const rating = Number(r.rating);
    if (rating >= 4 || r.sentiment === 'positive') {
      positiveCount++;
    } else if (rating === 3 || r.sentiment === 'neutral') {
      neutralCount++;
    } else {
      negativeCount++;
    }
  }

  return {
    averageRating,
    totalReviews: total,
    positiveCount,
    neutralCount,
    negativeCount,
    positivePercent: Math.round((positiveCount / total) * 100),
    neutralPercent: Math.round((neutralCount / total) * 100),
    negativePercent: Math.round((negativeCount / total) * 100),
  };
}

/**
 * 5. Calculate Client Pipeline Statistics
 */
export function calculatePipelineStats(clients: Client[], dateRange: DateRangeFilter = 'all'): {
  leadsCount: number;
  inProgressCount: number;
  closedCount: number;
  lostCount: number;
  pipelineCount: number;
  totalClients: number;
  conversionRatePercent: number;
} {
  const filtered = filterItemsByDateRange(clients, dateRange, 'created_at');
  const totalClients = filtered.length;

  const leadsCount = filtered.filter((c) => c.status === 'lead').length;
  const inProgressCount = filtered.filter((c) => c.status === 'in_progress').length;
  const closedCount = filtered.filter((c) => c.status === 'closed').length;
  const lostCount = filtered.filter((c) => c.status === 'lost').length;
  const pipelineCount = leadsCount + inProgressCount;

  const conversionRatePercent = totalClients > 0 
    ? Math.round((closedCount / totalClients) * 100) 
    : 0;

  return {
    leadsCount,
    inProgressCount,
    closedCount,
    lostCount,
    pipelineCount,
    totalClients,
    conversionRatePercent,
  };
}

/**
 * 6. Generate Full Executive Summary Metrics
 */
export function getAnalyticsSummary(
  clients: Client[],
  orders: Order[],
  expenses: Expense[],
  reviews: Review[],
  dateRange: DateRangeFilter = 'all'
): AnalyticsSummary {
  const revenue = calculateRevenue(orders, dateRange);
  const totalExp = calculateExpenses(expenses, dateRange);
  const { netProfit, marginPercent, isPositive } = calculateProfit(revenue, totalExp);
  const pipeline = calculatePipelineStats(clients, dateRange);
  const satisfaction = calculateSatisfaction(reviews, dateRange);

  const filteredOrders = filterItemsByDateRange(orders, dateRange, 'created_at');
  const pendingOrdersCount = filteredOrders.filter((o) => o.status === 'pending' || o.status === 'in_progress').length;
  const completedOrdersCount = filteredOrders.filter((o) => o.status === 'completed').length;

  return {
    totalRevenue: revenue,
    totalExpenses: totalExp,
    netProfit,
    profitMarginPercent: marginPercent,
    isProfitPositive: isPositive,
    closedClientsCount: pipeline.closedCount,
    pipelineClientsCount: pipeline.pipelineCount,
    totalClientsCount: pipeline.totalClients,
    conversionRatePercent: pipeline.conversionRatePercent,
    pendingOrdersCount,
    completedOrdersCount,
    totalOrdersCount: filteredOrders.length,
    averageSatisfaction: satisfaction.averageRating,
    totalReviewsCount: satisfaction.totalReviews,
    positiveReviewsPercent: satisfaction.positivePercent,
  };
}

/**
 * 7. Time Series Generator: Revenue vs Expenses Over Time (Monthly Buckets)
 */
export function getRevenueVsExpensesTimeSeries(
  orders: Order[],
  expenses: Expense[],
  dateRange: DateRangeFilter = 'all'
): TimeSeriesDataPoint[] {
  const monthsCount = dateRange === 'month' ? 4 : dateRange === '3months' ? 6 : 12;
  const points: TimeSeriesDataPoint[] = [];
  const now = new Date();

  // Generate monthly buckets backwards
  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('default', { month: 'short', year: '2-digit' });

    const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
    const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

    // Sum completed orders in this month
    const monthRevenue = orders
      .filter((o) => {
        if (o.status !== 'completed') return false;
        const ordDate = new Date(o.completed_at || o.created_at);
        return ordDate >= monthStart && ordDate <= monthEnd;
      })
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0);

    // Sum expenses in this month (One-time in month + 1 month pro-rated recurring)
    let monthExpenses = 0;
    for (const exp of expenses) {
      const amount = Number(exp.amount) || 0;
      if (!exp.is_recurring) {
        const expDate = new Date(exp.date);
        if (expDate >= monthStart && expDate <= monthEnd) {
          monthExpenses += amount;
        }
      } else if (exp.billing_cycle === 'monthly') {
        monthExpenses += amount;
      } else if (exp.billing_cycle === 'yearly') {
        monthExpenses += amount / 12;
      }
    }

    monthExpenses = Math.round(monthExpenses * 100) / 100;
    const netProfit = Math.round((monthRevenue - monthExpenses) * 100) / 100;

    points.push({
      dateKey: monthKey,
      label,
      revenue: monthRevenue,
      expenses: monthExpenses,
      netProfit,
    });
  }

  return points;
}

/**
 * 8. Order Status Breakdown
 */
export function getOrderStatusBreakdown(orders: Order[], dateRange: DateRangeFilter = 'all'): OrderStatusDataPoint[] {
  const filtered = filterItemsByDateRange(orders, dateRange, 'created_at');

  const pending = filtered.filter((o) => o.status === 'pending').length;
  const inProgress = filtered.filter((o) => o.status === 'in_progress').length;
  const completed = filtered.filter((o) => o.status === 'completed').length;
  const cancelled = filtered.filter((o) => o.status === 'cancelled').length;

  return [
    { status: 'pending', label: 'Pending', count: pending, color: '#F59E0B' },
    { status: 'in_progress', label: 'In Progress', count: inProgress, color: '#0066FF' },
    { status: 'completed', label: 'Completed', count: completed, color: '#10B981' },
    { status: 'cancelled', label: 'Cancelled', count: cancelled, color: '#71717A' },
  ];
}

/**
 * 9. Client Pipeline Breakdown
 */
export function getPipelineBreakdown(clients: Client[], dateRange: DateRangeFilter = 'all'): PipelineDataPoint[] {
  const stats = calculatePipelineStats(clients, dateRange);

  return [
    { status: 'lead', label: 'Inbound Leads', count: stats.leadsCount, color: '#38BDF8' },
    { status: 'in_progress', label: 'Discovery / In Progress', count: stats.inProgressCount, color: '#0066FF' },
    { status: 'closed', label: 'Won & Closed', count: stats.closedCount, color: '#10B981' },
    { status: 'lost', label: 'Lost / Inactive', count: stats.lostCount, color: '#64748B' },
  ];
}

/**
 * 10. Customer Satisfaction & Sentiment Breakdown
 */
export function getSentimentBreakdown(reviews: Review[], dateRange: DateRangeFilter = 'all'): SentimentDataPoint[] {
  const stats = calculateSatisfaction(reviews, dateRange);

  return [
    { name: 'Positive (4-5★)', sentiment: 'positive', count: stats.positiveCount, percentage: stats.positivePercent, color: '#10B981' },
    { name: 'Neutral (3★)', sentiment: 'neutral', count: stats.neutralCount, percentage: stats.neutralPercent, color: '#F59E0B' },
    { name: 'Negative (1-2★)', sentiment: 'negative', count: stats.negativeCount, percentage: stats.negativePercent, color: '#EF4444' },
  ];
}

/**
 * 11. Expense Breakdown by Category
 */
export function getExpenseCategoryBreakdown(expenses: Expense[], dateRange: DateRangeFilter = 'all'): ExpenseCategoryPoint[] {
  const { startDate, monthsCount } = getDateRangeBoundary(dateRange);

  const categoryTotals: Record<ExpenseCategory, number> = {
    domain: 0,
    hosting: 0,
    tools: 0,
    marketing: 0,
    other: 0,
  };

  const categoryColors: Record<ExpenseCategory, string> = {
    hosting: '#0066FF',
    tools: '#8B5CF6',
    marketing: '#EC4899',
    domain: '#06B6D4',
    other: '#64748B',
  };

  const categoryLabels: Record<ExpenseCategory, string> = {
    hosting: 'Hosting & Cloud',
    tools: 'Software & Tools',
    marketing: 'Marketing & Ads',
    domain: 'Domain Assets',
    other: 'Hardware & Other',
  };

  let grandTotal = 0;

  for (const exp of expenses) {
    const amount = Number(exp.amount) || 0;
    let computedAmount = 0;

    if (!exp.is_recurring) {
      if (!startDate || new Date(exp.date) >= startDate) {
        computedAmount = amount;
      }
    } else if (exp.billing_cycle === 'monthly') {
      computedAmount = amount * monthsCount;
    } else if (exp.billing_cycle === 'yearly') {
      computedAmount = (amount / 12) * monthsCount;
    }

    if (computedAmount > 0) {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + computedAmount;
      grandTotal += computedAmount;
    }
  }

  const result: ExpenseCategoryPoint[] = (Object.keys(categoryTotals) as ExpenseCategory[]).map((cat) => {
    const amt = Math.round(categoryTotals[cat] * 100) / 100;
    const percentage = grandTotal > 0 ? Math.round((amt / grandTotal) * 100) : 0;
    return {
      category: cat,
      name: categoryLabels[cat],
      amount: amt,
      percentage,
      color: categoryColors[cat],
    };
  });

  return result.filter((p) => p.amount > 0);
}
