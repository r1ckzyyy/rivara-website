"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, ShieldCheck, BookOpen, GraduationCap, Users, Loader2, CheckCircle2, AlertCircle, CreditCard, Bus, Plus, Trash2 } from "lucide-react";

export default function AddUserPage() {
  const [adminUser, setAdminUser] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  const [role, setRole] = useState("Student");
  
  // Basic Form State
  const [formData, setFormData] = useState({
    name: "", email: "", className: "", assignedClasses: "",
    fatherPhone: "", motherPhone: "", parentEmail: "", busRoute: "", nfcTagId: "",
  });

  // 🟢 NEW: Dynamic Teacher Assignment State
  const [teacherAssignments, setTeacherAssignments] = useState([{ subject: "", className: "" }]);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) setAdminUser(JSON.parse(userData));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleTeacherAssignmentChange = (index: number, field: string, value: string) => {
    const newAssignments = [...teacherAssignments];
    newAssignments[index] = { ...newAssignments[index], [field]: value };
    setTeacherAssignments(newAssignments);
  };

  const addTeacherAssignment = () => {
    setTeacherAssignments([...teacherAssignments, { subject: "", className: "" }]);
  };

  const removeTeacherAssignment = (index: number) => {
    if (teacherAssignments.length > 1) {
      setTeacherAssignments(teacherAssignments.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    // 🟢 The Genius Formatting Logic
    let finalClasses = "";
    let finalSubjects = "General";

    if (role === 'Teacher') {
      // Extracts: "10-Exp, 11-Inq"
      finalClasses = teacherAssignments.map(t => t.className.trim()).filter(Boolean).join(',');
      // Extracts: "Math (10-Exp), Social (11-Inq)"
      finalSubjects = teacherAssignments.map(t => `${t.subject.trim()} (${t.className.trim()})`).filter(s => !s.startsWith(' ()')).join(', ');
    } else if (role === 'Coordinator') {
      finalClasses = formData.assignedClasses; // Managed grades
    } else if (role === 'Student') {
      finalClasses = formData.className; // Single class
    }

    try {
      const payload = {
        adminId: adminUser.id,
        schoolId: adminUser.school_id,
        roleName: role,
        name: formData.name,
        email: formData.email,
        className: role === 'Student' ? finalClasses : "",
        subjects: finalSubjects,
        assignedClasses: (role === 'Teacher' || role === 'Coordinator') ? finalClasses : "",
        fatherPhone: role === 'Student' ? formData.fatherPhone : "",
        motherPhone: role === 'Student' ? formData.motherPhone : "",
        parentEmail: role === 'Student' ? formData.parentEmail : "",
        busRoute: role === 'Student' ? formData.busRoute : "",
        nfcTagId: (role === 'Student' && formData.nfcTagId) ? formData.nfcTagId : null,
      };

      const res = await fetch("https://rivara-api.onrender.com/admin/create-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStatus({ type: 'success', msg: `${formData.name} was successfully enrolled as a ${role}.` });
        // Reset form
        setFormData({
          name: "", email: "", className: "", assignedClasses: "",
          fatherPhone: "", motherPhone: "", parentEmail: "", busRoute: "", nfcTagId: ""
        });
        setTeacherAssignments([{ subject: "", className: "" }]);
      } else {
        setStatus({ type: 'error', msg: data.error || "Failed to create user." });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: "Network error. Check server logs." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!adminUser) return null;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Onboard New User</h1>
        <p className="text-slate-500 font-medium mt-1">Provision a new account into your school's ecosystem.</p>
      </div>

      <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit} className="space-y-8">
        
        {/* STEP 1: ROLE SELECTION */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">1. Select Account Type</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { id: "Student", icon: GraduationCap, desc: "Learner" },
              { id: "Teacher", icon: BookOpen, desc: "Educator" },
              { id: "Admin", icon: ShieldCheck, desc: "Management" },
              { id: "Coordinator", icon: Users, desc: "Operations" }
            ].map((r) => (
              <div key={r.id} onClick={() => setRole(r.id)} className={`cursor-pointer border-2 rounded-2xl p-5 transition-all duration-200 ${role === r.id ? "border-orange-500 bg-orange-50/50 shadow-md shadow-orange-500/10" : "border-slate-100 bg-white hover:border-slate-300"}`}>
                <r.icon className={`w-6 h-6 mb-3 ${role === r.id ? "text-orange-500" : "text-slate-400"}`} />
                <h3 className={`font-bold ${role === r.id ? "text-slate-900" : "text-slate-700"}`}>{r.id}</h3>
                <p className="text-xs font-medium text-slate-500">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* STEP 2: CORE IDENTITY */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">2. Core Identity</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Full Legal Name</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="e.g. John Doe" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Institutional Email</label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="e.g. john@school.edu" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
            </div>
          </div>
        </div>

        {/* STEP 3: ACADEMIC PLACEMENT / ASSIGNMENTS */}
        {(role === 'Student' || role === 'Teacher' || role === 'Coordinator') && (
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">3. System Privileges & Placement</h2>
            
            {/* Student View */}
            {role === 'Student' && (
              <div className="max-w-md">
                <label className="block text-sm font-bold text-slate-700 mb-2">Assigned Class</label>
                <input type="text" name="className" required value={formData.className} onChange={handleChange} placeholder="e.g. 10-A" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
              </div>
            )}

            {/* Coordinator View */}
            {role === 'Coordinator' && (
              <div className="max-w-md">
                <label className="block text-sm font-bold text-slate-700 mb-2">Managed Grades / Classes (Comma separated)</label>
                <input type="text" name="assignedClasses" required value={formData.assignedClasses} onChange={handleChange} placeholder="e.g. 9-A, 10-A, 11-Inq" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
                <p className="text-xs text-slate-500 font-medium mt-2">This coordinator will receive leave requests and analytics specifically for these classes.</p>
              </div>
            )}

            {/* Teacher View (The Dynamic Builder) */}
            {role === 'Teacher' && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-4">Subject & Class Assignments</label>
                <div className="space-y-3">
                  <AnimatePresence>
                    {teacherAssignments.map((assignment, index) => (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                        key={index} 
                        className="flex items-center gap-3"
                      >
                        <div className="flex-1 grid grid-cols-2 gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200">
                          <input 
                            type="text" required placeholder="Subject (e.g. Math)" value={assignment.subject} onChange={(e) => handleTeacherAssignmentChange(index, "subject", e.target.value)}
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none font-medium text-sm"
                          />
                          <div className="flex items-center gap-2">
                            <span className="text-slate-400 font-bold text-sm">To</span>
                            <input 
                              type="text" required placeholder="Class (e.g. 10-Exp)" value={assignment.className} onChange={(e) => handleTeacherAssignmentChange(index, "className", e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none font-medium text-sm"
                            />
                          </div>
                        </div>
                        <button 
                          type="button" onClick={() => removeTeacherAssignment(index)} disabled={teacherAssignments.length === 1}
                          className="p-3 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <button type="button" onClick={addTeacherAssignment} className="mt-4 flex items-center gap-2 text-sm font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 px-4 py-2.5 rounded-xl transition-colors">
                  <Plus className="w-4 h-4" /> Add Another Subject
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: CONTACT & HARDWARE (Strictly Students Only) */}
        {role === 'Student' && (
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">4. Contact & Hardware</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Parent Email</label>
                <input type="email" name="parentEmail" value={formData.parentEmail} onChange={handleChange} placeholder="Optional" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Father's Phone</label>
                <input type="tel" name="fatherPhone" value={formData.fatherPhone} onChange={handleChange} placeholder="Optional" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Mother's Phone</label>
                <input type="tel" name="motherPhone" value={formData.motherPhone} onChange={handleChange} placeholder="Optional" className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><Bus className="w-4 h-4 text-slate-400"/> Transport Route</label>
                <input type="text" name="busRoute" value={formData.busRoute} onChange={handleChange} placeholder="e.g. Route-1" className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium" />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><CreditCard className="w-4 h-4 text-slate-400"/> NFC Hardware ID</label>
                <input type="text" name="nfcTagId" value={formData.nfcTagId} onChange={handleChange} placeholder="Scan or type hex code" className="w-full px-4 py-3.5 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all font-medium font-mono uppercase" />
              </div>
            </div>
          </div>
        )}

        {status && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={`p-4 rounded-xl border font-bold text-sm flex items-center gap-3 ${status.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {status.type === 'success' ? <CheckCircle2 className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
            {status.msg}
          </motion.div>
        )}

        <div className="flex justify-end gap-4">
          <button type="button" onClick={() => window.history.back()} className="px-8 py-4 font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="px-10 py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-xl shadow-lg shadow-orange-500/30 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-70">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><UserPlus className="w-5 h-5" /> Provision Account</>}
          </button>
        </div>

      </motion.form>
    </div>
  );
}