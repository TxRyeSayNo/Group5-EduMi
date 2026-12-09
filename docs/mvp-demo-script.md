# MVP Checkpoint – 3-Minute Live Demo Script & Feedback Plan (Session 6)

## 10-Minute Pre-Demo Checklist
- [ ] Run `npm run dev` on the demo machine (`http://localhost:5173` open, zoomed to 110% with `Ctrl +`).
- [ ] Verify 3 realistic Vietnamese sample classrooms are already present in `server/prisma/dev.db` (no "test" / "asdf" records).
- [ ] Close DevTools, notifications, and unrelated tabs.
- [ ] Run the full flow end-to-end twice before presenting.
- [ ] Assign demo roles: **1 Speaker** (Product Owner), **1 Driver** (Tech Lead), **1 Note-taker** (captures all verbal feedback verbatim).

---

## 3-Minute Live Demo Script

### 0:00 – 0:20 · Người dùng & Nỗi đau (1 câu)
> *"Giáo viên dạy thêm và học sinh hiện quản lý lớp học qua nhóm Zalo rời rạc nên link học, mã lớp và hạn bài tập liên tục bị trôi; EduMi gom tất cả vào một màn hình lớp học ảo tập trung."*

### 0:20 – 2:30 · Luồng chính live trên trình duyệt thật (Real API + SQLite DB)
1. **Tạo lớp học mới (US-01 & US-05):**
   - Bấm **Tạo lớp học** khi tên lớp trống $\rightarrow$ chỉ rõ báo lỗi inline `"Class name is required"` (không gửi request).
   - Điền lớp mới *"Ôn thi Lý 12 – Sóng cơ"*, chọn môn *Vật lý*, *Lớp 12* $\rightarrow$ bấm **Tạo lớp học** $\rightarrow$ lớp xuất hiện ngay ở đầu lưới thẻ kèm mã lớp 6 ký tự tự sinh (VD: `PHY8K2`).
   - Bấm **F5 tải lại trang** $\rightarrow$ lớp vẫn còn nguyên (xác nhận lưu DB thật, không phải mock data).
2. **Học sinh tham gia lớp bằng mã 6 ký tự (US-03):**
   - Nhập tên học sinh *"Nguyễn Minh Châu"* và mã 6 ký tự vừa sinh ở thanh trên cùng $\rightarrow$ bấm **Join Class** $\rightarrow$ hiện thông báo xanh `status: pending`.
   - Thử nhập mã sai `ZZZZ99` $\rightarrow$ hiện lỗi `"Class code does not exist"`.
3. **Xem chi tiết lớp, duyệt học sinh & thêm bài tập nhắc hạn 24h (US-02 & US-06):**
   - Bấm **Chi tiết** trên thẻ lớp $\rightarrow$ thấy sĩ số `(1)` và học sinh *"Nguyễn Minh Châu"* $\rightarrow$ bấm **Duyệt** (chuyển `accepted`).
   - Thêm 1 bài tập có hạn nộp trong 6 giờ tới $\rightarrow$ hiện ngay nhãn cam **`⏰ Sắp đến hạn (< 24h)`**.
4. **Tìm kiếm, lọc môn & Responsive 375 px (US-04 + Lab 06):**
   - Đóng modal (bấm phím `Esc`), gõ từ khóa tìm kiếm, chọn chip lọc môn, và thu nhỏ về **375 px** (không thanh cuộn ngang).

### 2:30 – 3:00 · Bước tiếp theo (1 câu)
> *"Tuần tới ở Session 7, nhóm sẽ bổ sung đăng nhập/phân quyền Giáo viên – Học sinh và xử lý toàn bộ góp ý MVP được ghi thành issue `mvp-feedback`."*

---

## Converting MVP Feedback into GitHub Issues (`mvp-feedback`)
After the demo, run once to create the label, then log every piece of feedback:
```bash
gh label create mvp-feedback --color FBCA04 --description "Feedback from MVP checkpoint"
```
### Template for Actionable `mvp-feedback` Issues
```markdown
**Source:** Team X / Instructor, MVP checkpoint (Session 6)
**What happened:** <exact behaviour observed during the live demo>
**Expected:** <measurable expected behaviour>
**Severity:** must-fix / nice-to-have
**Related story:** US-01 / US-02 / US-03 / US-04 / US-06
```
