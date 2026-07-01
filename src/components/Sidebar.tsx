import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, BookOpen, FileText, Sparkles, Moon, Sun, Building2, Library } from "lucide-react";
import { useAppStore } from "../store";

const Sidebar = () => {
  const { isDarkMode, toggleDarkMode } = useAppStore();

  const links = [
    { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/classes", icon: Building2, label: "Classes" },
    { to: "/students", icon: Users, label: "Students" },
    { to: "/subjects", icon: Library, label: "Subjects" },
    { to: "/grades", icon: BookOpen, label: "Grades" },
    { to: "/reports", icon: FileText, label: "Reports" },
    { to: "/ai", icon: Sparkles, label: "AI Features" },
  ];

  return (
    <aside className="w-64 bg-[#0F172A] text-slate-300 flex flex-col border-r border-slate-200 dark:border-slate-800">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">G</div>
        <span className="font-semibold text-lg tracking-tight text-white">
          GradeTracker <span className="text-blue-400 text-xs align-top font-mono">v2.4</span>
        </span>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3 px-2">System Menu</div>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm ${
                  isActive
                    ? "bg-blue-600/10 text-blue-400 border border-blue-600/20 shadow-sm font-medium"
                    : "hover:bg-slate-800 hover:text-white border border-transparent"
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500 mb-4">
        System Status: <span className="text-green-500">Online</span><br/>
        DB Connection: <span className="text-blue-400">MySQL / Pool Active</span>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={toggleDarkMode}
          className="flex items-center gap-3 w-full px-3 py-2.5 hover:bg-slate-800 hover:text-white rounded-lg transition-colors text-sm border border-transparent"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {isDarkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
