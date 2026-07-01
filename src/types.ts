export interface Class {
  id: string;
  name: string;
  section: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  phone: string;
  enrollmentDate: string;
  classId?: string;
}

export interface Subject {
  id: string;
  name: string;
  maxMarks: number;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  marksObtained: number;
}

export interface StudentPerformance {
  student: Student;
  totalMarks: number;
  percentage: number;
  grade: string;
  subjects: { subject: Subject; marks: number }[];
}
