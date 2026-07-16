import { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Ticket, CheckCircle, Clock, ArrowRight, ShieldAlert, Award } from 'lucide-react';

interface DashboardProps {
  user: any;
  onNavigateToTicket: (id: number) => void;
  onNavigateToCreate: () => void;
  onNavigateToAuditLogs: () => void;
}

const COLORS: Record<string, string> = {
  SATISFIED: '#10b981',
  NEUTRAL: '#64748b',
  FRUSTRATED: '#f59e0b',
  ANGRY: '#ef4444',
  TECHNICAL: '#6366f1',
  BILLING: '#ec4899',
  ACCOUNT: '#3b82f6',
  GENERAL: '#8b5cf6',
  OPEN: '#ef4444',
  IN_PROGRESS: '#f59e0b',
  RESOLVED: '#10b981',
  CLOSED: '#64748b'
};

export default function Dashboard({ user, onNavigateToTicket, onNavigateToCreate, onNavigateToAuditLogs }: DashboardProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [recentTickets, setRecentTickets] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      if (user.role !== 'CUSTOMER') {
        const [analytics, tickets] = await Promise.all([
          apiService.getAnalytics(),
          apiService.getTickets()
        ]);
        setData(analytics);
        setRecentTickets(tickets.slice(0, 5));
      } else {
        const tickets = await apiService.getTickets();
        setRecentTickets(tickets);
      }
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // --- Render Customer Dashboard View ---
  if (user.role === 'CUSTOMER') {
    const openCount = recentTickets.filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length;
    const resolvedCount = recentTickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

    return (
      <div className="space-y-8 animate-fadeIn">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Welcome, {user.first_name || user.username}!</h1>
            <p className="text-gray-400 mt-1">Submit support requests and track real-time resolution updates.</p>
          </div>
          <button
            onClick={onNavigateToCreate}
            className="self-start md:self-auto py-3 px-5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all"
          >
            Create Support Ticket <ArrowRight size={16} />
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 bg-indigo-500/5 text-indigo-400 rounded-bl-2xl">
              <Ticket size={24} />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Filed Tickets</p>
            <h3 className="text-3xl font-bold text-white mt-2">{recentTickets.length}</h3>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 bg-amber-500/5 text-amber-400 rounded-bl-2xl">
              <Clock size={24} />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Active Tickets</p>
            <h3 className="text-3xl font-bold text-white mt-2">{openCount}</h3>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 bg-emerald-500/5 text-emerald-400 rounded-bl-2xl">
              <CheckCircle size={24} />
            </div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Resolved Tickets</p>
            <h3 className="text-3xl font-bold text-white mt-2">{resolvedCount}</h3>
          </div>
        </div>

        {/* Tickets List */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5">
          <h2 className="text-xl font-bold text-white mb-6">Your Tickets</h2>
          {recentTickets.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">You haven't submitted any support requests yet.</p>
              <button
                onClick={onNavigateToCreate}
                className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 underline"
              >
                File your first ticket
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/5 text-xs text-gray-500 font-semibold uppercase tracking-wider pb-3">
                    <th className="pb-3 pl-4">ID</th>
                    <th className="pb-3">Subject</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Priority</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {recentTickets.map(ticket => (
                    <tr key={ticket.id} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 pl-4 font-mono text-gray-500">#{ticket.id}</td>
                      <td className="py-4 font-medium text-white max-w-xs truncate">{ticket.title}</td>
                      <td className="py-4">
                        <span className="text-[11px] font-semibold bg-white/5 px-2.5 py-1 rounded-full text-gray-300">
                          {ticket.category}
                        </span>
                      </td>
                      <td className="py-4">
                        <span 
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                          style={{
                            backgroundColor: `${COLORS[ticket.priority] || '#64748b'}20`,
                            color: COLORS[ticket.priority] || '#64748b'
                          }}
                        >
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="py-4">
                        <span 
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                          style={{
                            backgroundColor: `${COLORS[ticket.status] || '#64748b'}20`,
                            color: COLORS[ticket.status] || '#64748b'
                          }}
                        >
                          {ticket.status}
                        </span>
                      </td>
                      <td className="py-4 text-right pr-4">
                        <button
                          onClick={() => onNavigateToTicket(ticket.id)}
                          className="text-xs bg-indigo-500/10 hover:bg-indigo-500 hover:text-white px-3 py-1.5 rounded-lg text-indigo-400 font-semibold flex items-center gap-1.5 ml-auto transition-all"
                        >
                          Open Chat <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- Render Agent/Admin Dashboard View ---
  const { kpis, sentiment_distribution, category_distribution, timeline, leaderboard } = data;

  const sentimentPieData = (sentiment_distribution || []).map((item: any) => ({
    name: item.customer_sentiment,
    value: item.count
  }));

  const categoryBarData = (category_distribution || []).map((item: any) => ({
    category: item.category,
    tickets: item.count
  }));

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Agent Command Dashboard</h1>
          <p className="text-gray-400 mt-1">Real-time analytical trends, queue loads, and team performance metrics.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onNavigateToAuditLogs}
            className="py-2.5 px-4 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-white/5 transition-all"
          >
            <ShieldAlert size={14} /> Security Audit Logs
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center text-gray-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Queue Total</span>
            <Ticket size={16} />
          </div>
          <h3 className="text-2xl font-bold text-white">{kpis.total}</h3>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center text-red-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Unassigned</span>
            <Clock size={16} />
          </div>
          <h3 className="text-2xl font-bold text-white">{kpis.open}</h3>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center text-amber-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">In Progress</span>
            <Clock size={16} />
          </div>
          <h3 className="text-2xl font-bold text-white">{kpis.in_progress}</h3>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-white/5">
          <div className="flex justify-between items-center text-emerald-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Resolved</span>
            <CheckCircle size={16} />
          </div>
          <h3 className="text-2xl font-bold text-white">{kpis.resolved}</h3>
        </div>
        <div className="glass-card p-5 rounded-2xl border border-white/5 col-span-2 lg:col-span-1">
          <div className="flex justify-between items-center text-indigo-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Avg Close Time</span>
            <Clock size={16} />
          </div>
          <h3 className="text-2xl font-bold text-white">{kpis.avg_resolution_time}</h3>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Volume Timeline Area Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 lg:col-span-2">
          <h3 className="text-lg font-bold text-white mb-4">Daily Ticket Inflow</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '10px' }}
                  labelStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: 'bold' }}
                  itemStyle={{ color: '#ffffff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="tickets" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorTickets)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment Distribution Pie Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5">
          <h3 className="text-lg font-bold text-white mb-4">Customer Sentiment</h3>
          <div className="h-64 relative flex items-center justify-center">
            {sentimentPieData.length === 0 ? (
              <p className="text-gray-500 text-sm">No sentiment data recorded yet.</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentPieData}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {sentimentPieData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#64748b'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '10px' }}
                      itemStyle={{ color: '#ffffff', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Custom Legend */}
                <div className="absolute bottom-0 left-0 right-0 flex justify-center flex-wrap gap-x-4 gap-y-2 text-xs">
                  {sentimentPieData.map((entry: any) => (
                    <div key={entry.name} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[entry.name] }} />
                      <span className="text-gray-400 capitalize">{entry.name.toLowerCase()} ({entry.value})</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Category Breakdown, Agent Leaderboard, Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5 lg:col-span-2">
          <h3 className="text-lg font-bold text-white mb-4">Category Load Distributions</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="category" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '10px' }}
                  itemStyle={{ color: '#ffffff', fontSize: '12px' }}
                />
                <Bar dataKey="tickets" fill="#6366f1" radius={[4, 4, 0, 0]}>
                  {categoryBarData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.category] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Agent Leaderboard */}
        <div className="glass-panel p-6 rounded-2xl border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <Award className="text-indigo-400" size={20} />
            <h3 className="text-lg font-bold text-white">Agent Leaderboard</h3>
          </div>
          <div className="space-y-4">
            {leaderboard.length === 0 ? (
              <p className="text-gray-500 text-sm py-4">No active agents in system.</p>
            ) : (
              leaderboard.map((agent: any, index: number) => (
                <div key={agent.username} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-gray-500 font-mono">0{index + 1}</span>
                    <div>
                      <h4 className="text-sm font-bold text-white">{agent.username}</h4>
                      <p className="text-[10px] text-gray-400">Customer Rating: {agent.rating}★</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-indigo-400">{agent.resolved}</span>
                    <p className="text-[9px] uppercase tracking-wider text-gray-500">Solved</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Open Tickets Queue */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white">Recent Support Requests</h3>
          <span className="text-xs text-gray-500 uppercase font-mono">Latest Inflow</span>
        </div>
        
        {recentTickets.length === 0 ? (
          <p className="text-center py-6 text-gray-500 text-sm">No tickets in queue.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-xs text-gray-500 font-semibold uppercase tracking-wider pb-3">
                  <th className="pb-3 pl-4">ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Subject</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Priority</th>
                  <th className="pb-3">Sentiment</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right pr-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {recentTickets.map(ticket => (
                  <tr key={ticket.id} className="hover:bg-white/5 transition-colors group">
                    <td className="py-3.5 pl-4 font-mono text-gray-500">#{ticket.id}</td>
                    <td className="py-3.5 font-semibold text-white">{ticket.customer_details?.username}</td>
                    <td className="py-3.5 text-gray-300 max-w-xs truncate">{ticket.title}</td>
                    <td className="py-3.5">
                      <span 
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                        style={{ borderColor: `${COLORS[ticket.category]}40`, color: COLORS[ticket.category] }}
                      >
                        {ticket.category}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span 
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${COLORS[ticket.priority]}20`, color: COLORS[ticket.priority] }}
                      >
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span 
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize"
                        style={{ backgroundColor: `${COLORS[ticket.customer_sentiment]}20`, color: COLORS[ticket.customer_sentiment] }}
                      >
                        {ticket.customer_sentiment.toLowerCase()}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span 
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${COLORS[ticket.status]}20`, color: COLORS[ticket.status] }}
                      >
                        {ticket.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right pr-4">
                      <button
                        onClick={() => onNavigateToTicket(ticket.id)}
                        className="text-xs bg-indigo-500/10 hover:bg-indigo-500 hover:text-white px-2.5 py-1.25 rounded-lg text-indigo-400 font-semibold transition-all ml-auto"
                      >
                        Claim / View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
