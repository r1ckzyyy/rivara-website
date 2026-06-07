"use client";

import { useState, useEffect, useRef } from "react";
import { BookOpen, Loader2, UploadCloud, Calendar, FileText, Send, CheckCircle2 } from "lucide-react";

export default function HomeworkPage() {
  const [user, setUser] = useState<any>(null);
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  const [assignedSubjects, setAssignedSubjects] = useState<string[]>([]);
  
  // Form State
  const [selectedClass, setSelectedClass] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  
  // File Upload State
  const [fileBase64, setFileBase64] = useState("");
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      if (parsedUser.assigned_subjects) {
        const subjects = parsedUser.assigned_subjects.split(',').map((s: string) => s.trim()).filter(Boolean);
        setAssignedSubjects(subjects);
        if (subjects.length > 0) setSubject(subjects[0]);
      }
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File is too large. Please upload a file under 5MB.");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClass || !subject || !dueDate || !description) return;
    setIsSubmitting(true);

    try {
      const res = await fetch(`https://rivara-api.onrender.com/teacher/homework`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolId: user.school_id,
          teacherId: user.id,
          className: selectedClass,
          subject,
          date: dueDate,
          description,
          fileName: fileName || null,
          fileData: fileBase64 || null
        })
      });

      if (res.ok) {
        alert("Homework assigned successfully! Push notifications sent to students.");
        setDescription(""); setFileName(""); setFileBase64(""); setDueDate("");
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        alert("Failed to assign homework.");
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-blue-500" /> Assign Homework
        </h1>
        <p className="text-slate-500 font-medium mt-1">Distribute assignments, worksheets, and study notes instantly.</p>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Target Class</label>
              <select required value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-800 cursor-pointer">
                {assignedClasses.length === 0 ? <option value="">No classes assigned</option> : assignedClasses.map(c => <option key={c} value={c}>Class {c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Subject</label>
              <select required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-800 cursor-pointer">
                {assignedSubjects.length === 0 ? <option value="">No subjects assigned</option> : assignedSubjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Calendar className="w-4 h-4" /> Due Date</label>
            <input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-800" />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Assignment Details</label>
            <textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Complete exercises 1-10 on page 42. Remember to show your working out." rows={4} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 outline-none font-bold text-slate-800 resize-none" />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><FileText className="w-4 h-4"/> Attachment (Optional)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-50 hover:bg-blue-50/50"
            >
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".pdf,image/*" className="hidden" />
              {fileName ? (
                <div className="flex flex-col items-center">
                  <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
                  <p className="font-bold text-slate-900">{fileName}</p>
                  <p className="text-xs text-slate-500 mt-1">Click to change file</p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <UploadCloud className="w-8 h-8 mb-2" />
                  <p className="font-bold text-slate-600">Upload Worksheet or Document</p>
                  <p className="text-xs mt-1">Supports PDF, JPG, PNG (Max 5MB)</p>
                </div>
              )}
            </div>
          </div>

          <button type="submit" disabled={isSubmitting || !selectedClass || !subject} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:hover:bg-blue-600">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-5 h-5" /> Assign to Class {selectedClass}</>}
          </button>
        </form>
      </div>
    </div>
  );
}