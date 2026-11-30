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
