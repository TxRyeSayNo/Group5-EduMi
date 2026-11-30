import React, { useState, useEffect, useMemo } from "react";
import { Classroom, CreateClassroomPayload } from "../types";
import { fetchClassrooms, createClassroom, updateClassroom, deleteClassroom, joinClassroom } from "../api/classes";

export function ClassroomsPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("Toán học");
  const [grade, setGrade] = useState("Lớp 10");
  const [schedule, setSchedule] = useState("Thứ 2, 4 (19:30 - 21:00)");
  const [teacherName, setTeacherName] = useState("Thầy Nam");
  const [description, setDescription] = useState("");
  const [inlineErrors, setInlineErrors] = useState<{ [key: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingClass, setEditingClass] = useState<Classroom | null>(null);

  // Student join code state
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");

  useEffect(() => {
    loadClassrooms();
  }, []);

  async function loadClassrooms() {
    setLoading(true);
    setApiError(null);
    try {
      const data = await fetchClassrooms();
      setClassrooms(data);
    } catch (err: any) {
      setApiError(err.message || "Failed to load classrooms");
    } finally {
      setLoading(false);
    }
  }

  function validateForm() {
    const errors: { [key: string]: string } = {};
    const trimmedName = name.trim();
    if (!trimmedName) {
      errors.name = "Class name is required";
    } else if (trimmedName.length > 100) {
      errors.name = "Class name must be at most 100 characters";
    }

    if (!subject.trim()) {
      errors.subject = "Subject is required";
    }

    if (!grade.trim()) {
      errors.grade = "Grade is required";
    }

    setInlineErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setApiError(null);

    const payload: CreateClassroomPayload = {
      name: name.trim(),
      subject: subject.trim(),
      grade: grade.trim(),
      schedule: schedule.trim() || undefined,
      teacherName: teacherName.trim() || undefined,
      description: description.trim() || undefined,
    };

    try {
      if (editingClass) {
        const updated = await updateClassroom(editingClass.id, payload);
        setClassrooms((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
        cancelEdit();
        showToast("Cập nhật lớp học thành công!");
      } else {
        const created = await createClassroom(payload);
        setClassrooms((prev) => [created, ...prev]);
        resetForm();
        showToast(`Tạo lớp "${created.name}" thành công với mã: ${created.code}`);
      }
    } catch (err: any) {
      setApiError(err.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleJoinClass(e: React.FormEvent) {
    e.preventDefault();
    if (!joinCode.trim()) return;

    setJoining(true);
    setApiError(null);
    try {
      const res = await joinClassroom(joinCode.trim());
      showToast(res.message);
      setJoinCode("");
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setJoining(false);
    }
  }

  function startEdit(c: Classroom) {
    setEditingClass(c);
    setName(c.name);
    setSubject(c.subject);
    setGrade(c.grade);
    setSchedule(c.schedule || "");
    setTeacherName(c.teacherName);
    setDescription(c.description || "");
    setInlineErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingClass(null);
    resetForm();
  }

  function resetForm() {
    setName("");
    setDescription("");
    setInlineErrors({});
  }

  async function handleDelete(id: number, className: string) {
    const confirmed = window.confirm(`Bạn có chắc chắn muốn xóa lớp học "${className}"?`);
    if (!confirmed) return;

    try {
      await deleteClassroom(id);
      setClassrooms((prev) => prev.filter((c) => c.id !== id));
      showToast(`Đã xóa lớp "${className}" thành công.`);
    } catch (err: any) {
      alert("Lỗi khi xóa lớp: " + err.message);
    }
  }

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }

  const filteredClassrooms = useMemo(() => {
    return classrooms.filter((c) => {
      // Subject filter
      if (selectedSubject !== "all" && c.subject !== selectedSubject) return false;

      // Keyword search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(q);
        const matchesSub = c.subject.toLowerCase().includes(q);
        const matchesCode = c.code.toLowerCase().includes(q);
        const matchesTeacher = c.teacherName.toLowerCase().includes(q);
        return matchesName || matchesSub || matchesCode || matchesTeacher;
      }
      return true;
    });
  }, [classrooms, selectedSubject, searchQuery]);

  return (
    <div className="container">
      <header className="header">
        <h1>🎓 EduMi Virtual Classroom</h1>
        <p className="subtitle">Hệ thống quản lý lớp học ảo, chia sẻ tài liệu và bài tập cho Giáo viên & Học sinh</p>
      </header>

      {toastMessage && <div className="alert alert-success">{toastMessage}</div>}
      {apiError && <div className="alert alert-error">{apiError}</div>}

      {/* Student join widget */}
      <section className="join-widget">
        <form onSubmit={handleJoinClass} className="join-form">
          <span>🔑 <strong>Dành cho Học sinh:</strong> Tham gia lớp bằng mã:</span>
          <input
            type="text"
            placeholder="Nhập mã 6 ký tự (VD: ED1001)"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={10}
            className="input-code"
          />
          <button type="submit" className="btn btn-secondary" disabled={joining || !joinCode.trim()}>
            {joining ? "Đang kiểm tra..." : "Tham gia lớp"}
          </button>
        </form>
      </section>

      <div className="layout-grid">
        {/* Form Panel */}
        <section className="form-card">
          <h2>{editingClass ? "✏️ Chỉnh sửa lớp học" : "➕ Tạo lớp học mới (Giáo viên)"}</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="name">Tên lớp học <span className="req">*</span></label>
              <input
                id="name"
                type="text"
                placeholder="Ví dụ: Ôn thi Đại học Môn Toán K12"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (inlineErrors.name) setInlineErrors((prev) => ({ ...prev, name: "" }));
                }}
                className={inlineErrors.name ? "input-error" : ""}
              />
              {inlineErrors.name && <span className="error-text">{inlineErrors.name}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="subject">Môn học <span className="req">*</span></label>
                <select id="subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
                  <option value="Toán học">Toán học</option>
                  <option value="Vật lý">Vật lý</option>
                  <option value="Hóa học">Hóa học</option>
                  <option value="Tiếng Anh">Tiếng Anh</option>
                  <option value="Tin học">Tin học</option>
                  <option value="Ngữ văn">Ngữ văn</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="grade">Khối lớp <span className="req">*</span></label>
                <select id="grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
                  <option value="Lớp 10">Lớp 10</option>
                  <option value="Lớp 11">Lớp 11</option>
                  <option value="Lớp 12">Lớp 12</option>
                  <option value="Đại học">Đại học</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="schedule">Lịch học</label>
                <input
                  id="schedule"
                  type="text"
                  placeholder="Thứ 2, 4 (19:30 - 21:00)"
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="teacherName">Giáo viên phụ trách</label>
                <input
                  id="teacherName"
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Mô tả lớp học</label>
              <textarea
                id="description"
                rows={3}
                placeholder="Mục tiêu khóa học, tài liệu yêu cầu, nội quy..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Đang xử lý..." : editingClass ? "Cập nhật lớp học" : "Tạo lớp học"}
              </button>
              {editingClass && (
                <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                  Hủy
                </button>
              )}
            </div>
          </form>
        </section>

        {/* List Panel */}
        <section className="list-card">
          <div className="filter-bar">
            <div className="search-box">
              <input
                type="text"
                placeholder="🔍 Tìm theo tên lớp, mã lớp hoặc môn..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="filter-buttons">
              <button
                className={`btn-filter ${selectedSubject === "all" ? "active" : ""}`}
                onClick={() => setSelectedSubject("all")}
              >
                Tất cả ({classrooms.length})
              </button>
              <button
                className={`btn-filter ${selectedSubject === "Toán học" ? "active" : ""}`}
                onClick={() => setSelectedSubject("Toán học")}
              >
                Toán
              </button>
              <button
                className={`btn-filter ${selectedSubject === "Tiếng Anh" ? "active" : ""}`}
                onClick={() => setSelectedSubject("Tiếng Anh")}
              >
                Tiếng Anh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">Đang tải danh sách lớp học...</div>
          ) : filteredClassrooms.length === 0 ? (
            <div className="empty-state">
              <p>📭 Chưa có lớp học nào phù hợp.</p>
            </div>
          ) : (
            <div className="classroom-grid">
              {filteredClassrooms.map((c) => (
                <article key={c.id} className="class-card">
                  <div className="class-card-header">
                    <div>
                      <span className="badge badge-subject">{c.subject}</span>
                      <span className="badge badge-grade">{c.grade}</span>
                    </div>
                    <span className="badge badge-code" title="Mã tham gia lớp">
                      Code: <strong>{c.code}</strong>
                    </span>
                  </div>

                  <h3>{c.name}</h3>

                  <div className="class-meta">
                    <p>👨‍🏫 {c.teacherName}</p>
                    <p>⏰ {c.schedule || "Lịch linh hoạt"}</p>
                  </div>

                  {c.description && <p className="class-desc">{c.description}</p>}

                  <div className="class-actions">
                    <button className="btn-sm btn-edit" onClick={() => startEdit(c)}>
                      Chỉnh sửa
                    </button>
                    <button className="btn-sm btn-delete" onClick={() => handleDelete(c.id, c.name)}>
                      Xóa lớp
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
