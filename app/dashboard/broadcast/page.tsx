"use client";

import { useState, useEffect } from "react";
import { Megaphone, Send, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function BroadcastPage() {
  const [user, setUser] = useState<any>(null);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("All");
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<{type: 'success'|'error', msg: string} | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (userData) setUser(JSON.parse(userData));
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    
    setIsSending(true);
    setStatus(null);

    try {
      const res = await fetch('https://rivara-api.onrender.com/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schoolId: user.school_id,
          title: title.trim(),
          message: message.trim(),
          audience: audience,
          senderName: user.name,
          adminId: user.id
        })
      });

      if (res.ok) {
        setStatus({ type: 'success', msg: 'Broadcast successfully dispatched to devices!' });
        setTitle("");
        setMessage("");
      } else {
        setStatus({ type: 'error', msg: 'Failed to send broadcast. Server rejected.' });
      }
    } catch (err) {
      setStatus({ type: 'error', msg: 'Network error. Could not reach servers.' });
    } finally {
      setIsSending(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto pb-10">
      
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">The Megaphone</h1>
        <p className="text-slate-500 font-medium mt-1 text-lg">Send high-priority push notifications to the entire campus ecosystem.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Container */}
        <div className="lg:col-span-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10"
          >
            <form onSubmit={handleSend} className="space-y-8">
              
              <div>
                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Select Audience Target</label>
                <div className="flex flex-wrap gap-3">
                  {['All', 'Staff', 'Students'].map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAudience(opt)}
                      className={`px-6 py-3 rounded-2xl font-bold text-sm transition-all duration-200 ${
                        audience === opt 
                        ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {opt === 'All' ? 'Entire Campus' : `Only ${opt}`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-3">Alert Title</label>
                <input 
                  type="text" required
                  value={title} onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Tomorrow declared as a rain holiday."
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none font-bold text-slate-800 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-black text-slate-400 uppercase tracking-widest mb-3">Detailed Message</label>
                <textarea 
                  required rows={6}
                  value={message} onChange={(e) => setMessage(e.target.value)}
                  placeholder="Provide complete details here..."
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none font-medium text-slate-700 resize-none transition-all"
                />
              </div>

              {status && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`p-5 rounded-2xl border font-bold text-sm flex items-center gap-3 ${status.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                  {status.type === 'success' ? <Send className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
                  {status.msg}
                </motion.div>
              )}

              <button 
                type="submit" disabled={isSending}
                className="w-full bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-orange-500/30 transition-all flex items-center justify-center gap-3 disabled:opacity-70 active:scale-[0.98] text-lg"
              >
                {isSending ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Megaphone className="w-6 h-6" /> Dispatch Broadcast</>}
              </button>

            </form>
          </motion.div>
        </div>

        {/* Sidebar Panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-orange-50 border border-orange-100 rounded-[2rem] p-8">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center mb-5 shadow-sm">
              <Megaphone className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-black text-orange-950 text-xl mb-3 tracking-tight">Instant Delivery</h3>
            <p className="text-sm text-orange-800/80 leading-relaxed font-bold">
              This tool utilizes Firebase Cloud Messaging to bypass carrier networks. Alerts will appear instantly on the lock screens of the selected audience.
            </p>
          </div>
          
          <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl rounded-full" />
            <h3 className="font-black mb-6 text-slate-400 uppercase tracking-widest text-xs">Live Preview</h3>
            
            <div className="bg-white/10 rounded-3xl p-6 backdrop-blur-xl border border-white/10 shadow-inner">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-6 h-6 rounded-lg bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/40">
                  <Megaphone className="w-3.5 h-3.5 text-white"/>
                </div>
                <span className="text-xs font-black text-slate-300 uppercase tracking-wider">Rivara App • Now</span>
              </div>
              
              {/* 🟢 FIXED CONTAINER: No height limits, no scrollbars */}
              <div className="w-full h-auto">
                <p className="text-[15px] font-black text-white leading-tight mb-2 tracking-tight break-words">
                  {title || "Broadcast Title"}
                </p>
                {/* 🟢 THE FIX: whitespace-pre-wrap + break-words + break-all */}
                <p className="text-sm text-slate-300 leading-relaxed font-medium whitespace-pre-wrap break-words break-all">
                  {message || "Your detailed campus-wide message will be formatted and previewed here in real-time..."}
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}