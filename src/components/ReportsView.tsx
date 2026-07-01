import React from "react";
import { useAppStore } from "../store";
import { getAllPerformances } from "../utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download } from "lucide-react";

const ReportsView = () => {
  const { students, subjects, grades } = useAppStore();
  const performances = getAllPerformances(students, subjects, grades);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Student Performance Report", 14, 15);
    
    const tableData = performances.map(p => [
      p.student.rollNumber,
      p.student.name,
      p.totalMarks,
      `${p.percentage.toFixed(1)}%`,
      p.grade
    ]);

    autoTable(doc, {
      head: [['Roll No', 'Name', 'Total Marks', 'Percentage', 'Grade']],
      body: tableData,
      startY: 20,
    });

    doc.save("student_report.pdf");
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
        <button 
          onClick={exportPDF}
          className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white px-3 py-1.5 rounded-md flex items-center gap-2 transition-colors shadow-sm text-xs font-semibold"
        >
          <Download className="w-4 h-4" />
          Export PDF
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex-1 overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
          <h3 className="font-bold text-slate-700 dark:text-slate-300">Performance Ranks</h3>
        </div>
        <div className="overflow-auto flex-1">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-white dark:bg-slate-800 sticky top-0 z-10">
              <tr>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Rank</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Roll No</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider">Name</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider text-right">Total Marks</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider text-right">Percentage</th>
                <th className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 font-bold text-slate-400 text-[10px] uppercase tracking-wider text-right">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {performances.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">No data available.</td>
                </tr>
              ) : (
                [...performances]
                  .sort((a, b) => b.percentage - a.percentage)
                  .map((p, idx) => (
                  <tr key={p.student.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap text-sm font-bold text-slate-900 dark:text-white">#{idx + 1}</td>
                    <td className="px-5 py-3 whitespace-nowrap font-mono text-xs text-blue-600 dark:text-blue-400">{p.student.rollNumber}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{p.student.name}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-sm text-slate-900 dark:text-white text-right font-semibold">{p.totalMarks}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-sm text-slate-900 dark:text-white text-right font-semibold">{p.percentage.toFixed(1)}%</td>
                    <td className="px-5 py-3 whitespace-nowrap text-right">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        p.percentage >= 90 ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' :
                        p.percentage >= 70 ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' :
                        p.percentage >= 50 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300' :
                        'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                      }`}>
                        {p.grade}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsView;
