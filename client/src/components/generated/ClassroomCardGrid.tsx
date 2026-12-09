import { Classroom } from "../../types";

interface ClassroomCardGridProps {
  classrooms: Classroom[];
  onViewDetail: (id: number) => void;
  onEdit: (classroom: Classroom) => void;
  onDelete: (id: number, name: string) => void;
}

export function ClassroomCardGrid({
  classrooms,
  onViewDetail,
  onEdit,
  onDelete,
}: ClassroomCardGridProps) {
  return (
    <div className="classroom-grid">
      {classrooms.map((c) => (
        <article key={c.id} className="class-card">
          <div className="class-card-header">
            <div className="badge-group">
              <span className="badge badge-subject">{c.subject}</span>
              <span className="badge badge-grade">{c.grade}</span>
            </div>
            <span className="badge badge-code" title="Mã tham gia lớp">
              Code: <strong>{c.code}</strong>
            </span>
          </div>

          <h3 className="class-card-title">{c.name}</h3>

          <div className="class-meta">
            <p>👨‍🏫 {c.teacherName}</p>
            <p>⏰ {c.schedule || "Lịch linh hoạt"}</p>
          </div>

          {c.description && <p className="class-desc">{c.description}</p>}

          <div className="class-actions">
            <button
              type="button"
              className="btn-sm btn-detail"
              onClick={() => onViewDetail(c.id)}
            >
              Chi tiết
            </button>
            <button
              type="button"
              className="btn-sm btn-edit"
              onClick={() => onEdit(c)}
            >
              Chỉnh sửa
            </button>
            <button
              type="button"
              className="btn-sm btn-delete"
              onClick={() => onDelete(c.id, c.name)}
            >
              Xóa lớp
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
