import { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { Search, Plus, ChevronRight } from 'lucide-react';

interface TicketsListProps {
  user: any;
  onNavigateToTicket: (id: number) => void;
  openCreateImmediately?: boolean;
}

const COLORS: Record<string, string> = {
  TECHNICAL: '#6366f1',
  BILLING: '#ec4899',
  ACCOUNT: '#3b82f6',
  GENERAL: '#8b5cf6',
  LOW: '#64748b',
  MEDIUM: '#3b82f6',
  HIGH: '#f59e0b',
  URGENT: '#ef4444',
  OPEN: '#ef4444',
  IN_PROGRESS: '#f59e0b',
  RESOLVED: '#10b981',
  CLOSED: '#64748b',
  SATISFIED: '#10b981',
  NEUTRAL: '#64748b',
  FRUSTRATED: '#f59e0b',
  ANGRY: '#ef4444'
};

export default function TicketsList({ user, onNavigateToTicket, openCreateImmediately = false }: TicketsListProps) {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  
  // Create ticket state
  const [showCreateModal, setShowCreateModal] = useState(openCreateImmediately);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('GENERAL');
  const [priority, setPriority] = useState('LOW');
  const [createLoading, setCreateLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await apiService.getTickets();
      setTickets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreateLoading(true);

    try {
      const newTicket = await apiService.createTicket(title, description, category, priority);
      setShowCreateModal(false);
      setTitle('');
      setDescription('');
      setCategory('GENERAL');
      setPriority('LOW');
      // Re-fetch list
      fetchTickets();
      // Go to new ticket chat
      onNavigateToTicket(newTicket.id);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit ticket.');
    } finally {
      setCreateLoading(false);
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(search.toLowerCase()) || 
                          ticket.description.toLowerCase().includes(search.toLowerCase()) ||
                          ticket.id.toString().includes(search);
    
    const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Support Tickets Queue</h1>
          <p className="text-gray-400 mt-1">Manage, filter, and inspect support inquiries.</p>
        </div>
        {user.role === 'CUSTOMER' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all"
          >
            <Plus size={16} /> Submit Ticket
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative md:col-span-2">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
            placeholder="Search tickets by ID, title, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            className="w-full px-3 py-2.5 rounded-xl border border-white/5 bg-darkSurface text-sm text-gray-300 focus:outline-none focus:border-indigo-500/50"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div className="relative">
          <select
            className="w-full px-3 py-2.5 rounded-xl border border-white/5 bg-darkSurface text-sm text-gray-300 focus:outline-none focus:border-indigo-500/50"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>

      {/* Tickets List Board */}
      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-sm">No support tickets match the selected filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredTickets.map(ticket => (
              <div
                key={ticket.id}
                onClick={() => onNavigateToTicket(ticket.id)}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 cursor-pointer transition-colors group"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-gray-500">#{ticket.id}</span>
                    <span 
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full capitalize"
                      style={{
                        backgroundColor: `${COLORS[ticket.customer_sentiment]}15`,
                        color: COLORS[ticket.customer_sentiment]
                      }}
                    >
                      {ticket.customer_sentiment.toLowerCase()}
                    </span>
                    <span className="text-xs text-gray-600">•</span>
                    <span className="text-xs text-gray-500">
                      Filed by {ticket.customer_details?.username}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {ticket.title}
                  </h3>
                  <p className="text-sm text-gray-400 line-clamp-1">
                    {ticket.ai_summary || ticket.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
                  <span className="text-xs font-semibold bg-white/5 border border-white/5 px-2.5 py-1 rounded-full text-gray-400">
                    {ticket.category}
                  </span>
                  <span 
                    className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: `${COLORS[ticket.priority]}15`,
                      color: COLORS[ticket.priority]
                    }}
                  >
                    {ticket.priority}
                  </span>
                  <span 
                    className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: `${COLORS[ticket.status]}15`,
                      color: COLORS[ticket.status]
                    }}
                  >
                    {ticket.status}
                  </span>
                  <ChevronRight size={16} className="text-gray-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all hidden md:block" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Ticket Modal / Drawer */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-panel rounded-2xl border border-white/10 p-6 overflow-hidden animate-scaleUp">
            <h2 className="text-xl font-bold text-white mb-4">Submit New Support Ticket</h2>
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs text-center">
                {error}
              </div>
            )}
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Summarize your issue in one sentence"
                  className="w-full px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white focus:outline-none focus:border-indigo-500/50"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Category</label>
                  <select
                    className="w-full px-3 py-2.5 rounded-xl border border-white/5 bg-darkSurface text-sm text-gray-300 focus:outline-none focus:border-indigo-500/50"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="GENERAL">General Enquiry</option>
                    <option value="TECHNICAL">Technical Support</option>
                    <option value="BILLING">Billing & Payments</option>
                    <option value="ACCOUNT">Account Management</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Priority</label>
                  <select
                    className="w-full px-3 py-2.5 rounded-xl border border-white/5 bg-darkSurface text-sm text-gray-300 focus:outline-none focus:border-indigo-500/50"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-gray-400 mb-1">Detailed Description</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe your issue in detail. If there is an error code, please paste it here. Our AI will analyze the sentiment and auto-classify."
                  className="w-full px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white focus:outline-none focus:border-indigo-500/50 resize-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="py-2.5 px-4 bg-white/5 hover:bg-white/10 rounded-xl text-xs text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  {createLoading ? (
                    <span className="inline-block w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                  ) : 'Submit ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
