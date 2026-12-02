import { Enrollment, EnrollmentStatus, JoinClassroomResponse } from "../types";

export async function joinClassroomWithCode(
  code: string,
  studentName: string
): Promise<JoinClassroomResponse> {
  const response = await fetch("/api/classes/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, studentName }),
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to join classroom");
  }
  return response.json() as Promise<JoinClassroomResponse>;
}

export async function fetchClassroomEnrollments(
  classroomId: number
): Promise<{ classroomId: number; total: number; enrollments: Enrollment[] }> {
  const response = await fetch(`/api/classes/${classroomId}/enrollments`);
  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to fetch enrollments");
  }
  return response.json() as Promise<{
    classroomId: number;
    total: number;
    enrollments: Enrollment[];
  }>;
}

export async function updateEnrollmentStatus(
  classroomId: number,
  enrollmentId: number,
  status: EnrollmentStatus
): Promise<Enrollment> {
  const response = await fetch(`/api/classes/${classroomId}/enrollments/${enrollmentId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to update enrollment status");
  }
  return response.json() as Promise<Enrollment>;
}
