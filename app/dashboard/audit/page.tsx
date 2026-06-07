"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Loader2, Search, History } from "lucide-react";
import { motion } from "framer-motion";

export default function AuditLogsPage() {
  const [user, setUser] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchLogs(parsedUser.school_id, parsedUser.role_name);
    }
  }, []);

  const fetchLogs = async (schoolId: number, roleName: string) => {
    try {
      const isOwner = roleName?.toLowerCase() === 'owner';
      const res = await fetch(`https://rivara-api.onrender.com/api/audit-logs?schoolId=${schoolId}&isOwner=${isOwner}`);
      if (res.ok) setLogs(await res.json());
    } catch (err) {
      console.error("Failed to fetch logs");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (log.admin_name && log.admin_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    log.details?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-orange-500" /> Security & Audit Logs
          </h1>
          <p className="text-slate-500 font-medium mt-1">Immutable record of administrative actions.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" placeholder="Search logs, names, actions..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-[75vh] flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex justify-center items-center"><Loader2 className="w-10 h-10 animate-spin text-orange-500" /></div>
        ) : filteredLogs.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <History className="w-16 h-16 opacity-20 mb-4" />
            <h4 className="text-lg font-black text-slate-900">No Security Events Found</h4>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/80 sticky top-0 z-10 backdrop-blur-sm">
                <tr>
                  <th className="p-4 font-black text-[10px] text-slate-400 uppercase tracking-widest border-b border-slate-100 rounded-tl-xl">Timestamp</th>
                  <th className="p-4 font-black text-[10px] text-slate-400 uppercase tracking-widest border-b border-slate-100">Administrator</th>
                  <th className="p-4 font-black text-[10px] text-slate-400 uppercase tracking-widest border-b border-slate-100">Action Event</th>
                  <th className="p-4 font-black text-[10px] text-slate-400 uppercase tracking-widest border-b border-slate-100 rounded-tr-xl">Details / Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredLogs.map((log, i) => (
                  <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.02, 0.5) }} key={log.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 text-xs font-bold text-slate-500 font-mono whitespace-nowrap">
                      {log.time_str}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-600">
                          {(log.admin_name || '?').charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-sm text-slate-800">{log.admin_name || 'System'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                        log.action.includes('DELETE') || log.action.includes('REJECT') ? 'bg-red-50 text-red-600' : 
                        log.action.includes('UPDATE') || log.action.includes('EDIT') ? 'bg-blue-50 text-blue-600' : 
                        'bg-green-50 text-green-600'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-sm font-medium text-slate-600 max-w-md">
                      {log.details}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}