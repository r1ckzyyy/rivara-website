"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Plus, Trash2, Loader2, Calendar, BookOpen, User as UserIcon } from "lucide-react";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TimetablePage() {
  const [user, setUser] = useState<any>(null);
  const [classes, setClasses] = useState<string[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [timetable, setTimetable] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [periodName, setPeriodName] = useState("");
  const [subject, setSubject] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchInitialData(parsedUser.school_id);
    }
  }, []);

  useEffect(() => {
    if (user && selectedClass && selectedDay) {
      fetchTimetable(user.school_id, selectedClass, selectedDay);
    }
  }, [selectedClass, selectedDay, user]);

  const fetchInitialData = async (schoolId: number) => {
    try {
      const [classRes, teacherRes] = await Promise.all([
        fetch(`https://rivara-api.onrender.com/admin/classes?schoolId=${schoolId}`),
        fetch(`https://rivara-api.onrender.com/admin/staff-list?schoolId=${schoolId}`)
      ]);
      const classData = await classRes.json();
      const staffData = await teacherRes.json();
      
      setClasses(classData);
      if (classData.length > 0) setSelectedClass(classData[0]);
      
      // Filter only teachers from the staff list
      setTeachers(staffData.filter((s: any) => s.role_name === 'Teacher'));
    } catch (err) {
      console.error("Failed to load initial data");
    }
  };

  const fetchTimetable = async (schoolId: number, className: string, day: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/api/timetable?schoolId=${schoolId}&className=${className}&dayOfWeek=${day}`);
      if (res.ok) setTimetable(await res.json());
    } catch (err) {
      console.error("Failed to fetch timetable");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPeriod = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!periodName || !subject || !startTime || !endTime || !teacherId) return;
    setIsSaving(true);

    try {
      const res = await fetch(`https://rivara-api.onrender.com/api/timetable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolId: user.school_id, 
          className: selectedClass, 
          dayOfWeek: selectedDay,
          periodName, 
          subject, 
          startTime, 
          endTime, 
          teacherId: parseInt(teacherId)
        })
      });

      if (res.ok) {
        setPeriodName(""); setSubject(""); setStartTime(""); setEndTime(""); setTeacherId("");
        fetchTimetable(user.school_id, selectedClass, selectedDay);
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Remove this period? This will update the students' apps instantly.")) return;
    try {
      const res = await fetch(`https://rivara-api.onrender.com/api/timetable/${id}`, { method: 'DELETE' });
      if (res.ok) setTimetable(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert("Failed to delete.");
    }
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${minutes} ${ampm}`;
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto pb-10">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Clock className="w-8 h-8 text-orange-500" /> Timetable Control
          </h1>
          <p className="text-slate-500 font-medium mt-1">Manage class schedules and assign teachers to specific periods.</p>
        </div>
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2 w-full md:w-auto">
          <Calendar className="w-5 h-5 text-slate-400 ml-2" />
          <select 
            value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}
            className="px-4 py-2 bg-slate-50 rounded-xl font-bold text-slate-800 outline-none cursor-pointer w-full md:w-auto border-none"
          >
            {classes.length === 0 ? <option>No Classes Found</option> : classes.map(c => <option key={c} value={c}>Class {c}</option>)}
          </select>
        </div>
      </div>

      {/* Day Selector */}
      <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-4 mb-6">
        {DAYS_OF_WEEK.map(day => (
          <button
            key={day} onClick={() => setSelectedDay(day)}
            className={`px-6 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
              selectedDay === day ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-500 border border-slate-200 hover:border-slate-300"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* ADD PERIOD FORM */}
        <div className="xl:col-span-4 bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 sticky top-8">
          <h2 className="text-xl font-black text-slate-900 mb-6">Add Period</h2>
          <form onSubmit={handleAddPeriod} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Start Time</label>
                <input type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">End Time</label>
                <input type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all" />
              </div>
            </div>
            
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Period Name</label>
              <input type="text" required value={periodName} onChange={(e) => setPeriodName(e.target.value)} placeholder="e.g. 1st Period, Recess..." className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all" />
            </div>
            
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Subject</label>
              <input type="text" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Mathematics" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all" />
            </div>
            
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Assigned Teacher</label>
              <select required value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none font-bold text-slate-800 transition-all cursor-pointer">
                <option value="">Select Teacher...</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            
            <button type="submit" disabled={isSaving || !selectedClass} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70">
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Plus className="w-5 h-5" /> Save Period</>}
            </button>
          </form>
        </div>

        {/* TIMETABLE VIEW */}
        <div className="xl:col-span-8">
          {isLoading ? (
            <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-orange-500" /></div>
          ) : timetable.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-slate-200 text-center shadow-sm">
              <Clock className="w-16 h-16 text-slate-200 mb-4" />
              <h4 className="text-xl font-black text-slate-900">No Schedule Found</h4>
              <p className="text-slate-500 font-medium text-sm mt-1">Class {selectedClass} has no classes scheduled for {selectedDay}.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {timetable.map((period, i) => (
                  <motion.div key={period.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-orange-200 transition-all">
                    <div className="flex items-center gap-6">
                      <div className="text-center min-w-[100px] border-r border-slate-100 pr-6">
                        <p className="text-sm font-black text-slate-900">{formatTime(period.start_time)}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">TO</p>
                        <p className="text-sm font-black text-slate-500">{formatTime(period.end_time)}</p>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2"><BookOpen className="w-4 h-4 text-orange-500"/> {period.subject}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-md">{period.period_name}</span>
                          <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5"><UserIcon className="w-3.5 h-3.5 text-slate-400" /> {period.teacher_name}</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => handleDelete(period.id)} className="p-3 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100">
                      <Trash2 className="w-5 h-5" />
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