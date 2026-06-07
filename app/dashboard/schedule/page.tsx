"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, CalendarDays, Loader2, MapPin, BookOpen } from "lucide-react";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function MySchedulePage() {
  const [user, setUser] = useState<any>(null);
  
  const today = new Date().toLocaleString('en-US', { weekday: 'long' });
  const [selectedDay, setSelectedDay] = useState(DAYS_OF_WEEK.includes(today) ? today : "Monday");
  
  const [schedule, setSchedule] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchMySchedule(parsedUser.school_id, parsedUser.id, parsedUser.assigned_classes);
    }
  }, [selectedDay]);

  const fetchMySchedule = async (schoolId: number, teacherId: number, assignedClasses: string) => {
    setIsLoading(true);
    try {
      const classes = assignedClasses ? assignedClasses.split(',').map(c => c.trim()).filter(Boolean) : [];
      if (classes.length === 0) {
        setSchedule([]);
        setIsLoading(false);
        return;
      }

      // Fetch timetable for ALL assigned classes simultaneously
      const promises = classes.map(c => 
        fetch(`https://rivara-api.onrender.com/api/timetable?schoolId=${schoolId}&className=${c}&dayOfWeek=${selectedDay}`).then(r => r.json())
      );
      
      const results = await Promise.all(promises);
      const allPeriods = results.flat();
      
      // Filter out only the periods that belong to THIS teacher, then sort by time
      const myPeriods = allPeriods
        .filter(p => p.teacher_id === teacherId)
        .sort((a, b) => a.start_time.localeCompare(b.start_time));

      setSchedule(myPeriods);
    } catch (err) {
      console.error("Failed to fetch schedule");
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':');
    const h = parseInt(hours);
    return `${h % 12 || 12}:${minutes} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <CalendarDays className="w-8 h-8 text-blue-500" /> My Schedule
        </h1>
        <p className="text-slate-500 font-medium mt-1">Your personal timetable across all assigned classes.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-4 mb-6">
        {DAYS_OF_WEEK.map(day => (
          <button
            key={day} onClick={() => setSelectedDay(day)}
            className={`px-6 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
              selectedDay === day ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-500 border border-slate-200 hover:border-slate-300"
            }`}
          >
            {day === today ? "Today" : day}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-blue-500" /></div>
        ) : schedule.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-20 text-center">
            <Clock className="w-16 h-16 text-slate-200 mb-4" />
            <h4 className="text-xl font-black text-slate-900">Free Day!</h4>
            <p className="text-slate-500 font-medium text-sm mt-1">You have no classes scheduled for {selectedDay}.</p>
          </div>
        ) : (
          <div className="p-8 space-y-4 relative">
            <div className="absolute left-[88px] top-12 bottom-12 w-0.5 bg-slate-100 hidden md:block"></div>
            <AnimatePresence>
              {schedule.map((period, i) => (
                <motion.div key={period.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="flex flex-col md:flex-row gap-6 relative z-10">
                  
                  <div className="md:w-24 shrink-0 pt-2 flex md:block items-center gap-4">
                    <p className="text-sm font-black text-slate-900">{formatTime(period.start_time)}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest md:mt-1">{formatTime(period.end_time)}</p>
                  </div>

                  <div className="flex-1 bg-slate-50 border border-slate-100 p-5 rounded-2xl flex items-center justify-between group hover:border-blue-200 hover:bg-blue-50/50 transition-colors shadow-sm">
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2"><BookOpen className="w-4 h-4 text-blue-500"/> {period.subject}</h4>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-[10px] font-black text-white uppercase tracking-wider bg-slate-800 px-2.5 py-1 rounded-md shadow-sm">Class {period.class_name}</span>
                        <span className="text-xs font-bold text-slate-500">{period.period_name}</span>
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors shadow-sm">
                      <MapPin className="w-5 h-5" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}