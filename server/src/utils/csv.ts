const FORMULA_PREFIX = /^\s*[=+\-@]|^[\t\r]/;

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes Excel formula injection.
 */
export function escapeCsvCell(raw: string): string {
  const safe = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export interface RosterExportRow {
  studentName: string;
  status: string;
  createdAt: Date;
}

export function buildRosterCsv(classCode: string, rows: RosterExportRow[]): string {
  const header = ["ClassCode", "StudentName", "Status", "JoinedAt"].join(",");
  const lines = rows.map((row) =>
    [
      escapeCsvCell(classCode),
      escapeCsvCell(row.studentName),
      escapeCsvCell(row.status),
      escapeCsvCell(row.createdAt.toISOString()),
    ].join(",")
  );
  // UTF-8 BOM ensures Vietnamese characters open cleanly in Microsoft Excel
  return `\uFEFF${[header, ...lines].join("\r\n")}\r\n`;
}
