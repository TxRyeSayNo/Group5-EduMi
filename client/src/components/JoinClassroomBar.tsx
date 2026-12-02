import React, { useState } from "react";
import { joinClassroomWithCode } from "../api/enrollments";

const CLASS_CODE_LENGTH = 6;

interface JoinClassroomBarProps {
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function JoinClassroomBar({ onSuccess, onError }: JoinClassroomBarProps) {
  const [studentName, setStudentName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = studentName.trim();
    const normalizedCode = joinCode.trim().toUpperCase();

    if (!trimmedName) {
      setInlineError("Student name is required");
      return;
    }
    if (normalizedCode.length !== CLASS_CODE_LENGTH) {
      setInlineError(`Class code must be exactly ${CLASS_CODE_LENGTH} characters`);
      return;
    }

    setInlineError(null);
    setJoining(true);
    try {
      const res = await joinClassroomWithCode(normalizedCode, trimmedName);
      onSuccess(res.message);
      setJoinCode("");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to join classroom";
      setInlineError(message);
      onError(message);
    } finally {
      setJoining(false);
    }
  }

  return (
    <section className="join-widget">
      <form onSubmit={handleSubmit} className="join-form" noValidate>
        <span>
          🔑 <strong>Dành cho Học sinh:</strong> Tham gia lớp bằng mã:
        </span>
        <input
          type="text"
          placeholder="Tên học sinh (VD: Minh Anh)"
          value={studentName}
          onChange={(e) => {
            setStudentName(e.target.value);
            if (inlineError) setInlineError(null);
          }}
          maxLength={80}
          style={{ width: "200px" }}
        />
        <input
          type="text"
          placeholder="Mã 6 ký tự (VD: ED1001)"
          value={joinCode}
          onChange={(e) => {
            setJoinCode(e.target.value.toUpperCase());
            if (inlineError) setInlineError(null);
          }}
          maxLength={CLASS_CODE_LENGTH}
          className="input-code"
        />
        <button type="submit" className="btn btn-secondary" disabled={joining}>
          {joining ? "Đang gửi..." : "Join Class"}
        </button>
      </form>
      {inlineError && <span className="error-text">{inlineError}</span>}
    </section>
  );
}
