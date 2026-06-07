"use client";

import { useState, useEffect, useRef } from "react";
import { FileText, Loader2, UploadCloud, Users, CheckCircle2, Send, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function UploadReportsPage() {
  const [user, setUser] = useState<any>(null);
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  
  const [selectedClass, setSelectedClass] = useState("");
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [termName, setTermName] = useState("");
  
  // File State
  const [fileName, setFileName] = useState("");
  const [fileBase64, setFileBase64] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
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
    if (user && selectedClass) {
      fetchStudents(user.school_id, selectedClass);
    }
  }, [user, selectedClass]);

  const fetchStudents = async (schoolId: number, className: string) => {
    setIsLoadingStudents(true);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/api/teacher/students?schoolId=${schoolId}&className=${className}`);
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
        if (data.length > 0) setSelectedStudentId(data[0].id.toString());
        else setSelectedStudentId("");
      }
    } catch (err) {
      console.error("Failed to fetch students");
    } finally {
      setIsLoadingStudents(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast("Error: File must be under 10MB.");
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).replace(/^data:(.*,)?/, "");
      setFileBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !selectedStudentId || !termName || !fileBase64) {
      showToast("Please complete all required fields and attach a document.");
      return;
    }
    
    setIsSubmitting(true);

    try {
      const res = await fetch(`https://rivara-api.onrender.com/teacher/upload-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolId: user.school_id,
          teacherId: user.id,
          studentId: parseInt(selectedStudentId),
          className: selectedClass,
          termName,
          fileName,
          fileData: fileBase64
        })
      });

      if (res.ok) {
        showToast(`Report Card for ${termName} successfully sent to Admin Queue!`);
        setTermName(""); setFileName(""); setFileBase64("");
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        showToast("Failed to upload report.");
      }
    } catch (err) {
      showToast("Network error during upload.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto pb-10 relative">
      
      {/* Animated Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: 50 }} animate={{ opacity: 1, y: 0, x: 0 }} exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-10 right-10 z-50 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-slate-700"
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${toastMessage.includes("Error") ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="font-bold text-sm">{toastMessage}</p>
            <button onClick={() => setToastMessage("")} className="text-slate-400 hover:text-white transition-colors ml-4"><X className="w-5 h-5"/></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <FileText className="w-8 h-8 text-green-500" /> Upload Reports
        </h1>
        <p className="text-slate-500 font-medium mt-1">Submit student grade cards to the administration for final approval.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* FORM SIDE */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Target Class</label>
                <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-green-500 outline-none font-bold text-slate-800 cursor-pointer">
                  {assignedClasses.length === 0 ? <option value="">No classes</option> : assignedClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Term Title</label>
                <input type="text" required value={termName} onChange={(e) => setTermName(e.target.value)} placeholder="e.g. Mid-Term 1" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-green-500 outline-none font-bold text-slate-800" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Users className="w-4 h-4"/> Select Student</label>
              {isLoadingStudents ? (
                <div className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3 text-slate-400 font-medium">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading students...
                </div>
              ) : (
                <select required value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-green-500 outline-none font-bold text-slate-800 cursor-pointer">
                  {students.length === 0 ? <option value="">No students found</option> : students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Attach Report Card (PDF)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-200 hover:border-green-400 rounded-xl p-8 text-center cursor-pointer transition-colors bg-slate-50 hover:bg-green-50/50"
              >
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".pdf" className="hidden" />
                {fileName ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle2 className="w-10 h-10 text-green-500 mb-3" />
                    <p className="font-bold text-slate-900 text-lg">{fileName}</p>
                    <p className="text-sm text-slate-500 mt-1">Click to change file</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-slate-400">
                    <UploadCloud className="w-10 h-10 mb-3" />
                    <p className="font-bold text-slate-600 text-lg">Click to Upload Document</p>
                    <p className="text-sm mt-1">Only PDF format is supported for Report Cards.</p>
                  </div>
                )}
              </div>
            </div>

            <button type="submit" disabled={isSubmitting || !selectedStudentId || !fileBase64} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:hover:bg-green-600">
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Submit to Admin Queue</>}
            </button>
          </form>
        </div>

        {/* INFO SIDEBAR */}
        <div className="bg-slate-900 rounded-[2rem] border border-slate-800 shadow-xl p-8 text-slate-300">
          <h3 className="text-xl font-black text-white mb-4">Approval Workflow</h3>
          <p className="mb-6 leading-relaxed">
            Report cards uploaded here are <strong className="text-white">not</strong> immediately sent to parents. They are placed in the Administrative Review Queue.
          </p>
          
          <ul className="space-y-4">
            <li className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white shrink-0">1</div>
              <div>
                <h4 className="font-bold text-white">Upload Document</h4>
                <p className="text-sm mt-0.5">Teacher attaches the official PDF and submits.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white shrink-0">2</div>
              <div>
                <h4 className="font-bold text-white">Admin Review</h4>
                <p className="text-sm mt-0.5">The school principal or coordinator reviews the grades and formatting.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold shrink-0">3</div>
              <div>
                <h4 className="font-bold text-green-400">Publish & Notify</h4>
                <p className="text-sm mt-0.5 text-slate-300">Once approved, parents receive an instant push notification with the secure file.</p>
              </div>
            </li>
          </ul>
        </div>

      </div>
    </div>
  );
}