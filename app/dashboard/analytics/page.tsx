"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { Calendar, Download, TrendingDown, TrendingUp, Loader2, Search, Users } from "lucide-react";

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

// 🟢 NEW: Define your academic months here
const AVAILABLE_MONTHS = [
  "January 2026", "February 2026", "March 2026", 
  "April 2026", "May 2026", "June 2026", 
  "July 2026", "August 2026", "September 2026", 
  "October 2026", "November 2026", "December 2026"
];

export default function AnalyticsPage() {
  const [user, setUser] = useState<any>(null);
  
  // 🟢 FIXED: Automatically default to the current real-world month
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.toLocaleString('default', { month: 'long' })} ${d.getFullYear()}`;
  });
  
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isLoading, setIsLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  const [classList, setClassList] = useState<string[]>([]);
  const [metrics, setMetrics] = useState({ 
    monthlyAverage: 0, 
    highestClass: { name: "N/A", rate: 0 }, 
    defaulterClass: { name: "N/A", rate: 0 } 
  });

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchAnalytics(parsedUser.school_id, selectedMonth, selectedClass);
    }
  }, [selectedMonth, selectedClass]);

  const fetchAnalytics = async (schoolId: number, monthStr: string, className: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/attendance-analytics?schoolId=${schoolId}&month=${monthStr}&className=${className}`);
      const data = await res.json();
      
      if (data.noData || !data.chartData) {
        setChartData([]);
        setMetrics({ monthlyAverage: 0, highestClass: { name: "N/A", rate: 0 }, defaulterClass: { name: "N/A", rate: 0 } });
      } else {
        setChartData(data.chartData);
        
        if (className === "All Classes") {
           setClassList(data.chartData.map((c: any) => c.name.replace('Class ', '')));
        }

        setMetrics({
          monthlyAverage: Number(data.monthlyAverage) ?? 0,
          highestClass: { 
            name: data.highestClass?.name || "N/A", 
            rate: Number(data.highestClass?.attendance ?? data.highestClass?.rate) ?? 0 
          },
          defaulterClass: { 
            name: data.defaulterClass?.name || "N/A", 
            rate: Number(data.defaulterClass?.attendance ?? data.defaulterClass?.rate) ?? 0 
          }
        });
      }
    } catch (e) {
      setChartData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredData = chartData.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const chartHeight = Math.max(400, filteredData.length * 50);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto pb-20">
      
      {/* Header */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Academic Analytics</h1>
          <p className="text-slate-500 font-medium mt-1">
            Reviewing <span className="text-orange-600 font-bold">{selectedClass}</span> for {selectedMonth}
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm w-full xl:w-auto">
          <select 
            value={selectedClass} 
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-4 py-2 bg-slate-50 rounded-xl text-sm font-bold border-none outline-none cursor-pointer w-full md:w-auto"
          >
            <option value="All Classes">All Classes</option>
            {classList.map(c => <option key={c} value={c}>Class {c}</option>)}
          </select>
          
          <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

          {/* 🟢 FIXED: Added horizontal scrolling (overflow-x-auto) so buttons don't break the layout */}
          <div className="flex gap-1 overflow-x-auto custom-scrollbar pb-1 md:pb-0 max-w-[400px] w-full">
            {AVAILABLE_MONTHS.map((month) => (
              <button
                key={month} onClick={() => setSelectedMonth(month)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  selectedMonth === month ? "bg-slate-900 text-white shadow-md" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {month.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <MetricCard label="Monthly Average" value={`${metrics.monthlyAverage}%`} icon={TrendingUp} active={metrics.monthlyAverage >= 85} />
        <MetricDrilldown label="Highest Performing" title={metrics.highestClass.name} value={`${metrics.highestClass.rate}%`} />
        <MetricDrilldown label="Defaulter Risk" title={metrics.defaulterClass.name} value={`${metrics.defaulterClass.rate}%`} danger />
      </div>

      {/* Main Insights Container */}
      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
               <Users className="w-5 h-5 text-orange-500" />
            </div>
            <h3 className="text-xl font-black text-slate-900">
              {selectedClass === "All Classes" ? "Campus Performance Distribution" : `Student Standings: ${selectedClass}`}
            </h3>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" placeholder="Search..." 
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-orange-500/10 outline-none"
            />
          </div>
        </div>

        <div className="p-8 max-h-[600px] overflow-y-auto custom-scrollbar">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-orange-500" /></div>
          ) : filteredData.length === 0 ? (
            <div className="py-20 text-center text-slate-400 font-bold flex flex-col items-center gap-2">
               <Calendar className="w-10 h-10 opacity-10" />
               No attendance records found for this period.
            </div>
          ) : (
            <div style={{ height: `${chartHeight}px` }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredData} layout="vertical" margin={{ left: 20, right: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={140} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#475569', fontSize: 12, fontWeight: 700}} 
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="attendance" radius={[0, 4, 4, 0]} barSize={24}>
                    {filteredData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.attendance >= 85 ? '#10b981' : entry.attendance >= 75 ? '#f59e0b' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, active }: any) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-black text-slate-900">{value}</p>
      </div>
      <div className={`p-4 rounded-full ${active ? "bg-green-50 text-green-500" : "bg-red-50 text-red-500"}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}

function MetricDrilldown({ label, title, value, danger }: any) {
  return (
    <div className={`bg-white rounded-3xl p-6 border ${danger ? 'border-red-100' : 'border-slate-200'} shadow-sm flex items-center justify-between relative overflow-hidden`}>
      {danger && <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 blur-[30px] rounded-full pointer-events-none" />}
      <div className="relative z-10">
        <p className={`text-xs font-bold ${danger ? 'text-red-400' : 'text-slate-400'} uppercase tracking-widest mb-1`}>{label}</p>
        <p className="text-xl font-black text-slate-900 truncate max-w-[150px]">{title}</p>
      </div>
      <div className="text-right relative z-10">
        <p className={`${danger ? 'text-red-500' : 'text-green-500'} font-bold`}>{value}</p>
        <p className="text-[10px] font-bold text-slate-400 uppercase">Avg. Rate</p>
      </div>
    </div>
  );
}