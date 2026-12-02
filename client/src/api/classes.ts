import { Classroom, ClassroomDetail, CreateClassroomPayload, UpdateClassroomPayload } from "../types";

export interface FetchClassroomsParams {
  q?: string;
  subject?: string;
}

export async function fetchClassrooms(params?: FetchClassroomsParams): Promise<Classroom[]> {
  const searchParams = new URLSearchParams();
  if (params?.q && params.q.trim()) {
    searchParams.set("q", params.q.trim());
  }
  if (params?.subject && params.subject !== "all") {
    searchParams.set("subject", params.subject);
  }
  const queryString = searchParams.toString();
  const url = queryString ? `/api/classes?${queryString}` : "/api/classes";

  const response = await fetch(url);
  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to fetch classrooms");
  }
  return response.json() as Promise<Classroom[]>;
}

export async function fetchClassroomDetail(id: number): Promise<ClassroomDetail> {
  const response = await fetch(`/api/classes/${id}`);
  if (!response.ok) {
    const errorData = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorData.error || "Failed to fetch classroom details");
  }
  return response.json() as Promise<ClassroomDetail>;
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
