"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckSquare, Loader2, Users, Calendar, UserX, CheckCircle2, BellRing, X } from "lucide-react";

export default function MarkAttendancePage() {
  const [user, setUser] = useState<any>(null);
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<any[]>([]);
  const [absentIds, setAbsentIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 🟢 NEW: Custom Toast State
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      if (parsedUser.assigned_classes) {
        const classes = parsedUser.assigned_classes.split(',').map((c: string) => c.trim()).filter(Boolean);
        setAssignedClasses(classes);
        if (classes.length > 0) setSelectedClass(classes[0]);
      }
    }
  }, []);

  useEffect(() => {
    if (user && selectedClass) fetchStudents(user.school_id, selectedClass);
  }, [user, selectedClass]);

  const fetchStudents = async (schoolId: number, className: string) => {
    setIsLoading(true);
    setAbsentIds([]); 
    try {
      const res = await fetch(`https://rivara-api.onrender.com/api/teacher/students?schoolId=${schoolId}&className=${className}`);
      if (res.ok) setStudents(await res.json());
    } catch (err) {
      console.error("Failed to fetch students");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAbsence = (studentId: number) => {
    setAbsentIds(prev => prev.includes(studentId) ? prev.filter(id => id !== studentId) : [...prev, studentId]);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleSubmit = async () => {
    if (students.length === 0) return;
    setIsSubmitting(true);

    const allStudentIds = students.map(s => s.id);
    const absentRecords = absentIds.map(id => ({ studentId: id }));

    try {
      const res = await fetch(`https://rivara-api.onrender.com/teacher/submit-attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schoolId: user.school_id, teacherId: user.id, className: selectedClass, date, allStudentIds, absentRecords })
      });

      if (res.ok) {
        showToast(`Attendance locked for Class ${selectedClass}. Parents notified!`);
        setAbsentIds([]); 
      } else {
        showToast("Error: Failed to submit attendance.");
      }
    } catch (err) {
      showToast("Error: Network connection failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto pb-10 relative">
      {/* 🟢 NEW: Beautiful Animated Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: 50 }} animate={{ opacity: 1, y: 0, x: 0 }} exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-10 right-10 z-50 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-slate-700"
          >
            <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="font-bold text-sm">{toastMessage}</p>
            <button onClick={() => setToastMessage("")} className="text-slate-400 hover:text-white transition-colors ml-4"><X className="w-5 h-5"/></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <CheckSquare className="w-8 h-8 text-orange-500" /> Mark Attendance
          </h1>
          <p className="text-slate-500 font-medium mt-1">Record daily presence and automatically notify parents.</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden mb-6 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Users className="w-4 h-4"/> Select Class</label>
            <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-orange-500 outline-none font-bold text-slate-800 cursor-pointer">
              {assignedClasses.length === 0 ? <option>No classes assigned</option> : assignedClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Calendar className="w-4 h-4"/> Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-orange-500 outline-none font-bold text-slate-800" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-lg font-black text-slate-900">Student Roster ({students.length})</h3>
          <div className="flex gap-4">
            <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1 rounded-lg">Present: {students.length - absentIds.length}</span>
            <span className="text-sm font-bold text-red-600 bg-red-50 px-3 py-1 rounded-lg">Absent: {absentIds.length}</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-orange-500" /></div>
        ) : students.length === 0 ? (
          <div className="text-center p-20 text-slate-400">
            <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <h4 className="text-lg font-black text-slate-900">No Students Found</h4>
            <p className="text-sm font-medium">There are no students registered in Class {selectedClass}.</p>
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map(student => {
              const isAbsent = absentIds.includes(student.id);
              return (
                <div key={student.id} onClick={() => toggleAbsence(student.id)} className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${isAbsent ? 'border-red-500 bg-red-50' : 'border-slate-100 bg-white hover:border-orange-200 shadow-sm'}`}>
                  <div className={`w-12 h-12 rounded-full flex flex-col items-center justify-center font-black text-lg text-white shadow-sm ${isAbsent ? 'bg-red-500' : 'bg-green-500'}`}>
                    {isAbsent ? <UserX className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{student.name}</h4>
                    <p className={`text-xs font-bold uppercase tracking-wider ${isAbsent ? 'text-red-500' : 'text-slate-400'}`}>
                      {isAbsent ? 'Marked Absent' : 'Present'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="p-6 bg-slate-50/50 border-t border-slate-100">
          <button onClick={handleSubmit} disabled={isSubmitting || students.length === 0} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><BellRing className="w-5 h-5" /> Submit Attendance to System</>}
          </button>
        </div>
      </div>
    </div>
  );
}