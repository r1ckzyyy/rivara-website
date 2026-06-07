"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Phone, Mail, MapPin, Loader2 } from "lucide-react";

export default function ClassDirectoryPage() {
  const [user, setUser] = useState<any>(null);
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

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
    if (user && selectedClass) {
      fetchStudents(user.school_id, selectedClass);
    }
  }, [user, selectedClass]);

  const fetchStudents = async (schoolId: number, className: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/api/teacher/students?schoolId=${schoolId}&className=${className}`);
      if (res.ok) setStudents(await res.json());
    } catch (err) {
      console.error("Failed to fetch students");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto pb-10">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Users className="w-8 h-8 text-indigo-500" /> Class Directory
          </h1>
          <p className="text-slate-500 font-medium mt-1">Access student records and parent contact information.</p>
        </div>
        <select 
          value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} 
          className="px-6 py-3 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-bold text-slate-800 outline-none cursor-pointer w-full md:w-auto"
        >
          {assignedClasses.length === 0 ? <option>No classes assigned</option> : assignedClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-indigo-500" /></div>
      ) : students.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-20 text-center text-slate-400">
          <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <h4 className="text-xl font-black text-slate-900">Empty Class</h4>
          <p className="text-sm font-medium mt-1">No students are currently enrolled in Class {selectedClass}.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {students.map((student, i) => (
            <motion.div key={student.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-black text-2xl text-indigo-600 overflow-hidden">
                  {student.profile_picture ? <img src={student.profile_picture} alt="" className="w-full h-full object-cover" /> : student.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 leading-tight">{student.name}</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">ID: #{student.id}</p>
                </div>
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {student.father_phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400"><Phone className="w-3.5 h-3.5" /></div>
                    <div><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Father</p><p className="text-sm font-bold text-slate-700">{student.father_phone}</p></div>
                  </div>
                )}
                {student.mother_phone && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400"><Phone className="w-3.5 h-3.5" /></div>
                    <div><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mother</p><p className="text-sm font-bold text-slate-700">{student.mother_phone}</p></div>
                  </div>
                )}
                {student.parent_email && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400"><Mail className="w-3.5 h-3.5" /></div>
                    <div className="truncate"><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email</p><p className="text-sm font-bold text-slate-700 truncate">{student.parent_email}</p></div>
                  </div>
                )}
                {student.bus_route && (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400"><MapPin className="w-3.5 h-3.5" /></div>
                    <div><p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Transport</p><p className="text-sm font-bold text-slate-700">Route {student.bus_route}</p></div>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}