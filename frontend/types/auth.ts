export type UserRole = 'student' | 'admin';

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
};

export type StudentDetails = {
  student_id: string;
  gender: string | null;
  institution: string | null;
  university: string | null;
  degree: string | null;
  department: string | null;
  current_year: number | null;
  semester: number | null;
  cgpa: number | null;
  percentage: number | null;
  annual_family_income: number | null;
  phone: string | null;
};
