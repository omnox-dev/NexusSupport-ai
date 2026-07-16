import { useEffect, useState, useRef } from 'react';
import { apiService } from '../services/api';
import { Send, Sparkles, User, ArrowLeft, Check, Lock, Unlock } from 'lucide-react';

interface TicketDetailViewProps {
  ticketId: number;
  user: any;
  onNavigateBack: () => void;
}

const COLORS: Record<string, string> = {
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

const GLOWS: Record<string, string> = {
  SATISFIED: 'glow-green',
  NEUTRAL: 'glow-neutral',
  FRUSTRATED: 'glow-yellow',
  ANGRY: 'glow-red'
};

export default function TicketDetailView({ ticketId, user, onNavigateBack }: TicketDetailViewProps) {
  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDraft, setAiDraft] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTicketDetail();
  }, [ticketId]);

  useEffect(() => {
    scrollToBottom();
  }, [ticket?.messages]);

  const fetchTicketDetail = async () => {
    setLoading(true);
    try {
      const data = await apiService.getTicketDetail(ticketId);
      setTicket(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    try {
      await apiService.postMessage(ticketId, replyText, isInternalNote);
      setReplyText('');
      setIsInternalNote(false);
      // Re-fetch detail to get updated thread and AI sentiment
      const updated = await apiService.getTicketDetail(ticketId);
      setTicket(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClaimTicket = async () => {
    setActionLoading(true);
    try {
      await apiService.assignTicketToMe(ticketId);
      const updated = await apiService.getTicketDetail(ticketId);
      setTicket(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    setActionLoading(true);
    try {
      await apiService.updateTicketStatus(ticketId, newStatus);
      const updated = await apiService.getTicketDetail(ticketId);
      setTicket(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleFetchAiDraft = async () => {
    setAiLoading(true);
    setAiDraft(null);
    try {
      const data = await apiService.getAiDraftReply(ticketId);
      setAiDraft(data);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleInsertDraft = () => {
    if (aiDraft?.suggested_reply) {
      setReplyText(aiDraft.suggested_reply);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Ticket not found.</p>
        <button onClick={onNavigateBack} className="text-indigo-400 mt-2 underline">Go back</button>
      </div>
    );
  }

  const isAgent = user.role === 'AGENT' || user.role === 'ADMIN';

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Bar */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onNavigateBack}
          className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-gray-400 hover:text-white transition-all"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-gray-500">#{ticket.id}</span>
            <span 
              className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
              style={{ backgroundColor: `${COLORS[ticket.category]}20`, color: COLORS[ticket.category] }}
            >
              {ticket.category}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white leading-tight mt-1">{ticket.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Chat Conversation Thread */}
        <div className="lg:col-span-2 flex flex-col h-[600px] glass-panel rounded-2xl border border-white/5 overflow-hidden">
          {/* Conversation Panel */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {/* Initial description block */}
            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="font-semibold text-gray-400">Created by {ticket.customer_details?.username}</span>
                <span>{new Date(ticket.created_at).toLocaleString()}</span>
              </div>
              <p className="text-sm text-gray-200 whitespace-pre-wrap">{ticket.description}</p>
            </div>

            {/* Conversation Messages */}
            {(ticket.messages || []).map((msg: any) => {
              const isMsgAgent = msg.sender_role in ['AGENT', 'ADMIN'] || msg.sender_role === 'AGENT' || msg.sender_role === 'ADMIN';
              const isCurrentUser = msg.sender === user.id;

              return (
                <div 
                  key={msg.id} 
                  className={`flex flex-col max-w-[85%] ${
                    msg.is_internal_note 
                      ? 'bg-amber-500/5 border border-amber-500/10 self-center w-full max-w-full p-4 rounded-xl' 
                      : isCurrentUser 
                        ? 'self-end items-end' 
                        : 'self-start items-start'
                  }`}
                >
                  {!msg.is_internal_note && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                      <span className="font-semibold text-gray-400">{msg.sender_name}</span>
                      <span className="text-[10px] text-gray-600 bg-white/5 px-1.5 py-0.5 rounded capitalize">
                        {msg.sender_role.toLowerCase()}
                      </span>
                    </div>
                  )}

                  {msg.is_internal_note ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-xs text-amber-400 font-semibold uppercase tracking-wider">
                        <Lock size={12} /> Private Internal Agent Note • {msg.sender_name}
                      </div>
                      <p className="text-sm text-amber-200">{msg.content}</p>
                    </div>
                  ) : (
                    <div 
                      className={`p-3.5 rounded-2xl text-sm ${
                        isCurrentUser 
                          ? 'bg-indigo-600 text-white rounded-tr-none' 
                          : isMsgAgent 
                            ? 'bg-white/10 text-gray-100 rounded-tl-none border border-white/5' 
                            : 'bg-white/5 text-gray-200 rounded-tl-none border border-white/5'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  )}
                  <span className="text-[9px] text-gray-600 mt-1 font-mono">
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Form Message Composer */}
          <form onSubmit={handleSendMessage} className="p-4 bg-darkSurface border-t border-white/5 space-y-3">
            {isAgent && (
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-gray-400 select-none">
                  <input
                    type="checkbox"
                    checked={isInternalNote}
                    onChange={(e) => setIsInternalNote(e.target.checked)}
                    className="accent-indigo-600 rounded"
                  />
                  {isInternalNote ? (
                    <span className="text-amber-400 flex items-center gap-1"><Lock size={12} /> Post Internal Agent Note</span>
                  ) : (
                    <span className="text-gray-400 flex items-center gap-1"><Unlock size={12} /> Send to Customer</span>
                  )}
                </label>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                placeholder={isInternalNote ? "Write a private team note..." : "Type your message response..."}
                className="flex-1 px-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/30 text-white rounded-xl transition-all"
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: AI Copilot Console & Meta Controls */}
        <div className="space-y-6">
          {/* Status & Assignment Meta Control Panel */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Ticket Actions</h3>
            
            {/* Agent Assign Button */}
            {isAgent && (
              <div>
                <label className="block text-xs text-gray-400 font-semibold mb-1.5">Assigned Owner</label>
                {ticket.assigned_agent ? (
                  <div className="flex items-center gap-2 p-2 bg-white/5 border border-white/5 rounded-xl text-sm">
                    <User size={14} className="text-indigo-400" />
                    <span className="font-semibold text-white">{ticket.agent_details?.username}</span>
                    <span className="text-[10px] text-gray-500 bg-white/5 px-2 py-0.5 rounded ml-auto capitalize">
                      {ticket.agent_details?.role.toLowerCase()}
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={handleClaimTicket}
                    disabled={actionLoading}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/15"
                  >
                    Claim Ticket
                  </button>
                )}
              </div>
            )}

            {/* Status Change Toggle */}
            <div>
              <label className="block text-xs text-gray-400 font-semibold mb-1.5">Status State</label>
              {isAgent ? (
                <select
                  disabled={actionLoading}
                  className="w-full px-3 py-2 bg-darkSurface border border-white/5 text-gray-300 rounded-xl text-sm focus:outline-none focus:border-indigo-500"
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              ) : (
                <div className="flex items-center justify-between">
                  <span 
                    className="text-xs font-bold px-3 py-1 rounded-full uppercase"
                    style={{ backgroundColor: `${COLORS[ticket.status]}20`, color: COLORS[ticket.status] }}
                  >
                    {ticket.status}
                  </span>
                  {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
                    <button
                      onClick={() => handleStatusChange('RESOLVED')}
                      disabled={actionLoading}
                      className="py-1.5 px-3 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
                    >
                      <Check size={12} /> Mark Solved
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 pt-2 border-t border-white/5">
              <div>
                <p className="font-semibold text-gray-600 uppercase tracking-wider text-[9px]">Priority</p>
                <span className="font-bold uppercase" style={{ color: COLORS[ticket.priority] }}>{ticket.priority}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-600 uppercase tracking-wider text-[9px]">Category</p>
                <span className="font-bold text-gray-300 uppercase">{ticket.category}</span>
              </div>
            </div>
          </div>

          {/* AI Copilot Panel */}
          <div className="glass-panel p-6 rounded-2xl border border-indigo-500/15 shadow-lg shadow-indigo-600/5 relative overflow-hidden">
            {/* Top pulsing glow borders depending on sentiment */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
              ticket.customer_sentiment === 'ANGRY' 
                ? 'from-red-500 to-rose-600 glow-red' 
                : ticket.customer_sentiment === 'FRUSTRATED' 
                  ? 'from-amber-400 to-orange-500' 
                  : ticket.customer_sentiment === 'SATISFIED' 
                    ? 'from-emerald-400 to-green-500' 
                    : 'from-slate-400 to-indigo-500'
            }`} />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-indigo-400">
                <Sparkles size={18} className="animate-pulse-slow" />
                <h3 className="text-sm font-bold uppercase tracking-wider">AI Copilot Console</h3>
              </div>
              <span 
                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase glow-effect ${GLOWS[ticket.customer_sentiment] || 'glow-neutral'}`}
                style={{
                  backgroundColor: `${COLORS[ticket.customer_sentiment]}25`,
                  color: COLORS[ticket.customer_sentiment],
                  border: `1px solid ${COLORS[ticket.customer_sentiment]}40`
                }}
              >
                {ticket.customer_sentiment} Sentiment
              </span>
            </div>

            {/* AI Summary Block */}
            <div className="space-y-4">
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Conversation TL;DR</span>
                <p className="text-xs text-gray-200 leading-relaxed font-medium">
                  {ticket.ai_summary || "Analyzing ticket details..."}
                </p>
              </div>

              {/* suggested AI reply generation (for agents only) */}
              {isAgent && (
                <div className="space-y-3 pt-2">
                  <button
                    onClick={handleFetchAiDraft}
                    disabled={aiLoading}
                    className="w-full py-2.5 bg-indigo-600/10 hover:bg-indigo-600 hover:text-white border border-indigo-500/20 hover:border-indigo-500 text-indigo-400 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    {aiLoading ? (
                      <>
                        <span className="inline-block w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></span>
                        Generating Smart Draft...
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} /> Draft suggested Response
                      </>
                    )}
                  </button>

                  {aiDraft && (
                    <div className="p-3.5 bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-3 animate-scaleUp">
                      <div className="flex justify-between items-center text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                        <span>AI suggested Reply</span>
                        <button 
                          onClick={handleInsertDraft}
                          className="text-[10px] bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white px-2 py-0.5 rounded font-semibold transition-all"
                        >
                          Insert Response
                        </button>
                      </div>
                      <p className="text-xs text-gray-300 italic whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                        "{aiDraft.suggested_reply}"
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Audit Timeline Logs (for Agent/Admin) */}
          {isAgent && (ticket.audit_logs || []).length > 0 && (
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Ticket Audit Log</h3>
              
              <div className="relative pl-4 border-l border-white/5 space-y-4 text-xs">
                {ticket.audit_logs.slice(0, 5).map((log: any) => (
                  <div key={log.id} className="relative">
                    <span className="absolute -left-[20.5px] top-1 w-2 h-2 rounded-full bg-indigo-600 border border-darkBg" />
                    <div className="font-semibold text-gray-300">
                      {log.actor_name || "System"}{' '}
                      <span className="font-normal text-gray-500">
                        {log.action.replace('TICKET_', '').replace('_', ' ').toLowerCase()}
                      </span>
                    </div>
                    {log.details && (
                      <p className="text-[10px] text-gray-500 mt-0.5 truncate font-mono">
                        {JSON.stringify(log.details)}
                      </p>
                    )}
                    <span className="text-[9px] text-gray-600 block mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
