/**
 * Same-origin when served from Spring Boot.
 * Vite dev: vite.config proxy forwards /students, /attendance, etc. to :8080
 */
const BASE = import.meta.env.VITE_API_BASE ?? "";

async function parseError(res) {
  try {
    const j = await res.json();
    if (j?.error) return j.error;
  } catch {
    /* ignore */
  }
  return res.statusText || "Request failed";
}

async function request(path, options = {}) {
  const url = `${BASE}${path}`;
  const headers = { Accept: "application/json", ...options.headers };
  if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    options = { ...options, body: JSON.stringify(options.body) };
  }
  const res = await fetch(url, { ...options, headers });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(await parseError(res));
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/**
 * @param {{ name?: string; studentClass?: string }} [filters]
 */
export async function getStudents(filters = {}) {
  const q = new URLSearchParams();
  if (filters.name?.trim()) q.set("name", filters.name.trim());
  if (filters.studentClass?.trim()) q.set("studentClass", filters.studentClass.trim());
  const qs = q.toString();
  return request(qs ? `/students?${qs}` : "/students");
}

export async function createStudent(body) {
  return request("/students", { method: "POST", body });
}

export async function getAttendanceByStudent(studentId, subject) {
  const q =
    subject != null && String(subject).trim() !== ""
      ? `?subject=${encodeURIComponent(String(subject).trim())}`
      : "";
  return request(`/attendance/${studentId}${q}`);
}

export async function getAttendanceByDate(date, subject) {
  const params = new URLSearchParams({ date });
  if (subject != null && String(subject).trim() !== "") {
    params.set("subject", String(subject).trim());
  }
  return request(`/attendance?${params}`);
}

export async function markAttendance(body) {
  return request("/attendance", { method: "POST", body });
}

export async function savePerformance(body) {
  return request("/performance", { method: "POST", body });
}

/** All subject-wise performance rows for a student (may be []). */
export async function getPerformanceList(studentId) {
  const data = await request(`/performance/${studentId}`);
  if (data == null) return [];
  return Array.isArray(data) ? data : [];
}

export async function getReport(studentId) {
  return request(`/report/${studentId}`);
}
