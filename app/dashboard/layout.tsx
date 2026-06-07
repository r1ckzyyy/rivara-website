"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { getActiveUser } from "@/lib/auth/api";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, Users, Megaphone, 
  Clock, FileText, CheckSquare, LogOut, 
  ShieldCheck, PieChart, BookOpen, UserPlus, Building,
  CalendarDays, UserCheck
} from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("active_user");
    if (!userData) {
      router.push("/admin/login");
    } else {
      setUser(JSON.parse(userData));
      setMounted(true);
    }
  }, [router]);

  if (!mounted || !user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const role = user.role_name?.toLowerCase() || "";

  const getNavItems = () => {
    const items = [{ name: "Overview", icon: LayoutDashboard, path: "/dashboard" }];

    if (role === "admin" || role === "owner") {
      items.push(
        { name: "School Roster", icon: Users, path: "/dashboard/roster" },
        { name: "Add User", icon: UserPlus, path: "/dashboard/add-user" },
        { name: "Broadcast", icon: Megaphone, path: "/dashboard/broadcast" },
        { name: "Leave Approvals", icon: CheckSquare, path: "/dashboard/leaves" },
        { name: "Timetables", icon: Clock, path: "/dashboard/timetables" },
        { name: "Academic Calendar", icon: CalendarDays, path: "/dashboard/calendar" }, // 🟢 ADDED CALENDAR
        { name: "Staff Attendance", icon: UserCheck, path: "/dashboard/staff-attendance" }, // 🟢 ADDED STAFF ATTENDANCE
        { name: "Analytics", icon: PieChart, path: "/dashboard/analytics" },
        { name: "Audit Logs", icon: ShieldCheck, path: "/dashboard/audit" }
      );
    } else if (role === "coordinator") {
      items.push(
        { name: "My Roster", icon: Users, path: "/dashboard/roster" },
        { name: "Broadcast", icon: Megaphone, path: "/dashboard/broadcast" },
        { name: "Review Reports", icon: FileText, path: "/dashboard/review" },
        { name: "Leave Approvals", icon: CheckSquare, path: "/dashboard/leaves" },
        { name: "Analytics", icon: PieChart, path: "/dashboard/analytics" }
      );
    } else if (role === "teacher") {
      items.push(
        { name: "Attendance", icon: CheckSquare, path: "/dashboard/attendance" },
        { name: "My Schedule", icon: Clock, path: "/dashboard/schedule" },
        { name: "Homework", icon: BookOpen, path: "/dashboard/homework" },
        { name: "Upload Reports", icon: FileText, path: "/dashboard/reports" },
        { name: "Class Directory", icon: Users, path: "/dashboard/directory" }
      );
    }
    return items;
  };

  const navItems = getNavItems();

  const handleLogout = () => {
    const session = getActiveUser();
    const role = session?.role_name?.toLowerCase() ?? "";
    localStorage.removeItem("active_user");
    router.push(role === "parent" ? "/parent/login" : "/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-900">
      
      {/* SIDEBAR */}
      <aside className="w-[260px] bg-[#020617] text-slate-300 flex flex-col fixed h-full z-20 border-r border-slate-800">
        <div className="h-20 flex items-center px-8 border-b border-white/5">
          <span className="text-2xl font-black tracking-tight text-white">Rivara<span className="text-orange-500">.</span></span>
        </div>

        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold shadow-lg shadow-orange-500/20">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{user.name}</p>
              <p className="text-[11px] text-orange-400 font-bold uppercase tracking-widest mt-0.5">{user.role_name}</p>
            </div>
          </div>
        </div>

        {/* 🟢 FIXED: Hidden Scrollbar */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <p className="px-5 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Workspace</p>
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link key={item.name} href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                  isActive 
                  ? "bg-gradient-to-r from-orange-500/10 to-transparent text-orange-400 border-l-2 border-orange-500 font-bold" 
                  : "text-slate-400 hover:bg-white/5 hover:text-white border-l-2 border-transparent"
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-orange-500" : "text-slate-500"}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-colors text-slate-400 font-medium text-sm">
            <LogOut className="w-5 h-5" /> Terminate Session
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 ml-[260px] flex flex-col min-h-screen relative">
        <header className="h-20 bg-white/60 backdrop-blur-xl border-b border-slate-200/60 sticky top-0 z-10 flex items-center justify-between px-10 shadow-[0_4px_20px_-15px_rgba(0,0,0,0.05)]">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-800 capitalize">
            {pathname === "/dashboard" ? "Command Center" : pathname.split("/").pop()?.replace("-", " ")}
          </h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full text-xs font-bold text-slate-600 border border-slate-200 shadow-sm">
              <Building className="w-4 h-4 text-slate-400" />
              {user.school_name || "Edify World School"}
            </div>
          </div>
        </header>

        <div className="p-10">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            {children}
          </motion.div>
        </div>
      </main>
      
    </div>
  );
}