import React, { useEffect, useState } from "react";
import { Assignment, ClassroomDetail, EnrollmentStatus } from "../types";
import { fetchClassroomDetail } from "../api/classes";
import { updateEnrollmentStatus } from "../api/enrollments";
import {
  createClassroomAssignment,
  deleteClassroomAssignment,
  fetchClassroomAssignments,
} from "../api/assignments";

interface ClassroomDetailModalProps {
  classroomId: number;
  onClose: () => void;
}

export function ClassroomDetailModal({ classroomId, onClose }: ClassroomDetailModalProps) {
  const [detail, setDetail] = useState<ClassroomDetail | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [dueSoonCount, setDueSoonCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Assignment form state (US-06)
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [assignmentDueAt, setAssignmentDueAt] = useState("");
  const [assignmentError, setAssignmentError] = useState<string | null>(null);
  const [savingAssignment, setSavingAssignment] = useState(false);

  // Close modal with Escape key for keyboard accessibility
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchClassroomDetail(classroomId),
      fetchClassroomAssignments(classroomId),
    ])
      .then(([detailData, assignmentData]) => {
        if (active) {
          setDetail(detailData);
          setAssignments(assignmentData.assignments);
          setDueSoonCount(assignmentData.dueSoonCount);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load classroom details");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [classroomId]);

  async function handleStatusChange(enrollmentId: number, status: EnrollmentStatus) {
    if (!detail) return;
    try {
      const updated = await updateEnrollmentStatus(detail.id, enrollmentId, status);
      setDetail({
        ...detail,
        enrollments: detail.enrollments.map((item) =>
          item.id === updated.id ? updated : item
        ),
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handleAddAssignment(e: React.FormEvent) {
    e.preventDefault();
    if (!detail) return;

    const trimmedTitle = assignmentTitle.trim();
    if (!trimmedTitle) {
      setAssignmentError("Assignment title is required");
      return;
    }
    if (!assignmentDueAt) {
      setAssignmentError("Due date is required");
      return;
    }

    setAssignmentError(null);
    setSavingAssignment(true);
    try {
      const isoDue = new Date(assignmentDueAt).toISOString();
      await createClassroomAssignment(detail.id, {
        title: trimmedTitle,
        dueAt: isoDue,
      });
      const refreshed = await fetchClassroomAssignments(detail.id);
      setAssignments(refreshed.assignments);
      setDueSoonCount(refreshed.dueSoonCount);
      setAssignmentTitle("");
      setAssignmentDueAt("");
    } catch (err: unknown) {
      setAssignmentError(err instanceof Error ? err.message : "Failed to create assignment");
    } finally {
      setSavingAssignment(false);
    }
  }

  async function handleDeleteAssignment(assignmentId: number) {
    if (!detail) return;
    try {
      await deleteClassroomAssignment(detail.id, assignmentId);
      const refreshed = await fetchClassroomAssignments(detail.id);
      setAssignments(refreshed.assignments);
      setDueSoonCount(refreshed.dueSoonCount);
    } catch (err: unknown) {
      setAssignmentError(err instanceof Error ? err.message : "Failed to delete assignment");
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-classroom-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="modal-classroom-title">{detail ? detail.name : "Chi tiết lớp học"}</h2>
          <button type="button" className="btn-sm" onClick={onClose} aria-label="Close details">
            ✕ Đóng
          </button>
        </div>

        {loading && (
          <p className="loading-state" role="status">
            Đang tải thông tin lớp...
          </p>
        )}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {detail && (
          <div>
            <div className="class-meta">
              <p>
                <strong>Mã lớp:</strong> <span className="badge badge-code">{detail.code}</span>
              </p>
              <p>
                <strong>Môn học / Khối:</strong> {detail.subject} · {detail.grade}
              </p>
              <p>
                <strong>Giáo viên:</strong> {detail.teacherName}
              </p>
              <p>
                <strong>Lịch học:</strong> {detail.schedule || "Lịch linh hoạt"}
              </p>
              {detail.description && (
                <p>
                  <strong>Mô tả:</strong> {detail.description}
                </p>
              )}
            </div>

            {/* Assignments & 24h Reminders (US-06) */}
            <div className="roster-section">
              <h3>
                📝 Bài tập &amp; Nhắc hạn ({assignments.length}){" "}
                {dueSoonCount > 0 && (
                  <span className="badge badge-code">
                    ⏰ {dueSoonCount} sắp đến hạn (&lt; 24h)
                  </span>
                )}
              </h3>

              <form onSubmit={handleAddAssignment} className="assignment-form" noValidate>
                <div>
                  <label htmlFor="assignment-title">Tên bài tập</label>
                  <input
                    id="assignment-title"
                    type="text"
                    placeholder="Tên bài tập mới..."
                    value={assignmentTitle}
                    onChange={(e) => {
                      setAssignmentTitle(e.target.value);
                      if (assignmentError) setAssignmentError(null);
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="assignment-due">Hạn nộp</label>
                  <input
                    id="assignment-due"
                    type="datetime-local"
                    value={assignmentDueAt}
                    onChange={(e) => {
                      setAssignmentDueAt(e.target.value);
                      if (assignmentError) setAssignmentError(null);
                    }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn-sm btn-detail assignment-form-submit"
                  disabled={savingAssignment}
                >
                  {savingAssignment ? "Đang thêm..." : "+ Thêm bài tập"}
                </button>
              </form>
              {assignmentError && (
                <span className="error-text" role="alert">
                  {assignmentError}
                </span>
              )}

              {assignments.length === 0 ? (
                <p className="empty-state">Chưa có bài tập nào.</p>
              ) : (
                <ul className="roster-list">
                  {assignments.map((a) => (
                    <li key={a.id} className="roster-item">
                      <div>
                        <strong>{a.title}</strong>{" "}
                        {a.isDueSoon && (
                          <span className="badge badge-code">⏰ Sắp đến hạn (&lt; 24h)</span>
                        )}
                        <div className="assignment-due">
                          Hạn nộp: {new Date(a.dueAt).toLocaleString("vi-VN")}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-sm btn-delete"
                        onClick={() => handleDeleteAssignment(a.id)}
                      >
                        Xóa
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="roster-section">
              <div className="modal-header" style={{ borderBottom: "none", paddingBottom: 0, marginBottom: "8px" }}>
                <h3>Danh sách học sinh ({detail.studentCount})</h3>
                <a
                  className="btn-sm btn-edit"
                  href={`/api/classes/${detail.id}/enrollments/export`}
                  download={`roster-${detail.code}.csv`}
                  style={{ textDecoration: "none" }}
                >
                  📥 Xuất CSV
                </a>
              </div>
              {detail.enrollments.length === 0 ? (
                <p className="empty-state">Chưa có học sinh nào tham gia lớp này.</p>
              ) : (
                <ul className="roster-list">
                  {detail.enrollments.map((en) => (
                    <li key={en.id} className="roster-item">
                      <div>
                        <strong>{en.studentName}</strong>{" "}
                        <span className="badge badge-grade">{en.status}</span>
                      </div>
                      <div className="roster-actions">
                        {en.status !== "accepted" && (
                          <button
                            type="button"
                            className="btn-sm btn-edit"
                            onClick={() => handleStatusChange(en.id, "accepted")}
                          >
                            Duyệt
                          </button>
                        )}
                        {en.status !== "rejected" && (
                          <button
                            type="button"
                            className="btn-sm btn-delete"
                            onClick={() => handleStatusChange(en.id, "rejected")}
                          >
                            Từ chối
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
