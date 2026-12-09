# EduMi_AICourse – Virtual Classroom 🎓

Hệ thống Quản lý Lớp học Ảo (Virtual Classroom) thuộc hệ sinh thái giáo dục thông minh **EduMi**. Dự án được tổ chức theo cấu trúc Monorepo (npm workspaces) với React + Vite + TypeScript (client) và Node.js + Express + Prisma SQLite (server).

---

## 1. Yêu cầu hệ thống (Prerequisites)
- **Node.js:** Phiên bản 18+ (Khuyến nghị 20 LTS hoặc 22 LTS). Kiểm tra bằng `node -v`.
- **Git:** Để quản lý mã nguồn và nhánh nộp bài.

---

## 2. Cài đặt nhanh (Quick Setup)

### Bước 2.1: Cài đặt dependencies
Chạy lệnh tại thư mục gốc của dự án:
```bash
npm install
```

### Bước 2.2: Thiết lập môi trường
Tạo file `.env` cho thư mục `server/`:
* **Trên Windows PowerShell:**
  ```powershell
  Copy-Item .env.example server\.env
  ```
* **Trên Git Bash / macOS / Linux:**
  ```bash
  cp .env.example server/.env
  ```

### Bước 2.3: Khởi tạo Database (Prisma SQLite)
Chạy migration để sinh file cơ sở dữ liệu cục bộ `server/prisma/dev.db`:
```bash
cd server
npx prisma migrate dev --name init
cd ..
```

---

## 3. Khởi chạy ứng dụng (Run Development)

Chạy đồng thời cả Client và Server:
```bash
npm run dev
```

### Địa chỉ truy cập:
* 🌐 **Giao diện Quản lý Lớp học (Client):** [http://localhost:5173](http://localhost:5173)
* ⚙️ **REST API Lớp học (Server):** [http://localhost:3000/api/classes](http://localhost:3000/api/classes)
* 📊 **Prisma Studio (Xem DB trực quan):** `cd server && npx prisma studio` (mở tại [http://localhost:5555](http://localhost:5555))

---

## 4. Kiểm thử chức năng cốt lõi (US-01: Quản lý Lớp học Ảo)

1. **Tạo lớp học mới:** Điền Tên lớp, chọn Môn học, Khối lớp $\rightarrow$ Bấm **Tạo lớp học** $\rightarrow$ Hệ thống tự sinh mã lớp 6 ký tự (VD: `ED8A91`) và thẻ lớp học xuất hiện trên danh sách.
2. **Kiểm tra Validation lỗi:** Để trống Tên lớp $\rightarrow$ Bấm Tạo $\rightarrow$ Dòng chữ đỏ *"Class name is required"* xuất hiện và không gửi request lên server.
3. **Chỉnh sửa lớp học:** Bấm nút **Chỉnh sửa** trên thẻ lớp học $\rightarrow$ Đổi thông tin lịch học/mô tả $\rightarrow$ Bấm **Cập nhật lớp học**.
4. **Xóa lớp học:** Bấm nút **Xóa lớp** $\rightarrow$ Xác nhận trong hộp thoại $\rightarrow$ Lớp học biến mất khỏi danh sách.
5. **Học sinh tham gia lớp (US-03):** Nhập mã 6 ký tự vào ô tìm kiếm ở trên cùng $\rightarrow$ Bấm **Tham gia lớp**.
6. **Lọc và tìm kiếm (US-04):** Nhập tên lớp hoặc chọn môn học để lọc danh sách tức thời.

---

## 5. Xử lý sự cố thường gặp (Troubleshooting)

### Lỗi 1: Port 3000 hoặc 5173 bị chiếm (`EADDRINUSE`)
* Tắt terminal dev server cũ đang chạy ngầm (`Ctrl + C`).
* Hoặc đổi giá trị `PORT=3001` trong `server/.env` và cập nhật cổng proxy trong `client/vite.config.ts`.

### Lỗi 2: Không tìm thấy Prisma Client
* Chạy: `cd server && npx prisma generate && cd ..`

---

## 6. Cấu trúc thư mục (Folder Structure)

```text
EduMi_AICourse/
├── docs/
│   ├── problem-statement.md   # M0: Vấn đề & chân dung người dùng
│   └── PRD.md                 # M1: Đặc tả yêu cầu sản phẩm & User Stories
├── client/                     # Frontend (React + Vite + TypeScript)
│   ├── src/
│   │   ├── api/classes.ts     # Fetch helpers gọi /api/classes/*
│   │   ├── pages/ClassroomsPage.tsx # Giao diện Quản lý Lớp học Ảo
│   │   ├── types.ts           # Interfaces TypeScript
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── main.tsx
│   ├── vite.config.ts         # Proxy /api -> http://localhost:3000
│   └── package.json
├── server/                     # Backend (Node.js + Express + Prisma)
│   ├── prisma/
│   │   └── schema.prisma      # Schema thực thể Classroom
│   ├── src/
│   │   ├── routes/class.routes.ts # REST endpoints (GET, POST, PUT, DELETE, JOIN)
│   │   ├── schemas/class.schema.ts # Zod validation schema
│   │   └── index.ts           # Express server entry
│   └── package.json
├── .env.example               # Biến môi trường mẫu
├── .gitignore                 # Chặn file bí mật .env và dev.db
├── CLAUDE.md                  # Quy tắc và lệnh chuẩn cho AI Coding Agent
├── README.md                  # Hướng dẫn cài đặt và vận hành
└── package.json               # Monorepo workspaces
```

---

## 7. Team & roles (from Session 6 – Role Rotation)

| Member | Role (Sessions 1–5) | Role (Sessions 6–10) |
|---|---|---|
| TruyenPD (Rye) | Tech lead | Security & DevOps lead |
| UyenNhi | Product / Spec owner | QA / Test lead |
| Thành viên 3 *(cập nhật tên)* | QA / Test lead | Tech lead |
| Thành viên 4 *(cập nhật tên)* | Security & DevOps lead | Reviewer |
| Thành viên 5 *(cập nhật tên)* | Reviewer | Product / Spec owner |

> Chi tiết bàn giao giữa các vai được lưu tại [docs/handover.md](docs/handover.md).
