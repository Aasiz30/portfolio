import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Receipt, 
  Star, 
  Briefcase, 
  Calendar, 
  ArrowUpRight, 
  Plus, 
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  PieChart as PieChartIcon,
  BarChart3,
  Percent,
  RefreshCw,
  FolderGit2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

import { Client, Order, Expense, Review, DateRangeFilter, Project, Message } from '../../types';
import { 
  getClients, 
  getOrders, 
  getExpenses, 
  getReviews, 
  getProjects, 
  getMessages 
} from '../../services/api';
import { 
  getAnalyticsSummary, 
  getRevenueVsExpensesTimeSeries, 
  getOrderStatusBreakdown, 
  getPipelineBreakdown, 
  getSentimentBreakdown, 
  getExpenseCategoryBreakdown 
} from '../../admin/lib/analytics';
import { isSupabaseConfigured } from '../../lib/supabaseClient';

export const AdminDashboardPage: React.FC = () => {
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [clients, setClients] = useState<Client[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<string>(new Date().toLocaleTimeString());

  const loadData = async () => {
    setLoading(true);
    try {
      const [c, o, e, r, p, m] = await Promise.all([
        getClients(),
        getOrders(),
        getExpenses(),
        getReviews(),
        getProjects(),
        getMessages(true),
      ]);
      setClients(c);
      setOrders(o);
      setExpenses(e);
      setReviews(r);
      setProjects(p);
      setMessages(m);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Error fetching analytics data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Business Analytics & Executive Dashboard | Ashish Shahi Thakuree';
    loadData();

    const handleDataChange = () => {
      loadData();
    };

    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  // Compute metrics using the analytics module
  const summary = useMemo(() => {
    return getAnalyticsSummary(clients, orders, expenses, reviews, dateRange);
  }, [clients, orders, expenses, reviews, dateRange]);

  const timeSeries = useMemo(() => {
    return getRevenueVsExpensesTimeSeries(orders, expenses, dateRange);
  }, [orders, expenses, dateRange]);

  const orderBreakdown = useMemo(() => {
    return getOrderStatusBreakdown(orders, dateRange);
  }, [orders, dateRange]);

  const pipelineBreakdown = useMemo(() => {
    return getPipelineBreakdown(clients, dateRange);
  }, [clients, dateRange]);

  const sentimentBreakdown = useMemo(() => {
    return getSentimentBreakdown(reviews, dateRange);
  }, [reviews, dateRange]);

  const expenseCategories = useMemo(() => {
    return getExpenseCategoryBreakdown(expenses, dateRange);
  }, [expenses, dateRange]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111111] border border-white/20 p-3 shadow-xl font-mono text-xs text-white z-50">
          <div className="font-bold text-zinc-300 border-b border-white/10 pb-1 mb-2">
            {label}
          </div>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4 py-0.5">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <span className="font-bold text-white">
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Welcome & Summary Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-[#0066FF] font-mono font-bold">
              Business Intelligence & Executive Analytics
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-black uppercase text-white tracking-tight">
            Financial & Operations Panel
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Real-time revenue, expense pro-rating, client pipeline conversion, and customer sentiment telemetry.
          </p>
        </div>

        {/* Action Controls & Date Range Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-[#111111] border border-white/10 p-1">
            {(['month', '3months', 'year', 'all'] as DateRangeFilter[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDateRange(r)}
                className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                  dateRange === r
                    ? 'bg-[#0066FF] text-white font-bold shadow-xs'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {r === 'month' ? 'This Month' : r === '3months' ? 'Last 3M' : r === 'year' ? 'This Year' : 'All Time'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadData}
            title="Refresh analytics data"
            className="p-2.5 bg-[#111111] border border-white/10 hover:border-white/30 text-zinc-300 hover:text-white transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#0066FF]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Top 6 High-Impact KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* 1. Revenue */}
        <div className="p-5 bg-[#111111] border border-white/10 relative overflow-hidden group hover:border-[#0066FF] transition-all">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest">Gross Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-display font-black text-white">
            {loading ? '...' : formatCurrency(summary.totalRevenue)}
          </div>
          <div className="text-[10px] font-mono text-emerald-400 mt-2 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{summary.completedOrdersCount} completed orders</span>
          </div>
        </div>

        {/* 2. Expenses */}
        <div className="p-5 bg-[#111111] border border-white/10 relative overflow-hidden group hover:border-[#0066FF] transition-all">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest">Total Costs</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-display font-black text-white">
            {loading ? '...' : formatCurrency(summary.totalExpenses)}
          </div>
          <div className="text-[10px] font-mono text-zinc-400 mt-2 truncate">
            Pro-rated recurring + one-time
          </div>
        </div>

        {/* 3. Net Profit */}
        <div className="p-5 bg-[#111111] border border-white/10 relative overflow-hidden group hover:border-[#0066FF] transition-all">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest">Net Profit</span>
            <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 border ${
              summary.isProfitPositive 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}>
              {summary.profitMarginPercent}% Margin
            </span>
          </div>
          <div className={`text-2xl font-display font-black ${
            summary.isProfitPositive ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {loading ? '...' : formatCurrency(summary.netProfit)}
          </div>
          <div className="text-[10px] font-mono text-zinc-400 mt-2">
            After hosting, tools & marketing
          </div>
        </div>

        {/* 4. Client Pipeline */}
        <Link 
          to="/admin/clients"
          className="p-5 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all group"
        >
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest">Client Pipeline</span>
            <Briefcase className="w-4 h-4 text-[#0066FF]" />
          </div>
          <div className="text-2xl font-display font-black text-white group-hover:text-[#0066FF] transition-colors">
            {loading ? '...' : summary.totalClientsCount}
          </div>
          <div className="text-[10px] font-mono text-zinc-400 mt-2 flex items-center justify-between">
            <span>{summary.closedClientsCount} Won</span>
            <span className="text-[#0066FF]">{summary.conversionRatePercent}% Win Rate</span>
          </div>
        </Link>

        {/* 5. Production Orders */}
        <Link 
          to="/admin/orders"
          className="p-5 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all group"
        >
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest">Active Orders</span>
            <Receipt className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-display font-black text-white group-hover:text-amber-400 transition-colors">
            {loading ? '...' : summary.totalOrdersCount}
          </div>
          <div className="text-[10px] font-mono text-zinc-400 mt-2">
            {summary.pendingOrdersCount} In Progress / Pending
          </div>
        </Link>

        {/* 6. Customer Satisfaction */}
        <Link 
          to="/admin/reviews"
          className="p-5 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all group"
        >
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest">Satisfaction</span>
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400/20" />
          </div>
          <div className="text-2xl font-display font-black text-white flex items-center gap-1 group-hover:text-yellow-400 transition-colors">
            {loading ? '...' : summary.averageSatisfaction.toFixed(1)}
            <span className="text-xs text-zinc-500 font-mono">/ 5.0</span>
          </div>
          <div className="text-[10px] font-mono text-emerald-400 mt-2">
            {summary.positiveReviewsPercent}% Positive ({summary.totalReviewsCount} reviews)
          </div>
        </Link>
      </div>

      {/* Primary Visual Chart: Revenue vs Expenses Over Time */}
      <div className="p-6 bg-[#111111] border border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-[#0066FF] font-bold">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Financial Trajectory</span>
            </div>
            <h3 className="text-lg font-display font-bold uppercase text-white tracking-wide mt-1">
              Monthly Revenue vs Operational Costs
            </h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#0066FF]" />
              <span>Revenue</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#EC4899]" />
              <span>Expenses</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-[#10B981]" />
              <span>Net Profit</span>
            </div>
          </div>
        </div>

        {timeSeries.length === 0 || loading ? (
          <div className="h-72 flex items-center justify-center text-zinc-500 font-mono text-xs">
            Loading financial time-series model...
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0066FF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0066FF" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#222222" vertical={false} />
                <XAxis 
                  dataKey="label" 
                  stroke="#666666" 
                  tick={{ fill: '#888888', fontSize: 11, fontFamily: 'monospace' }}
                  tickLine={false}
                />
                <YAxis 
                  stroke="#666666" 
                  tick={{ fill: '#888888', fontSize: 11, fontFamily: 'monospace' }}
                  tickFormatter={(val) => `$${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  name="Revenue" 
                  stroke="#0066FF" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="expenses" 
                  name="Expenses" 
                  stroke="#EC4899" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorExp)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="netProfit" 
                  name="Net Profit" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorProf)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Secondary Multi-Column Analytical Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Client Conversion Pipeline */}
        <div className="p-6 bg-[#111111] border border-white/10 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#0066FF]" />
              <h3 className="text-sm font-display font-bold uppercase text-white">
                Client Deal Funnel
              </h3>
            </div>
            <Link 
              to="/admin/clients" 
              className="text-[10px] font-mono text-zinc-400 hover:text-[#0066FF] uppercase"
            >
              View All
            </Link>
          </div>

          <div className="space-y-4">
            {pipelineBreakdown.map((item) => {
              const percentage = summary.totalClientsCount > 0 
                ? Math.round((item.count / summary.totalClientsCount) * 100) 
                : 0;

              return (
                <div key={item.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-300">{item.label}</span>
                    <span className="text-white font-bold">
                      {item.count} <span className="text-zinc-500 font-normal">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-black h-2 overflow-hidden border border-white/5">
                    <div 
                      className="h-full transition-all duration-500" 
                      style={{ width: `${percentage}%`, backgroundColor: item.color }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-black/40 border border-white/5 text-[11px] font-mono text-zinc-400 flex items-center justify-between">
            <span>Overall Conversion Win Rate:</span>
            <span className="text-emerald-400 font-bold">{summary.conversionRatePercent}%</span>
          </div>
        </div>

        {/* 2. Order Fulfilment & Production Status */}
        <div className="p-6 bg-[#111111] border border-white/10 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-display font-bold uppercase text-white">
                Order Status Breakdown
              </h3>
            </div>
            <Link 
              to="/admin/orders" 
              className="text-[10px] font-mono text-zinc-400 hover:text-amber-400 uppercase"
            >
              Manage
            </Link>
          </div>

          <div className="h-44 w-full flex items-center justify-center">
            {orders.length === 0 ? (
              <div className="text-xs font-mono text-zinc-500">No orders logged yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="count"
                  >
                    {orderBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: any, name: any, item: any) => [
                      `${value} orders`,
                      item.payload.label
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
            {orderBreakdown.map((item) => (
              <div key={item.status} className="p-2 bg-black/40 border border-white/5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-zinc-400 truncate">{item.label}:</span>
                <span className="text-white font-bold ml-auto">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Expense Allocation by Category */}
        <div className="p-6 bg-[#111111] border border-white/10 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-display font-bold uppercase text-white">
                Expense Categorization
              </h3>
            </div>
            <Link 
              to="/admin/expenses" 
              className="text-[10px] font-mono text-zinc-400 hover:text-rose-400 uppercase"
            >
              Audit Costs
            </Link>
          </div>

          <div className="space-y-3">
            {expenseCategories.length === 0 ? (
              <div className="text-xs font-mono text-zinc-500 py-6 text-center">
                No expense entries recorded.
              </div>
            ) : (
              expenseCategories.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-300 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                      {cat.name}
                    </span>
                    <span className="text-white font-bold">
                      {formatCurrency(cat.amount)} <span className="text-zinc-500 font-normal">({cat.percentage}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-black h-1.5 border border-white/5 overflow-hidden">
                    <div 
                      className="h-full" 
                      style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }} 
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-3 bg-black/40 border border-white/5 text-[11px] font-mono text-zinc-400 flex items-center justify-between">
            <span>Pro-Rated Total Outlay:</span>
            <span className="text-rose-400 font-bold">{formatCurrency(summary.totalExpenses)}</span>
          </div>
        </div>

      </div>

      {/* Bottom Grid: Recent Activity & Fast Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent High-Value Orders */}
        <div className="p-6 bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-display font-bold uppercase text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#0066FF]" />
              Recent Contracts & Orders
            </h3>
            <Link 
              to="/admin/orders" 
              className="text-[10px] font-mono text-[#0066FF] hover:underline uppercase"
            >
              All Orders →
            </Link>
          </div>

          <div className="divide-y divide-white/5">
            {orders.slice(0, 4).map((ord) => (
              <div key={ord.id} className="py-3 flex items-center justify-between text-xs font-mono">
                <div>
                  <div className="text-white font-bold">{ord.title}</div>
                  <div className="text-[10px] text-zinc-400">
                    {ord.client_name || 'Client'} • {new Date(ord.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-white font-bold">{formatCurrency(ord.amount)}</div>
                  <span className={`text-[9px] px-1.5 py-0.5 uppercase font-bold border ${
                    ord.status === 'completed'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : ord.status === 'in_progress'
                      ? 'bg-blue-500/10 border-blue-500/30 text-[#0066FF]'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  }`}>
                    {ord.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Client Reviews & Sentiment */}
        <div className="p-6 bg-[#111111] border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-display font-bold uppercase text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-400" />
              Recent Client Reviews & Sentiment
            </h3>
            <Link 
              to="/admin/reviews" 
              className="text-[10px] font-mono text-yellow-400 hover:underline uppercase"
            >
              Manage Reviews →
            </Link>
          </div>

          <div className="space-y-3">
            {reviews.slice(0, 3).map((rev) => (
              <div key={rev.id} className="p-3 bg-black/40 border border-white/5 text-xs font-mono space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{rev.client_name || 'Verified Client'}</span>
                  <div className="flex items-center gap-1 text-yellow-400">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-yellow-400" />
                    ))}
                  </div>
                </div>
                <p className="text-zinc-400 text-[11px] line-clamp-2">
                  "{rev.comment}"
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Footer System Status Bar */}
      <div className="p-4 bg-[#111111] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-zinc-400">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0066FF]" />
          <span>Unified Data Layer: {isSupabaseConfigured ? 'Supabase Live Connected' : 'Local Storage Mirror'}</span>
        </div>
        <div className="text-[10px]">
          Telemetry Last Computed: <span className="text-white">{lastRefreshed}</span>
        </div>
      </div>
    </div>
  );
};
