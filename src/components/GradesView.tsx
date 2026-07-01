import React, { useState } from "react";
import { useAppStore } from "../store";

const GradesView = () => {
  const { students, subjects, grades, addGrade } = useAppStore();
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || "");
  
  const handleGradeChange = (subjectId: string, value: string) => {
    if (!selectedStudentId) return;
    const marks = Number(value);
    if (isNaN(marks)) return;
    
    addGrade({
      studentId: selectedStudentId,
      subjectId,
      marksObtained: marks
    });
  };

  const getMarks = (subjectId: string) => {
    const g = grades.find(g => g.studentId === selectedStudentId && g.subjectId === subjectId);
    return g ? g.marksObtained : "";
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Grades Entry</h1>
      
      <div className="flex gap-6 h-full">
        <div className="w-1/3 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 overflow-auto">
          <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4 text-sm">Select Student</h3>
          <div className="space-y-1">
            {students.length === 0 ? (
              <p className="text-slate-500 text-sm">No students available.</p>
            ) : (
              students.map(s => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStudentId(s.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex justify-between items-center text-sm ${
                    selectedStudentId === s.id 
                    ? "bg-blue-600/10 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300 font-medium border border-blue-600/20" 
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-transparent"
                  }`}
                >
                  <span>{s.name}</span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 uppercase">{s.rollNumber}</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-8">
          {selectedStudentId ? (
            <div>
              <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-6 text-lg">Enter Marks</h3>
              <div className="space-y-6 max-w-md">
                {subjects.map(subj => (
                  <div key={subj.id} className="flex items-center justify-between">
                    <label className="text-slate-700 dark:text-slate-300 font-medium text-sm">{subj.name}</label>
                    <div className="flex items-center gap-3">
                      <input 
                        type="number"
                        min="0"
                        max={subj.maxMarks}
                        value={getMarks(subj.id)}
                        onChange={(e) => handleGradeChange(subj.id, e.target.value)}
                        className="w-20 px-3 py-2 bg-slate-100 dark:bg-slate-900 border-none rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none text-right text-slate-900 dark:text-white font-mono text-sm"
                      />
                      <span className="text-slate-400 dark:text-slate-500 text-xs font-bold uppercase">/ {subj.maxMarks}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-sm">
              Select a student to enter grades.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GradesView;
