import { Classroom, CreateClassroomPayload, UpdateClassroomPayload } from "../types";

export async function fetchClassrooms(): Promise<Classroom[]> {
  const response = await fetch("/api/classes");
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to fetch classrooms");
  }
  return response.json();
}

export async function createClassroom(payload: CreateClassroomPayload): Promise<Classroom> {
  const response = await fetch("/api/classes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to create classroom");
  }
  return response.json();
}

export async function joinClassroom(code: string): Promise<{ message: string; classroom: Classroom }> {
  const response = await fetch("/api/classes/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to join classroom");
  }
  return response.json();
}

export async function updateClassroom(id: number, payload: UpdateClassroomPayload): Promise<Classroom> {
  const response = await fetch(`/api/classes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to update classroom");
  }
  return response.json();
}

export async function deleteClassroom(id: number): Promise<void> {
  const response = await fetch(`/api/classes/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to delete classroom");
  }
}
