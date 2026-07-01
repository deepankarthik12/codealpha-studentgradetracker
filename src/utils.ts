import { Student, Subject, Grade, StudentPerformance } from "./types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const calculateGrade = (percentage: number): string => {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
};

export const getStudentPerformance = (
  studentId: string,
  students: Student[],
  subjects: Subject[],
  grades: Grade[]
): StudentPerformance | null => {
  const student = students.find((s) => s.id === studentId);
  if (!student) return null;

  let totalMarks = 0;
  let maxPossible = 0;
  const subjGrades: { subject: Subject; marks: number }[] = [];

  subjects.forEach((subj) => {
    const grade = grades.find(
      (g) => g.studentId === student.id && g.subjectId === subj.id
    );
    const marks = grade ? grade.marksObtained : 0;
    totalMarks += marks;
    maxPossible += subj.maxMarks;
    subjGrades.push({ subject: subj, marks });
  });

  const percentage = maxPossible > 0 ? (totalMarks / maxPossible) * 100 : 0;

  return {
    student,
    totalMarks,
    percentage,
    grade: calculateGrade(percentage),
    subjects: subjGrades,
  };
};

export const getAllPerformances = (
  students: Student[],
  subjects: Subject[],
  grades: Grade[]
): StudentPerformance[] => {
  return students
    .map((s) => getStudentPerformance(s.id, students, subjects, grades))
    .filter(Boolean) as StudentPerformance[];
};
