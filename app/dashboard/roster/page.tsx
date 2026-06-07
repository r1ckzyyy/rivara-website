"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  Search, MoreVertical, Mail, Phone, GraduationCap, 
  ShieldCheck, BookOpen, Edit2, Trash2, X, Loader2, Save, Cpu
} from "lucide-react";

export default function RosterPage() {
  const [user, setUser] = useState<any>(null);
  const [roster, setRoster] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  // EDIT MODAL STATE
  const [editingUser, setEditingUser] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "", className: "", assignedClasses: "", subjects: "",
    fatherPhone: "", motherPhone: "", parentEmail: "", busRoute: "",
    nfc_id: ""
  });

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchRoster(parsedUser.id, parsedUser.school_id);
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (tableRef.current && !tableRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (editingUser) {
      setFormData({
        name: editingUser.name || "",
        className: editingUser.class_name || "",
        assignedClasses: editingUser.assigned_classes || "",
        subjects: editingUser.assigned_subjects || "",
        fatherPhone: editingUser.father_phone || "",
        motherPhone: editingUser.mother_phone || "",
        parentEmail: editingUser.parent_email || "",
        busRoute: editingUser.bus_route || "",
        nfc_id: editingUser.nfc_id || ""
      });
    }
  }, [editingUser]);

  const fetchRoster = async (userId: number, schoolId: number) => {
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/school-roster?userId=${userId}&schoolId=${schoolId}`, {
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        setRoster(data);
      }
    } catch (error) {
      console.error("Failed to fetch roster");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/update-user/${editingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        await fetchRoster(user.id, user.school_id);
        setEditingUser(null);
      } else {
        alert("Failed to update user profile.");
      }
    } catch (err) {
      alert("Network error while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteUser = async (targetId: number, targetName: string) => {
    if (!window.confirm(`Terminate ${targetName}? This cannot be undone.`)) return;
    try {
      const res = await fetch(`https://rivara-api.onrender.com/admin/delete-user/${targetId}?adminId=${user.id}`, { method: 'DELETE' });
      if (res.ok) setRoster(prev => prev.filter(u => u.id !== targetId));
    } catch (e) { alert("Deletion failed."); }
  };

  const filteredRoster = roster.filter(u => {
    const matchesFilter = filter === "All" || u.role_name === filter;
    const matchesSearch = (u.name || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (u.email || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getRoleBadge = (role: string) => {
    switch(role) {
      case 'Admin': return <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-[11px] font-extrabold uppercase flex items-center gap-1.5 w-fit"><ShieldCheck className="w-3 h-3"/> Admin</span>;
      case 'Teacher': return <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-[11px] font-extrabold uppercase flex items-center gap-1.5 w-fit"><BookOpen className="w-3 h-3"/> Teacher</span>;
      case 'Student': return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[11px] font-extrabold uppercase flex items-center gap-1.5 w-fit"><GraduationCap className="w-3 h-3"/> Student</span>;
      default: return <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[11px] font-extrabold uppercase w-fit">{role}</span>;
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto" ref={tableRef}>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">School Roster</h1>
          <p className="text-slate-500 font-medium mt-1">Manage {roster.length} active members across your campus.</p>
        </div>
        <Link href="/dashboard/add-user">
          <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all active:scale-95">
            + Add New User
          </button>
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          {['All', 'Student', 'Teacher', 'Admin', 'Coordinator'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${filter === f ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'}`}>
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search roster..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white outline-none transition-all text-sm font-medium" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-6 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">User Profile</th>
                <th className="px-6 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">Security Role</th>
                <th className="px-6 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">Designation</th>
                <th className="px-6 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest">Contact Details</th>
                <th className="px-6 py-5 text-xs font-extrabold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan={5} className="p-12 text-center"><Loader2 className="w-8 h-8 text-orange-500 animate-spin mx-auto" /></td></tr>
              ) : filteredRoster.length === 0 ? (
                <tr><td colSpan={5} className="p-12 text-center text-slate-500 font-medium">No users found.</td></tr>
              ) : (
                filteredRoster.map((u, i) => (
                  <motion.tr initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-700 font-black text-lg border border-slate-200">
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-[15px]">{u.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getRoleBadge(u.role_name)}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-700">{u.class_name ? `Class ${u.class_name}` : u.assigned_classes || '—'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-600"><Phone className="w-3.5 h-3.5 text-slate-400" /> {u.father_phone || u.mother_phone || 'N/A'}</div>
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-500"><Mail className="w-3.5 h-3.5 text-slate-400" /> {u.parent_email || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => setActiveDropdown(activeDropdown === u.id ? null : u.id)} className="p-2 text-slate-400 hover:text-slate-900 focus:outline-none">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                      <AnimatePresence>
                        {activeDropdown === u.id && (
                          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="absolute right-16 z-50 w-48 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
                            <div className="p-1.5">
                              <button onClick={() => { setEditingUser(u); setActiveDropdown(null); }} className="w-full text-left px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2"><Edit2 className="w-4 h-4" /> Edit Profile</button>
                              <button onClick={() => handleDeleteUser(u.id, u.name)} className="w-full text-left px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-2"><Trash2 className="w-4 h-4" /> Terminate</button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {editingUser && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditingUser(null)} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]" />
            <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed top-[5%] left-1/2 -translate-x-1/2 w-[95%] max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl z-[101] border border-slate-200 custom-scrollbar">
              <div className="sticky top-0 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-8 py-5 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100"><Edit2 className="w-5 h-5 text-blue-600" /></div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900">Edit Profile</h2>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{editingUser.email}</p>
                  </div>
                </div>
                <button onClick={() => setEditingUser(null)} className="p-2 bg-slate-100 text-slate-500 hover:text-slate-900 rounded-full"><X className="w-5 h-5" /></button>
              </div>

              <form onSubmit={handleSaveUser} className="p-8 space-y-8">
                <section>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Core Identity</h3>
                  <div className="grid grid-cols-1 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Full Legal Name</label>
                      <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none font-medium transition-all" />
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Campus Assignment</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {editingUser.role_name === 'Student' ? (
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Grade / Section</label>
                        <input type="text" value={formData.className} onChange={e => setFormData({...formData, className: e.target.value})} placeholder="10-A" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none" />
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">Class Assignment</label>
                          <input type="text" value={formData.assignedClasses} onChange={e => setFormData({...formData, assignedClasses: e.target.value})} placeholder="e.g. 10-A, 11-B" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none" />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">Department / Subjects</label>
                          <input type="text" value={formData.subjects} onChange={e => setFormData({...formData, subjects: e.target.value})} placeholder="Mathematics" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none" />
                        </div>
                      </>
                    )}
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Transport Route</label>
                      <input type="text" value={formData.busRoute} onChange={e => setFormData({...formData, busRoute: e.target.value})} placeholder="Bus-1 or None" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none" />
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">
                    {editingUser.role_name === 'Student' ? 'Household Contact' : 'Direct Contact Details'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        {editingUser.role_name === 'Student' ? 'Parent Email' : 'Professional Email'}
                      </label>
                      <input type="email" value={formData.parentEmail} onChange={e => setFormData({...formData, parentEmail: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        {editingUser.role_name === 'Student' ? "Father's Phone" : 'Personal Phone'}
                      </label>
                      <input type="tel" value={formData.fatherPhone} onChange={e => setFormData({...formData, fatherPhone: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none" />
                    </div>
                  </div>
                </section>

                {/* 🟢 HARDWARE IDENTITY SECTION */}
                <section className="bg-orange-50/50 p-6 rounded-3xl border border-orange-100">
                  <div className="flex items-center gap-2 mb-4">
                    <Cpu className="w-5 h-5 text-orange-600" />
                    <h3 className="text-sm font-bold text-orange-900 uppercase tracking-widest">Hardware Identity</h3>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-orange-700 uppercase mb-2">Manual NFC / RFID UID Entry</label>
                    <input 
                      type="text" 
                      value={formData.nfc_id} 
                      onChange={e => setFormData({...formData, nfc_id: e.target.value})} 
                      placeholder="e.g. 04:A1:B2:C3..." 
                      className="w-full px-4 py-3 rounded-xl border border-orange-200 bg-white focus:ring-4 focus:ring-orange-500/10 outline-none font-mono text-sm" 
                    />
                    <p className="text-[10px] text-orange-600 mt-2 font-bold">Note: Use a USB NFC Reader or enter the UID manually from your mobile scan.</p>
                  </div>
                </section>

                <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-4">
                  <button type="button" onClick={() => setEditingUser(null)} className="px-6 py-3 font-bold text-slate-500 hover:bg-slate-100 rounded-xl">Discard</button>
                  <button type="submit" disabled={isSaving} className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl flex items-center gap-2 disabled:opacity-70">
                    {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-4 h-4" /> Save Profile</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}