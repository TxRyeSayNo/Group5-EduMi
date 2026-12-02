import { useEffect, useState } from "react";
import { ClassroomDetail, EnrollmentStatus } from "../types";
import { fetchClassroomDetail } from "../api/classes";
import { updateEnrollmentStatus } from "../api/enrollments";

interface ClassroomDetailModalProps {
  classroomId: number;
  onClose: () => void;
}

export function ClassroomDetailModal({ classroomId, onClose }: ClassroomDetailModalProps) {
  const [detail, setDetail] = useState<ClassroomDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchClassroomDetail(classroomId)
      .then((data) => {
        if (active) setDetail(data);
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

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Classroom details">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{detail ? detail.name : "Chi tiết lớp học"}</h2>
          <button type="button" className="btn-sm" onClick={onClose} aria-label="Close details">
            ✕ Đóng
          </button>
        </div>

        {loading && <p className="loading-state">Đang tải thông tin lớp...</p>}
        {error && <div className="alert alert-error">{error}</div>}

        {detail && (
          <div>
            <div className="class-meta" style={{ marginBottom: "14px" }}>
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

            <div className="roster-section">
              <h3>Danh sách học sinh ({detail.studentCount})</h3>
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
