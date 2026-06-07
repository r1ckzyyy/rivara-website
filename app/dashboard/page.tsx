"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Users, BookOpen, ShieldCheck, Activity, CheckSquare, 
  FileText, TrendingUp, Megaphone, UserPlus, PieChart, CheckCircle, AlertCircle
} from "lucide-react";
import Link from "next/link";
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, Cell } from "recharts";

// Custom Tooltip for the chart
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 p-4 rounded-2xl shadow-2xl">
        <p className="text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">{label}</p>
        <p className="text-white font-black text-2xl flex items-center gap-1">
          {payload[0].value}% <span className="text-sm font-medium text-slate-400">Present</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardOverview() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({ total: 0, staff: 0, teachers: 0, students: 0 });
  
  // Class Analytics State
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [classMetrics, setClassMetrics] = useState<any>(null);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      const role = parsedUser.role_name;

      if (role === 'Admin' || role === 'Owner' || role === 'Coordinator') {
        fetchStats(parsedUser.school_id, parsedUser.id);
        // 🟢 FIXED: Safely fetch the entire campus performance
        fetchClassAnalytics(parsedUser.school_id, "All Classes");
      } 
      else if (role === 'Teacher') {
        const classes = parsedUser.assigned_classes ? parsedUser.assigned_classes.split(',').map((c: string) => c.trim()).filter(Boolean) : [];
        setAssignedClasses(classes);
        if (classes.length > 0) {
          setSelectedClass(classes[0]);
          fetchClassAnalytics(parsedUser.school_id, classes[0]);
        }
      }
    }
  }, []);

  // Fetch new data if a Teacher switches their class dropdown
  useEffect(() => {
    if (user && user.role_name === 'Teacher' && selectedClass) {
      fetchClassAnalytics(user.school_id, selectedClass);
    }
  }, [selectedClass]);

  const fetchStats = async (schoolId: number, userId: number) => {
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/stats?userId=${userId}`);
      if (res.ok) setStats(await res.json());
    } catch (err) { console.error("Failed to fetch stats"); }
  };

  const fetchClassAnalytics = async (schoolId: number, className: string) => {
    setIsLoadingMetrics(true);
    
    // 🟢 FIXED: Bulletproof month formatting to prevent URL crashes
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const d = new Date();
    const monthStr = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    
    try {
      // 🟢 FIXED: encodeURIComponent prevents spaces in "All Classes" from breaking the fetch request
      const res = await fetch(`https://rivara-api.onrender.com/admin/attendance-analytics?schoolId=${schoolId}&month=${encodeURIComponent(monthStr)}&className=${encodeURIComponent(className)}`);
      const data = await res.json();
      
      if (!data.noData && !data.error) setClassMetrics(data);
      else setClassMetrics(null);
    } catch (e) { 
      setClassMetrics(null); 
    } finally {
      setIsLoadingMetrics(false);
    }
  };

  if (!user) return null;

  const chartHeight = Math.max(250, (classMetrics?.chartData?.length || 0) * 45);

  // ========================================================
  // 🟢 TEACHER DASHBOARD VIEW
  // ========================================================
  if (user.role_name === 'Teacher') {
    return (
      <div className="max-w-7xl mx-auto pb-10">
        <div className="bg-slate-900 rounded-[2rem] p-10 text-white shadow-xl relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3" />
          <div className="relative z-10">
            <h1 className="text-4xl font-black tracking-tight mb-2">Hello, {user.name}!</h1>
            <p className="text-slate-300 text-lg">Welcome to your Teacher Portal for {user.school_name || "your school"}.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2">Class Analytics ({new Date().toLocaleString('default', { month: 'long' })})</h3>
              <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="px-4 py-2 bg-white border border-slate-200 shadow-sm rounded-xl text-sm font-bold text-slate-800 outline-none cursor-pointer">
                {assignedClasses.length === 0 ? <option>No Classes Assigned</option> : assignedClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Class Average</p>
                  <p className="text-3xl font-black text-slate-900">{classMetrics?.monthlyAverage ?? 0}%</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-500"><TrendingUp className="w-6 h-6"/></div>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Defaulter Risk</p>
                  <p className="text-xl font-black text-slate-900 max-w-[120px] truncate">{classMetrics?.defaulterClass?.name || "N/A"}</p>
                </div>
                <div className="text-right">
                  <p className="text-red-500 font-bold">{classMetrics?.defaulterClass?.attendance ?? 0}%</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Rate</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 overflow-hidden">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Student Standings</h4>
              {isLoadingMetrics ? (
                 <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div></div>
              ) : !classMetrics || !classMetrics.chartData || classMetrics.chartData.length === 0 ? (
                 <div className="py-10 text-center text-slate-400 font-bold flex flex-col items-center gap-2">
                   No attendance records found for this month yet.
                 </div>
              ) : (
                <div style={{ height: `${chartHeight}px` }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={classMetrics.chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 11, fontWeight: 700}} />
                      <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                      <Bar dataKey="attendance" radius={[0, 4, 4, 0]} barSize={16}>
                        {classMetrics.chartData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.attendance >= 85 ? '#10b981' : entry.attendance >= 75 ? '#f59e0b' : '#ef4444'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
             <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2 mb-4">Quick Actions</h3>
             <div className="flex flex-col gap-3">
               <Link href="/dashboard/attendance" className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-orange-500 hover:shadow-md transition-all flex items-center gap-4 group">
                 <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform"><CheckSquare className="w-5 h-5"/></div>
                 <div><h4 className="font-bold text-slate-900 text-sm">Mark Attendance</h4><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Record Daily Logs</p></div>
               </Link>
               <Link href="/dashboard/homework" className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex items-center gap-4 group">
                 <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform"><BookOpen className="w-5 h-5"/></div>
                 <div><h4 className="font-bold text-slate-900 text-sm">Assign Homework</h4><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Push Assignments</p></div>
               </Link>
               <Link href="/dashboard/reports" className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-green-500 hover:shadow-md transition-all flex items-center gap-4 group">
                 <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform"><FileText className="w-5 h-5"/></div>
                 <div><h4 className="font-bold text-slate-900 text-sm">Upload Reports</h4><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Submit to Admins</p></div>
               </Link>
             </div>
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // 🟢 ADMIN / OWNER / COORDINATOR DASHBOARD VIEW
  // ========================================================
  return (
    <div className="max-w-7xl mx-auto pb-10">
      
      <div className="bg-slate-900 rounded-[2rem] p-10 text-white shadow-xl relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3" />
        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-2">Hello, {user.name}!</h1>
          <p className="text-slate-300 text-lg">Welcome to {user.school_name || "your school"}'s Overview!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center mb-4"><Users className="w-5 h-5 text-blue-500" /></div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Enrolled</p>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats.students}</p>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center mb-4"><BookOpen className="w-5 h-5 text-orange-500" /></div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Teachers</p>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats.teachers}</p>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center mb-4"><ShieldCheck className="w-5 h-5 text-green-500" /></div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Support Staff</p>
          <p className="text-3xl font-black text-slate-900 mt-1">{stats.staff}</p>
        </div>
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center"><Activity className="w-5 h-5 text-purple-500" /></div>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" /> Live</span>
          </div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">System Status</p>
          <p className="text-3xl font-black text-slate-900 mt-1">Online</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-xl font-black text-slate-900">Performance Comparison</h4>
              <p className="text-sm text-slate-500 font-medium">Monitoring {classMetrics?.chartData?.length || 0} class segments</p>
            </div>
            <Link href="/dashboard/analytics" className="text-orange-600 text-sm font-bold hover:text-orange-700 transition-colors">Full View &rarr;</Link>
          </div>
          
          <div className="flex-1">
            {isLoadingMetrics ? (
                <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div></div>
            ) : !classMetrics || !classMetrics.chartData || classMetrics.chartData.length === 0 ? (
                <div className="py-10 text-center text-slate-400 font-bold flex flex-col items-center gap-2">
                  <AlertCircle className="w-12 h-12 opacity-20 mb-2" />
                  No attendance records found to compare.
                </div>
            ) : (
              <div style={{ height: `${chartHeight}px` }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={classMetrics.chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" domain={[0, 100]} hide />
                    <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 11, fontWeight: 700}} />
                    <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="attendance" radius={[0, 4, 4, 0]} barSize={16}>
                      {classMetrics.chartData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.attendance >= 85 ? '#10b981' : entry.attendance >= 75 ? '#f59e0b' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <h3 className="text-xl font-black text-slate-900 mb-6">Workflows</h3>
          <div className="flex flex-col gap-4">
            
            <Link href="/dashboard/broadcast" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-orange-500 transition-all flex items-start gap-4 group">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-orange-50 transition-colors"><Megaphone className="w-5 h-5 text-slate-600 group-hover:text-orange-500" /></div>
              <div><h4 className="font-bold text-slate-900">Issue Broadcast</h4><p className="text-xs text-slate-500 mt-1">Send an urgent megaphone alert.</p></div>
            </Link>

            {(user.role_name === 'Admin' || user.role_name === 'Owner') && (
              <>
                <Link href="/dashboard/add-user" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-500 transition-all flex items-start gap-4 group">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-blue-50 transition-colors"><UserPlus className="w-5 h-5 text-slate-600 group-hover:text-blue-500" /></div>
                  <div><h4 className="font-bold text-slate-900">Onboard Users</h4><p className="text-xs text-slate-500 mt-1">Add new students or staff.</p></div>
                </Link>
                <Link href="/dashboard/analytics" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-green-500 transition-all flex items-start gap-4 group">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-green-50 transition-colors"><PieChart className="w-5 h-5 text-slate-600 group-hover:text-green-500" /></div>
                  <div><h4 className="font-bold text-slate-900">Deep Analytics</h4><p className="text-xs text-slate-500 mt-1">Investigate attendance data.</p></div>
                </Link>
              </>
            )}

            {user.role_name === 'Coordinator' && (
              <>
                <Link href="/dashboard/leaves" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-purple-500 transition-all flex items-start gap-4 group">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-purple-50 transition-colors"><CheckCircle className="w-5 h-5 text-slate-600 group-hover:text-purple-500" /></div>
                  <div><h4 className="font-bold text-slate-900">Leave Approvals</h4><p className="text-xs text-slate-500 mt-1">Review absence requests.</p></div>
                </Link>
                <Link href="/dashboard/review" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-500 transition-all flex items-start gap-4 group">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center group-hover:bg-blue-50 transition-colors"><FileText className="w-5 h-5 text-slate-600 group-hover:text-blue-500" /></div>
                  <div><h4 className="font-bold text-slate-900">Review Reports</h4><p className="text-xs text-slate-500 mt-1">Approve student grade cards.</p></div>
                </Link>
              </>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}