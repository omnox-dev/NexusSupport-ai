import { useState, useEffect } from 'react';
import { apiService, SIMULATOR_CREDENTIALS } from './services/api';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import TicketsList from './pages/TicketsList';
import TicketDetailView from './pages/TicketDetailView';
import AuditLogs from './pages/AuditLogs';
import { 
  LayoutDashboard, Ticket, ShieldAlert, LogOut, Bell, User, Sparkles 
} from 'lucide-react';

type Page = 'DASHBOARD' | 'TICKETS' | 'TICKET_DETAIL' | 'AUDIT_LOGS' | 'CREATE_TICKET';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState<Page>('DASHBOARD');
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [simulating, setSimulating] = useState(false);

  // Check existing login
  useEffect(() => {
    const savedUser = apiService.getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  // Notifications Polling
  useEffect(() => {
    if (!user) return;
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const list = await apiService.getNotifications();
      setNotifications(list);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuthSuccess = (authenticatedUser: any) => {
    setUser(authenticatedUser);
    setCurrentPage('DASHBOARD');
  };

  const handleLogout = () => {
    apiService.logout();
    setUser(null);
    setCurrentPage('DASHBOARD');
  };

  const handleNotificationClick = async (ticketId: number) => {
    setSelectedTicketId(ticketId);
    setCurrentPage('TICKET_DETAIL');
    setShowNotifications(false);
    
    // Mark read
    try {
      await apiService.markNotificationsRead();
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiService.markNotificationsRead();
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleSimulateRoleChange = async (roleType: 'ADMIN' | 'AGENT' | 'CUSTOMER') => {
    setSimulating(true);
    const creds = SIMULATOR_CREDENTIALS[roleType];
    try {
      const { user: newUser } = await apiService.login(creds.username, creds.password);
      setUser(newUser);
      setCurrentPage('DASHBOARD');
      setSelectedTicketId(null);
    } catch (err) {
      console.error("Failed simulator login change", err);
    } finally {
      setSimulating(false);
    }
  };

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen bg-darkBg text-gray-100 flex relative overflow-hidden">
      {/* Background radial neon glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/[0.03] rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/[0.03] rounded-full blur-[140px] pointer-events-none"></div>

      {/* Floating Role Simulator Panel */}
      <div className="fixed bottom-6 right-6 z-50 bg-darkCard border border-indigo-500/25 shadow-lg shadow-indigo-600/10 rounded-2xl px-4 py-3 flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-indigo-400 text-xs font-semibold">
          <Sparkles size={14} className={simulating ? 'animate-spin' : 'animate-pulse-slow'} />
          <span>Role Simulator:</span>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => handleSimulateRoleChange('CUSTOMER')}
            disabled={simulating}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
              user?.role === 'CUSTOMER' 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                : 'bg-white/5 text-gray-400 border border-transparent hover:bg-white/10'
            }`}
          >
            Customer
          </button>
          <button
            onClick={() => handleSimulateRoleChange('AGENT')}
            disabled={simulating}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
              user?.role === 'AGENT' 
                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40' 
                : 'bg-white/5 text-gray-400 border border-transparent hover:bg-white/10'
            }`}
          >
            Agent
          </button>
          <button
            onClick={() => handleSimulateRoleChange('ADMIN')}
            disabled={simulating}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
              user?.role === 'ADMIN' 
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40' 
                : 'bg-white/5 text-gray-400 border border-transparent hover:bg-white/10'
            }`}
          >
            Admin
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-darkSurface/50 border-r border-white/5 hidden md:flex flex-col z-20">
        {/* Brand Logo */}
        <div className="p-6 border-b border-white/5 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-indigo-600/30">
            N
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white tracking-wider uppercase">NexusSupport</h2>
            <span className="text-[10px] font-bold text-indigo-400 tracking-widest uppercase">Agent Console</span>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 p-4 space-y-1.5">
          <button
            onClick={() => { setCurrentPage('DASHBOARD'); setSelectedTicketId(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              currentPage === 'DASHBOARD' 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          
          <button
            onClick={() => { setCurrentPage('TICKETS'); setSelectedTicketId(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              currentPage === 'TICKETS' || currentPage === 'TICKET_DETAIL'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Ticket size={18} /> Tickets Queue
          </button>

          {user?.role !== 'CUSTOMER' && (
            <button
              onClick={() => { setCurrentPage('AUDIT_LOGS'); setSelectedTicketId(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                currentPage === 'AUDIT_LOGS' 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <ShieldAlert size={18} /> Audit Logs
            </button>
          )}
        </nav>

        {/* Sidebar Footer Logout */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        {/* Navbar */}
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-6 z-30 bg-darkBg/60 backdrop-blur-md">
          {/* Left Title */}
          <div className="flex items-center gap-2">
            <span className="text-xs bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded uppercase tracking-wider">
              {user?.role} VIEW
            </span>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4 relative">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-gray-400 hover:text-white transition-all relative"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 glass-panel rounded-2xl border border-white/10 shadow-2xl p-4 overflow-hidden z-50 animate-scaleUp">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5 mb-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Notifications ({unreadCount})</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={handleMarkAllRead}
                        className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-center text-xs text-gray-500 py-6">No new notifications.</p>
                    ) : (
                      notifications.map(notif => (
                        <div
                          key={notif.id}
                          onClick={() => notif.ticket && handleNotificationClick(notif.ticket)}
                          className={`p-2.5 rounded-xl text-xs cursor-pointer border transition-colors ${
                            notif.is_read 
                              ? 'bg-white/[0.01] border-transparent text-gray-400 hover:bg-white/5' 
                              : 'bg-indigo-500/5 border-indigo-500/10 text-white hover:bg-indigo-500/10'
                          }`}
                        >
                          <p className="leading-snug">{notif.text}</p>
                          <span className="text-[9px] text-gray-500 block mt-1 font-mono">
                            {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile badge */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-white/5">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm">
                <User size={14} />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-white">{user.first_name || user.username}</p>
                <p className="text-[9px] text-gray-500 font-mono capitalize">{(user?.role || '').toLowerCase()}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Views Router Box */}
        <main className="flex-1 overflow-y-auto p-6">
          {currentPage === 'DASHBOARD' && (
            <Dashboard 
              user={user} 
              onNavigateToTicket={(id) => { setSelectedTicketId(id); setCurrentPage('TICKET_DETAIL'); }} 
              onNavigateToCreate={() => { setCurrentPage('CREATE_TICKET'); }}
              onNavigateToAuditLogs={() => { setCurrentPage('AUDIT_LOGS'); }}
            />
          )}

          {currentPage === 'TICKETS' && (
            <TicketsList 
              user={user} 
              onNavigateToTicket={(id) => { setSelectedTicketId(id); setCurrentPage('TICKET_DETAIL'); }} 
            />
          )}

          {currentPage === 'CREATE_TICKET' && (
            <TicketsList 
              user={user} 
              onNavigateToTicket={(id) => { setSelectedTicketId(id); setCurrentPage('TICKET_DETAIL'); }} 
              openCreateImmediately={true}
            />
          )}

          {currentPage === 'TICKET_DETAIL' && selectedTicketId !== null && (
            <TicketDetailView 
              ticketId={selectedTicketId} 
              user={user}
              onNavigateBack={() => { setCurrentPage('TICKETS'); setSelectedTicketId(null); }}
            />
          )}

          {currentPage === 'AUDIT_LOGS' && (
            <AuditLogs />
          )}
        </main>
      </div>
    </div>
  );
}
