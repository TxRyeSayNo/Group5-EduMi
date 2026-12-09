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
    <section className="join-widget" aria-label="Học sinh tham gia lớp bằng mã">
      <p className="join-heading">🔑 Dành cho Học sinh: Tham gia lớp bằng mã 6 ký tự</p>
      <form onSubmit={handleSubmit} className="join-form" noValidate>
        <div className="join-field">
          <label htmlFor="join-student-name">Tên học sinh</label>
          <input
            id="join-student-name"
            type="text"
            placeholder="Tên học sinh (VD: Minh Anh)"
            value={studentName}
            onChange={(e) => {
              setStudentName(e.target.value);
              if (inlineError) setInlineError(null);
            }}
            maxLength={80}
          />
        </div>
        <div className="join-field join-field-code">
          <label htmlFor="join-class-code">Mã lớp</label>
          <input
            id="join-class-code"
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
        </div>
        <button type="submit" className="btn btn-primary" disabled={joining}>
          {joining ? "Đang gửi..." : "Join Class"}
        </button>
      </form>
      {inlineError && (
        <span className="error-text" role="alert">
          {inlineError}
        </span>
      )}
    </section>
  );
}
