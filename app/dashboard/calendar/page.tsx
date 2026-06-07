"use client";

import { useState, useEffect } from "react";
import { Calendar as CalendarIcon, Plus, Trash2, Loader2, AlertCircle, CalendarX2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CalendarManagerPage() {
  const [user, setUser] = useState<any>(null);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Form State
  const [title, setTitle] = useState("");
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchHolidays(parsedUser.school_id);
    }
  }, []);

  const fetchHolidays = async (schoolId: number) => {
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/holidays?schoolId=${schoolId}`);
      if (res.ok) {
        const data = await res.json();
        setHolidays(data);
      }
    } catch (err) {
      console.error("Failed to fetch holidays");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper: Get all dates between start and end date
  const getDatesInRange = (start: string, end: string) => {
    const dates = [];
    let currentDate = new Date(start);
    const stopDate = new Date(end);
    
    while (currentDate <= stopDate) {
      dates.push(new Date(currentDate).toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return dates;
  };

  const handleAddHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !title) return;
    if (isMultiDay && !endDate) return;
    if (isMultiDay && new Date(endDate) < new Date(startDate)) {
      alert("End date cannot be before start date.");
      return;
    }

    setIsSaving(true);

    try {
      const datesToSave = isMultiDay ? getDatesInRange(startDate, endDate) : [startDate];

      // Fire off requests for all dates simultaneously
      await Promise.all(
        datesToSave.map(dateStr => 
          fetch(`https://rivara-api.onrender.com/admin/holidays`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ schoolId: user.school_id, date: dateStr, title })
          })
        )
      );

      // Reset and refresh
      setTitle("");
      setStartDate("");
      setEndDate("");
      setIsMultiDay(false);
      fetchHolidays(user.school_id);

    } catch (err) {
      alert("Network error while saving holidays.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Remove this holiday? The system will treat it as a standard working day again.")) return;
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/holidays/${id}`, { method: 'DELETE' });
      if (res.ok) setHolidays(prev => prev.filter(h => h.id !== id));
    } catch (err) {
      alert("Failed to delete.");
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto pb-10">
      
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Academic Calendar</h1>
        <p className="text-slate-500 font-medium mt-1 text-lg">Manage non-working days to ensure automated attendance algorithms run accurately.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ADD HOLIDAY FORM */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 sticky top-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center mb-4 border border-orange-100">
                  <CalendarIcon className="w-6 h-6 text-orange-500" />
                </div>
                <h2 className="text-xl font-black text-slate-900">Declare Holiday</h2>
              </div>
              
              {/* Single / Multi Toggle */}
              <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200 shadow-inner">
                <button 
                  type="button" onClick={() => setIsMultiDay(false)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${!isMultiDay ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Single
                </button>
                <button 
                  type="button" onClick={() => setIsMultiDay(true)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${isMultiDay ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Range
                </button>
              </div>
            </div>

            <form onSubmit={handleAddHoliday} className="space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Event Title</label>
                <input 
                  type="text" required
                  value={title} onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Diwali Break, Heavy Rain..."
                  className="w-full px-4 py-3.5 bg-white border-2 border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all shadow-sm placeholder:text-slate-300"
                />
              </div>

              <AnimatePresence mode="popLayout">
                {/* Single Day Input */}
                {!isMultiDay && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Date</label>
                    <input 
                      type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-4 py-3.5 bg-white border-2 border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all shadow-sm"
                    />
                  </motion.div>
                )}

                {/* Multi-Day Input */}
                {isMultiDay && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-3">
                    <div className="flex-1">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Start Date</label>
                      <input 
                        type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-3 bg-white border-2 border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all shadow-sm text-sm"
                      />
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300 mt-6 shrink-0" />
                    <div className="flex-1">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">End Date</label>
                      <input 
                        type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate}
                        className="w-full px-3 py-3 bg-white border-2 border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all shadow-sm text-sm"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3 items-start">
                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-800 font-medium leading-relaxed">
                  The system will automatically suspend absence alerts for staff and students on {isMultiDay ? "these dates" : "this date"}.
                </p>
              </div>

              <button 
                type="submit" disabled={isSaving}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98]"
              >
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Plus className="w-5 h-5" /> Register Holiday</>}
              </button>
            </form>
          </div>
        </div>

        {/* HOLIDAY LIST */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest px-2 mb-2">Registered Non-Working Days</h3>
          
          {isLoading ? (
            <div className="flex items-center justify-center p-12 bg-white rounded-[2rem] border border-slate-200">
              <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
            </div>
          ) : holidays.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 bg-white rounded-[2rem] border border-slate-200 text-center">
              <CalendarX2 className="w-16 h-16 text-slate-200 mb-4" />
              <h4 className="text-lg font-black text-slate-900">No Holidays Registered</h4>
              <p className="text-slate-500 font-medium text-sm mt-1">The system will treat Monday - Saturday as standard working days.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence>
                {holidays.map((h, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: Math.min(i * 0.05, 0.5) }}
                    key={h.id}
                    className="bg-white p-5 rounded-2xl border-2 border-slate-100 shadow-sm flex items-center justify-between group hover:border-orange-200 hover:shadow-md transition-all relative overflow-hidden"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-500 rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-orange-50 flex flex-col items-center justify-center border border-orange-100 text-orange-600">
                        <span className="text-[10px] font-black uppercase leading-none">{new Date(h.date).toLocaleString('default', { month: 'short' })}</span>
                        <span className="text-xl font-black leading-none mt-1">{new Date(h.date).getDate()}</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-base line-clamp-1">{h.title}</h4>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-1">{new Date(h.date).getFullYear()}</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleDelete(h.id)}
                      className="p-2.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                      title="Remove Holiday"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}