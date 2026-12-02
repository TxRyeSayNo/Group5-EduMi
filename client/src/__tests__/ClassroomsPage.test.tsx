import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ClassroomsPage } from "../pages/ClassroomsPage";
import { JoinClassroomBar } from "../components/JoinClassroomBar";

describe("Client unit tests – Validation & UI behavior", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [],
      })
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("US-01 AC2: shows inline 'Class name is required' and does not POST when empty", async () => {
    const fetchMock = vi.mocked(fetch);
    render(<ClassroomsPage />);

    // Wait for initial GET /api/classes to settle
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const submitBtn = screen.getByRole("button", { name: "Tạo lớp học" });
    fireEvent.click(submitBtn);

    expect(await screen.findByText("Class name is required")).toBeInTheDocument();
    // Ensure no POST request was fired
    const postCalls = fetchMock.mock.calls.filter(
      ([, init]) => init && (init as RequestInit).method === "POST"
    );
    expect(postCalls).toHaveLength(0);
  });

  it("US-03: JoinClassroomBar validates 6-character code before sending request", async () => {
    const fetchMock = vi.mocked(fetch);
    const onSuccess = vi.fn();
    const onError = vi.fn();

    render(<JoinClassroomBar onSuccess={onSuccess} onError={onError} />);

    fireEvent.change(screen.getByPlaceholderText(/Tên học sinh/i), {
      target: { value: "Lan Anh" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Mã 6 ký tự/i), {
      target: { value: "AB1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Join Class" }));

    expect(
      await screen.findByText("Class code must be exactly 6 characters")
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
