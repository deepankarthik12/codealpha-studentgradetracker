import React, { useMemo } from "react";
import { useAppStore } from "../store";
import { getAllPerformances } from "../utils";
import { Users, GraduationCap, TrendingUp, TrendingDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const Dashboard = () => {
  const { students, subjects, classes, grades } = useAppStore();

  const stats = useMemo(() => {
    const performances = getAllPerformances(students, subjects, grades);
    const totalStudents = students.length;
    const totalClasses = classes.length;
    const totalSubjects = subjects.length;
    
    if (totalStudents === 0) return { total: 0, totalClasses, totalSubjects, avg: 0, high: 0, low: 0, chartData: [] };

    let sum = 0;
    let high = 0;
    let low = 100;

    performances.forEach((p) => {
      sum += p.percentage;
      if (p.percentage > high) high = p.percentage;
      if (p.percentage < low) low = p.percentage;
    });

    const avg = sum / totalStudents;
    
    // Top 5 for chart
    const chartData = performances
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 5)
      .map(p => ({
        name: p.student.name.split(' ')[0],
        score: Math.round(p.percentage)
      }));

    return { total: totalStudents, totalClasses, totalSubjects, avg, high, low, chartData };
  }, [students, subjects, classes, grades]);

  return (
    <div className="p-8 h-full overflow-y-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Total Students</div>
          <div className="text-3xl font-bold text-slate-800 dark:text-white">{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Total Classes</div>
          <div className="text-3xl font-bold text-slate-800 dark:text-white">{stats.totalClasses}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Total Subjects</div>
          <div className="text-3xl font-bold text-slate-800 dark:text-white">{stats.totalSubjects}</div>
        </div>
        <div className="bg-blue-600 p-5 rounded-xl border border-transparent shadow-sm flex flex-col items-center justify-center text-center">
          <div className="text-[10px] text-blue-200 font-bold uppercase tracking-wider mb-2">Overall Average</div>
          <div className="text-3xl font-bold text-white">{stats.avg.toFixed(1)}%</div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
          <h3 className="font-bold text-slate-700 dark:text-slate-300">Top Performers</h3>
        </div>
        <div className="p-5 h-[300px]">
          {stats.chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              Not enough data to display chart.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
