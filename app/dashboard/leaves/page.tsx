"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle2, XCircle, CalendarClock, UserSquare2, 
  Loader2, FileText, Check, X, AlertCircle 
} from "lucide-react";

export default function LeaveApprovalsPage() {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"staff" | "students">("staff");
  
  const [staffLeaves, setStaffLeaves] = useState<any[]>([]);
  const [studentLeaves, setStudentLeaves] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchLeaves(parsedUser.school_id);
    }
  }, []);

  const fetchLeaves = async (schoolId: number) => {
    setIsLoading(true);
    try {
      // Fetch both Staff and Student pending leaves simultaneously
      const [staffRes, studentRes] = await Promise.all([
        fetch(`https://rivara-api.onrender.com/api/leave/queue?schoolId=${schoolId}`),
        fetch(`https://rivara-api.onrender.com/admin/student-leaves/pending?schoolId=${schoolId}`)
      ]);

      if (staffRes.ok) setStaffLeaves(await staffRes.json());
      if (studentRes.ok) setStudentLeaves(await studentRes.json());
    } catch (err) {
      console.error("Failed to fetch leaves", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResolveStaff = async (id: number, status: 'Approved' | 'Rejected') => {
    setProcessingId(id);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/api/leave/resolve/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setStaffLeaves(prev => prev.filter(l => l.id !== id));
      }
    } catch (err) {
      alert("Failed to resolve leave.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleResolveStudent = async (id: number, status: 'Approved' | 'Rejected') => {
    setProcessingId(id);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/student-leaves/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setStudentLeaves(prev => prev.filter(l => l.id !== id));
      }
    } catch (err) {
      alert("Failed to resolve leave.");
    } finally {
      setProcessingId(null);
    }
  };

  if (!user) return null;

  const currentList = activeTab === "staff" ? staffLeaves : studentLeaves;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <CalendarClock className="w-8 h-8 text-orange-500" />
            Leave Approvals
          </h1>
          <p className="text-slate-500 font-medium mt-1">Review and manage absence requests from your mobile app.</p>
        </div>

        {/* Custom Tab Switcher */}
        <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 border border-slate-200 shadow-inner w-full md:w-auto">
          <button 
            onClick={() => setActiveTab("staff")}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === "staff" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Staff Requests
            {staffLeaves.length > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'staff' ? 'bg-orange-100 text-orange-600' : 'bg-slate-200 text-slate-500'}`}>
                {staffLeaves.length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab("students")}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === "students" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Student Requests
            {studentLeaves.length > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'students' ? 'bg-orange-100 text-orange-600' : 'bg-slate-200 text-slate-500'}`}>
                {studentLeaves.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2rem] border border-slate-200 shadow-sm">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500 mb-4" />
          <p className="text-slate-500 font-bold animate-pulse">Loading secure requests...</p>
        </div>
      ) : currentList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2rem] border border-slate-200 shadow-sm text-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">All Caught Up!</h3>
          <p className="text-slate-500 font-medium mt-2">There are no pending {activeTab} leave requests requiring your attention.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {currentList.map((leave, index) => {
              const isProcessing = processingId === leave.id;
              const startDate = new Date(leave.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              const endDate = new Date(leave.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              
              return (
                <motion.div 
                  key={leave.id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group hover:border-orange-200 transition-colors"
                >
                  {isProcessing && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                    </div>
                  )}

                  {/* Requester Header */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-500 font-black text-xl shrink-0 overflow-hidden">
                      {leave.profile_picture ? (
                        <img src={leave.profile_picture} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        (leave.name || leave.student_name || '?').charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900">{leave.name || leave.student_name}</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {activeTab === 'staff' ? 'Staff Member' : `Class ${leave.class_name}`}
                      </p>
                    </div>
                  </div>

                  {/* Dates Banner */}
                  <div className="flex items-center gap-3 bg-orange-50 border border-orange-100 rounded-xl p-3 mb-4">
                    <div className="bg-white p-2 rounded-lg shadow-sm">
                      <CalendarClock className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Requested Dates</p>
                      <p className="font-bold text-orange-900 text-sm">
                        {startDate} {startDate !== endDate && `— ${endDate}`}
                      </p>
                    </div>
                  </div>

                  {/* Reason Block */}
                  <div className="mb-8">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" /> Reason for Absence
                    </p>
                    <p className="text-sm font-medium text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed italic">
                      "{leave.reason || "No reason provided."}"
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 mt-auto">
                    <button 
                      onClick={() => activeTab === 'staff' ? handleResolveStaff(leave.id, 'Rejected') : handleResolveStudent(leave.id, 'Rejected')}
                      className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-red-50 text-red-600 font-bold text-sm hover:bg-red-500 hover:text-white transition-all group/btn border border-red-100 hover:border-red-500"
                    >
                      <X className="w-5 h-5 group-hover/btn:scale-110 transition-transform" /> Reject
                    </button>
                    <button 
                      onClick={() => activeTab === 'staff' ? handleResolveStaff(leave.id, 'Approved') : handleResolveStudent(leave.id, 'Approved')}
                      className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-green-500 text-white font-bold text-sm hover:bg-green-600 transition-all shadow-lg shadow-green-500/20 group/btn"
                    >
                      <Check className="w-5 h-5 group-hover/btn:scale-110 transition-transform" /> Approve
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}