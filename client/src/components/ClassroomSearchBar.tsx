import { useEffect, useState } from "react";

export const SEARCH_DEBOUNCE_MS = 300;

export const SUBJECT_FILTERS = [
  { value: "all", label: "Tất cả" },
  { value: "Toán học", label: "Toán" },
  { value: "Vật lý", label: "Vật lý" },
  { value: "Hóa học", label: "Hóa học" },
  { value: "Tiếng Anh", label: "Tiếng Anh" },
  { value: "Tin học", label: "Tin học" },
  { value: "Ngữ văn", label: "Ngữ văn" },
] as const;

interface ClassroomSearchBarProps {
  selectedSubject: string;
  totalCount: number;
  onSearchChange: (debouncedQuery: string) => void;
  onSubjectChange: (subject: string) => void;
}

export function ClassroomSearchBar({
  selectedSubject,
  totalCount,
  onSearchChange,
  onSubjectChange,
}: ClassroomSearchBarProps) {
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSearchChange(inputValue);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [inputValue, onSearchChange]);

  return (
    <div className="filter-bar">
      <div>
        <label htmlFor="classroom-search">Tìm kiếm lớp học</label>
        <div className="search-box">
          <input
            id="classroom-search"
            type="text"
            aria-label="Search classrooms"
            placeholder="🔍 Tìm theo tên lớp, môn học hoặc mã lớp..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          {inputValue && (
            <button
              type="button"
              className="btn-sm"
              onClick={() => setInputValue("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="filter-buttons" role="group" aria-label="Lọc theo môn học">
        {SUBJECT_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={selectedSubject === item.value}
            className={`btn-filter ${selectedSubject === item.value ? "active" : ""}`}
            onClick={() => onSubjectChange(item.value)}
          >
            {item.value === "all" ? `${item.label} (${totalCount})` : item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
