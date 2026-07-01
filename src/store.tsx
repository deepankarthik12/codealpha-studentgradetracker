import React, { createContext, useContext, useState, useEffect } from "react";
import { Class, Student, Subject, Grade } from "./types";

interface AppState {
  classes: Class[];
  students: Student[];
  subjects: Subject[];
  grades: Grade[];
  isDarkMode: boolean;
  addClass: (c: Omit<Class, "id">) => void;
  updateClass: (c: Class) => void;
  deleteClass: (id: string) => void;
  addStudent: (s: Omit<Student, "id">) => void;
  updateStudent: (s: Student) => void;
  deleteStudent: (id: string) => void;
  addSubject: (s: Omit<Subject, "id">) => void;
  updateSubject: (s: Subject) => void;
  deleteSubject: (id: string) => void;
  addGrade: (g: Omit<Grade, "id">) => void;
  toggleDarkMode: () => void;
}

const AppContext = createContext<AppState | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("sgt_theme");
    return saved ? saved === "dark" : false;
  });

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clsRes, stuRes, subRes, grdRes] = await Promise.all([
          fetch("/api/classes").then(r => r.json()),
          fetch("/api/students").then(r => r.json()),
          fetch("/api/subjects").then(r => r.json()),
          fetch("/api/grades").then(r => r.json())
        ]);
        
        setClasses(clsRes.map((c: any) => ({
          id: c.class_id.toString(),
          name: c.class_name,
          section: c.section
        })));

        setStudents(stuRes.map((s: any) => ({
          id: s.student_id.toString(),
          name: s.first_name + (s.last_name ? " " + s.last_name : ""),
          rollNumber: s.admission_no || "",
          email: s.email || "",
          phone: s.phone || "",
          enrollmentDate: s.dob || s.created_at.split(' ')[0],
          classId: s.class_id ? s.class_id.toString() : undefined
        })));

        setSubjects(subRes.map((s: any) => ({
          id: s.subject_id.toString(),
          name: s.subject_name,
          maxMarks: s.max_marks || 100
        })));

        setGrades(grdRes.map((g: any) => ({
          id: g.grade_id.toString(),
          studentId: g.student_id.toString(),
          subjectId: g.subject_id.toString(),
          score: g.marks || 0,
          date: g.created_at.split(' ')[0]
        })));
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem("sgt_theme", isDarkMode ? "dark" : "light");
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const addClass = async (c: Omit<Class, "id">) => {
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ class_name: c.name, section: c.section })
      });
      const data = await res.json();
      setClasses([...classes, { ...c, id: data.class_id.toString() }]);
    } catch (err) { console.error(err); }
  };

  const updateClass = async (updated: Class) => {
    try {
      await fetch("/api/classes/" + updated.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ class_name: updated.name, section: updated.section })
      });
      setClasses(classes.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err) { console.error(err); }
  };

  const deleteClass = async (id: string) => {
    try {
      await fetch("/api/classes/" + id, { method: "DELETE" });
      setClasses(classes.filter((c) => c.id !== id));
      setStudents(students.map((s) => s.classId === id ? { ...s, classId: undefined } : s));
    } catch (err) { console.error(err); }
  };

  const addStudent = async (s: Omit<Student, "id">) => {
    try {
      const [first_name, ...last] = s.name.split(" ");
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          admission_no: s.rollNumber, 
          first_name, 
          last_name: last.join(" "), 
          email: s.email, 
          phone: s.phone,
          dob: s.enrollmentDate,
          class_id: s.classId ? parseInt(s.classId) : null 
        })
      });
      const data = await res.json();
      setStudents([...students, { ...s, id: data.student_id.toString() }]);
    } catch (err) { console.error(err); }
  };

  const updateStudent = async (updated: Student) => {
    try {
      const [first_name, ...last] = updated.name.split(" ");
      await fetch("/api/students/" + updated.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          admission_no: updated.rollNumber, 
          first_name, 
          last_name: last.join(" "), 
          email: updated.email, 
          phone: updated.phone,
          dob: updated.enrollmentDate,
          class_id: updated.classId ? parseInt(updated.classId) : null 
        })
      });
      setStudents(students.map((s) => (s.id === updated.id ? updated : s)));
    } catch (err) { console.error(err); }
  };

  const deleteStudent = async (id: string) => {
    try {
      await fetch("/api/students/" + id, { method: "DELETE" });
      setStudents(students.filter((s) => s.id !== id));
      setGrades(grades.filter((g) => g.studentId !== id));
    } catch (err) { console.error(err); }
  };

  const addSubject = async (s: Omit<Subject, "id">) => {
    try {
      const res = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject_name: s.name, max_marks: s.maxMarks })
      });
      const data = await res.json();
      setSubjects([...subjects, { ...s, id: data.subject_id.toString() }]);
    } catch (err) { console.error(err); }
  };

  const updateSubject = async (updated: Subject) => {
    try {
      await fetch("/api/subjects/" + updated.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject_name: updated.name, max_marks: updated.maxMarks })
      });
      setSubjects(subjects.map((s) => (s.id === updated.id ? updated : s)));
    } catch (err) { console.error(err); }
  };

  const deleteSubject = async (id: string) => {
    try {
      await fetch("/api/subjects/" + id, { method: "DELETE" });
      setSubjects(subjects.filter((s) => s.id !== id));
      setGrades(grades.filter((g) => g.subjectId !== id));
    } catch (err) { console.error(err); }
  };

  const addGrade = async (g: Omit<Grade, "id">) => {
    try {
      const existingIdx = grades.findIndex((eg) => eg.studentId === g.studentId && eg.subjectId === g.subjectId);
      if (existingIdx >= 0) {
        const existingId = grades[existingIdx].id;
        await fetch("/api/grades/" + existingId, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ marks: g.score })
        });
        const newGrades = [...grades];
        newGrades[existingIdx] = { ...g, id: existingId };
        setGrades(newGrades);
      } else {
        const res = await fetch("/api/grades", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ student_id: parseInt(g.studentId), subject_id: parseInt(g.subjectId), marks: g.score })
        });
        const data = await res.json();
        setGrades([...grades, { ...g, id: data.grade_id.toString() }]);
      }
    } catch (err) { console.error(err); }
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  return (
    <AppContext.Provider
      value={{
        classes,
        students,
        subjects,
        grades,
        isDarkMode,
        addClass,
        updateClass,
        deleteClass,
        addStudent,
        updateStudent,
        deleteStudent,
        addSubject,
        updateSubject,
        deleteSubject,
        addGrade,
        toggleDarkMode,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used within AppProvider");
  return ctx;
};
