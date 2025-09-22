export interface Student {
  id: string;
  fullName: string;
  cedula: string;
  email: string;
  masteryProgram: string;
  createdAt: string;
}

export interface Teacher {
  id: string;
  fullName: string;
  specialty: string;
  email: string;
  subjects: string[];
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
  teacherId: string;
  createdAt: string;
}

export interface AcademicPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  periodId: string;
  grade: number;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  subjectId: string;
  periodId: string;
  createdAt: string;
}