export interface MockClassroom {
  id: number;
  name: string;
  code: string;
  subject: string;
  grade: string;
  teacherName: string;
  schedule: string;
  description: string;
}

export const MOCK_CLASSROOMS: MockClassroom[] = [
  {
    id: 1,
    name: "Ôn thi Đại học Môn Toán K12",
    code: "MAT12A",
    subject: "Toán học",
    grade: "Lớp 12",
    teacherName: "Thầy Nguyễn Văn Nam",
    schedule: "Thứ 2, 4 (19:30 - 21:00)",
    description: "Luyện đề giải tích và hình học không gian theo chuẩn đề minh họa 2026.",
  },
  {
    id: 2,
    name: "IELTS Writing & Speaking 6.5+",
    code: "ENG65B",
    subject: "Tiếng Anh",
    grade: "Lớp 11",
    teacherName: "Cô Trần Minh Anh",
    schedule: "Thứ 3, 6 (18:30 - 20:00)",
    description: "Sửa bài viết Task 1 & 2 hàng tuần, luyện phản xạ giao tiếp học thuật.",
  },
];
