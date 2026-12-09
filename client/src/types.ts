export interface Classroom {
  id: number;
  name: string;
  code: string;
  subject: string;
  grade: string;
  description: string | null;
  schedule: string | null;
  teacherName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateClassroomPayload {
  name: string;
  subject: string;
  grade: string;
  description?: string;
  schedule?: string;
  teacherName?: string;
}

export type UpdateClassroomPayload = Partial<CreateClassroomPayload>;

export type EnrollmentStatus = "pending" | "accepted" | "rejected";

export interface Enrollment {
  id: number;
  studentName: string;
  status: EnrollmentStatus;
  classroomId: number;
  createdAt: string;
}

export interface JoinClassroomResponse {
  message: string;
  enrollment: Enrollment;
  classroom: Classroom;
}

export interface ClassroomDetail extends Classroom {
  studentCount: number;
  enrollments: Enrollment[];
}

export interface Assignment {
  id: number;
  title: string;
  description: string | null;
  dueAt: string;
  classroomId: number;
  createdAt: string;
  isDueSoon: boolean;
}

export interface AssignmentListResponse {
  classroomId: number;
  total: number;
  dueSoonCount: number;
  assignments: Assignment[];
}

export interface CreateAssignmentPayload {
  title: string;
  description?: string;
  dueAt: string;
}
