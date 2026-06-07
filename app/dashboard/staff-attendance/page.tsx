"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Clock, CalendarX2, CheckCircle2, AlertCircle, Loader2, UserSquare2, Fingerprint } from "lucide-react";

export default function StaffAttendancePage() {
  const [user, setUser] = useState<any>(null);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [attendanceData, setAttendanceData] = useState<{percentage: number, logs: any[]}>({ percentage: 0, logs: [] });
  const [isLogsLoading, setIsLogsLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchStaffList(parsedUser.school_id);
    }
  }, []);

  const fetchStaffList = async (schoolId: number) => {
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/staff-list?schoolId=${schoolId}`);
      if (res.ok) {
        const data = await res.json();
        setStaffList(data);
      }
    } catch (err) {
      console.error("Failed to fetch staff list");
    }
  };

  const fetchStaffLogs = async (staffId: number) => {
    setIsLogsLoading(true);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/staff-attendance-logs?userId=${staffId}&schoolId=${user?.school_id || 1}`);
      if (res.ok) {
        const data = await res.json();
        setAttendanceData(data);
      }
    } catch (err) {
      console.error("Failed to fetch logs");
    } finally {
      setIsLogsLoading(false);
    }
  };

  const handleSelectStaff = (staff: any) => {
    setSelectedStaff(staff);
    fetchStaffLogs(staff.id);
  };

  const filteredStaff = staffList.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.role_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (checkIn: string) => {
    if (!checkIn) return null;
    const status = checkIn.toUpperCase();
    if (status === 'ABSENT') return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-extrabold tracking-wider flex items-center gap-1 w-fit"><AlertCircle className="w-3 h-3"/> ABSENT</span>;
    if (status === 'ON LEAVE') return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-extrabold tracking-wider flex items-center gap-1 w-fit"><CalendarX2 className="w-3 h-3"/> ON LEAVE</span>;
    return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-extrabold tracking-wider flex items-center gap-1 w-fit"><CheckCircle2 className="w-3 h-3"/> PRESENT</span>;
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto pb-10">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <Fingerprint className="w-8 h-8 text-orange-500" />
          Staff Attendance Radar
        </h1>
        <p className="text-slate-500 font-medium mt-1">Monitor daily biometrics, remote punch-ins, and automated leave logic.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT PANE: Staff Directory */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[75vh]">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" placeholder="Search staff..." 
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all shadow-sm"
              />
            </div>
          </div>

          <div className="overflow-y-auto custom-scrollbar flex-1 p-2 space-y-1">
            {filteredStaff.map(staff => (
              <button
                key={staff.id}
                onClick={() => handleSelectStaff(staff)}
                className={`w-full text-left p-3 rounded-2xl transition-all flex items-center gap-4 ${
                  selectedStaff?.id === staff.id 
                    ? "bg-slate-900 text-white shadow-lg" 
                    : "hover:bg-slate-50 text-slate-700"
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex flex-col items-center justify-center font-black text-lg border shrink-0 ${selectedStaff?.id === staff.id ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200'}`}>
                  {staff.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold truncate text-[15px]">{staff.name}</h4>
                  <p className={`text-xs font-semibold uppercase tracking-wider mt-0.5 ${selectedStaff?.id === staff.id ? 'text-slate-400' : 'text-slate-500'}`}>
                    {staff.role_name}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT PANE: Attendance Details */}
        <div className="lg:col-span-8">
          {selectedStaff ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-[75vh] flex flex-col">
              
              {/* Profile & Metric Header */}
              <div className="p-8 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-gradient-to-br from-white to-slate-50">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 font-black text-2xl">
                    {selectedStaff.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900">{selectedStaff.name}</h2>
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">
                      {selectedStaff.role_name} • {selectedStaff.class_name || selectedStaff.assigned_classes || 'General'}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 px-6 py-4 rounded-2xl shadow-sm text-center min-w-[140px]">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Monthly Reliability</p>
                  <p className={`text-3xl font-black ${attendanceData.percentage >= 90 ? 'text-green-500' : attendanceData.percentage >= 75 ? 'text-orange-500' : 'text-red-500'}`}>
                    {isLogsLoading ? "..." : `${attendanceData.percentage}%`}
                  </p>
                </div>
              </div>

              {/* Logs Table */}
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                {isLogsLoading ? (
                  <div className="flex justify-center items-center h-full">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                  </div>
                ) : attendanceData.logs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                    <Clock className="w-12 h-12 opacity-20" />
                    <p className="font-bold">No punch records found for this month.</p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100">
                        <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest">Date</th>
                        <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest">Status</th>
                        <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest">Check-In</th>
                        <th className="pb-4 font-black text-xs text-slate-400 uppercase tracking-widest">Check-Out</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {attendanceData.logs.map((log, i) => (
                        <motion.tr initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} key={i} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 font-bold text-slate-700 text-sm">
                            {new Date(log.date_str).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="py-4">
                            {getStatusBadge(log.check_in)}
                          </td>
                          <td className="py-4 font-bold text-slate-600 text-sm font-mono">
                            {log.check_in !== 'ABSENT' && log.check_in !== 'ON LEAVE' ? log.check_in : '—'}
                          </td>
                          <td className="py-4 font-bold text-slate-600 text-sm font-mono">
                            {log.check_out !== 'ABSENT' && log.check_out !== 'ON LEAVE' ? log.check_out : '—'}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm h-[75vh] flex flex-col items-center justify-center text-center p-10">
              <UserSquare2 className="w-20 h-20 text-slate-200 mb-6" />
              <h3 className="text-xl font-black text-slate-900">Select a Staff Member</h3>
              <p className="text-slate-500 font-medium mt-2 max-w-sm">Click on any teacher or administrator from the left directory to view their detailed attendance history and punch logs.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}