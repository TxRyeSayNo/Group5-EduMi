import {
  Assignment,
  AssignmentListResponse,
  CreateAssignmentPayload,
} from "../types";

export async function fetchClassroomAssignments(
  classroomId: number
): Promise<AssignmentListResponse> {
  const response = await fetch(`/api/classes/${classroomId}/assignments`);
  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to fetch assignments");
  }
  return response.json() as Promise<AssignmentListResponse>;
}

export async function createClassroomAssignment(
  classroomId: number,
  payload: CreateAssignmentPayload
): Promise<Assignment> {
  const response = await fetch(`/api/classes/${classroomId}/assignments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to create assignment");
  }
  return response.json() as Promise<Assignment>;
}

export async function deleteClassroomAssignment(
  classroomId: number,
  assignmentId: number
): Promise<void> {
  const response = await fetch(
    `/api/classes/${classroomId}/assignments/${assignmentId}`,
    { method: "DELETE" }
  );
  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to delete assignment");
  }
}
