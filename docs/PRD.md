# Product Requirements Document (PRD) – EduMi Virtual Classroom
**Version:** 1.0.0 (Lab 02 M1 Scope) · **Date:** 2026-11-30 · **Status:** Approved for Scaffold

---

## 1. Product Overview
EduMi Virtual Classroom là phân hệ lớp học trực tuyến nằm trong hệ sinh thái giáo dục EduMi. Phân hệ này tập trung cung cấp giải pháp cho Giáo viên (Teacher) tạo và quản lý lớp học, phân phát tài liệu bài học và quản lý học sinh tham gia lớp thông qua mã lớp học (Class Code).

---

## 2. User Stories & Acceptance Criteria (MoSCoW)

### ### US-01 (Must) – Manage Virtual Classrooms (Core CRUD)
**As a** teacher,  
**I want to** create, view, edit, and delete virtual classrooms,  
**So that** I can organize my students and teaching schedules effectively.

- **AC1 (Create):** Given I am on the Classrooms management page, when I submit a valid class name (<= 100 chars), subject, and grade, then a new classroom is created with an auto-generated unique 6-character `code` and appears at the top of my classroom list.
- **AC2 (Validation):** Given the class name is empty or only whitespace, when I click Submit, then an inline error "Class name is required" is displayed under the input and no network request is sent.
- **AC3 (Edit):** Given an existing classroom I own, when I edit its description, schedule, or room information and save, then the updated details are saved to the database and immediately reflected in the UI.
- **AC4 (Delete):** Given an existing classroom, when I click Delete and confirm in the confirmation dialog, then the classroom is deleted and disappears from the classroom list.

---

### ### US-02 (Must) – View Classroom details & roster
**As a** teacher or enrolled student,  
**I want to** view the full details and member list of a classroom,  
**So that** I know the schedule, announcement board, and members.

- **AC1:** Given a valid classroom ID, when requested via `GET /api/classes/:id`, then the system returns HTTP 200 with all classroom metadata and student counts.
- **AC2:** Given a non-existent classroom ID, when requested via `GET /api/classes/:id`, then the server returns HTTP 404 with `{ "error": "Classroom not found" }`.

---

### ### US-03 (Must) – Student Enrollment with Class Code
**As a** student,  
**I want to** enter a 6-character class code to join a classroom,  
**So that** I can access that class's materials and assignments.

- **AC1:** Given a student enters an active, valid 6-character class code, when they click "Join Class", then an enrollment record is created with status "pending" (or "accepted") and a success notification is shown.
- **AC2:** Given a student enters an invalid or non-existent class code, when they click "Join Class", then an error message "Class code does not exist" is displayed.

---

### ### US-04 (Must) – Search and Filter Classrooms
**As a** user with multiple classrooms,  
**I want to** filter classrooms by subject or search by name,  
**So that** I can quickly navigate to the right class without scrolling.

- **AC1:** Given multiple classrooms on the dashboard, when I type a keyword into the search bar, then the list updates in real-time to show only classrooms whose name or subject contains the keyword (case-insensitive).
- **AC2:** Given a keyword matching no classrooms, then an empty state message "No classrooms found" is displayed.

---

### ### US-05 (Must) – Server-side Data Validation
**As a** system engineer,  
**I want** all incoming request payloads for classrooms to be strictly validated,  
**So that** invalid data is rejected before touching the database.

- **AC1:** Given a POST/PUT body where class name exceeds 100 characters, when received by the API, then the server responds with HTTP 400 and `{ "error": "Class name must be at most 100 characters" }`.
- **AC2:** Given a request with missing required fields (name, subject), then HTTP 400 is returned with a descriptive error message.

---

### ### US-06 (Should) – Class Assignment Reminders
- Send automated notifications to students 24h before an assignment deadline. (Deferred to later session).

### ### US-07 (Could) – Export Class Attendance Report
- Export student attendance and submission roster to Excel/CSV.

---

## 3. Explicit Out of Scope (Won't for this iteration)
- **Live Video Conferencing (WebRTC/Zoom integration):** Không nhúng phòng họp video trực tiếp; giáo viên chèn link Google Meet / Zoom thủ công vào thông tin lớp.
- **Automated Tuition Fee Split & Wallet:** Không kích hoạt chia sẻ doanh thu và ví điện tử trong phạm vi M1.
- **Mobile Push Notifications:** Không làm app mobile native và push notification.

---

## 4. Open Questions
- *Q1:* Có giới hạn số lượng học sinh tối đa trong một lớp học ảo không? $\rightarrow$ Mặc định chưa giới hạn ở M1.
- *Q2:* Học sinh có thể tự rời khỏi lớp học không? $\rightarrow$ Sẽ bổ sung nút "Leave Class" ở bản cập nhật tiếp theo.
