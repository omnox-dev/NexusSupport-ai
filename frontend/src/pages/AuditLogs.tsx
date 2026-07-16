import { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { ShieldCheck, Search, Database } from 'lucide-react';

export default function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAuditLogs();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      (log.actor_name && log.actor_name.toLowerCase().includes(search.toLowerCase())) ||
      JSON.stringify(log.details).toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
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
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <ShieldCheck className="text-indigo-400" size={28} /> System Audit Logs
        </h1>
        <p className="text-gray-400 mt-1">Compliance tracking logs for all agent, customer, and system operations.</p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
          <Search size={16} />
        </span>
        <input
          type="text"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/5 bg-white/5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
          placeholder="Filter logs by action type, user actor, or JSON state content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Audit Log Table */}
      <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-sm">No audit records found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-xs text-gray-500 font-semibold uppercase tracking-wider pl-4 py-3">
                  <th className="py-4 pl-6">Timestamp</th>
                  <th className="py-4">Actor</th>
                  <th className="py-4">Ticket</th>
                  <th className="py-4">Action</th>
                  <th className="py-4 pr-6">Metadata Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm font-sans text-gray-300">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 pl-6 font-mono text-xs text-gray-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{log.actor_name || 'SYSTEM'}</span>
                        {log.actor_role && (
                          <span className="text-[9px] bg-white/5 px-1.5 py-0.5 rounded text-gray-400 capitalize">
                            {log.actor_role.toLowerCase()}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 font-semibold text-indigo-400">
                      {log.ticket ? `#${log.ticket}` : 'N/A'}
                    </td>
                    <td className="py-4">
                      <span className="font-mono text-xs text-gray-200 bg-white/5 border border-white/5 px-2 py-1 rounded">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-4 pr-6 max-w-sm truncate">
                      <div className="flex items-center gap-1.5">
                        <Database size={12} className="text-gray-600 flex-shrink-0" />
                        <code className="text-xs text-gray-400 font-mono select-all truncate">
                          {JSON.stringify(log.details)}
                        </code>
                      </div>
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
