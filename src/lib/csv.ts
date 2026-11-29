// Builds a spreadsheet-friendly CSV and triggers a download in the browser.
export const toCsv = (rows: (string | number | null | undefined)[][]) =>
  rows
    .map((r) => r.map((v) => {
      const s = v == null ? "" : String(v);
      // Guard against spreadsheet formula injection from customer-entered text.
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    }).join(","))
    .join("\n");

export const downloadCsv = (filename: string, rows: (string | number | null | undefined)[][]) => {
  const blob = new Blob(["\ufeff" + toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
