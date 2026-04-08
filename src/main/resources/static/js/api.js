const BASE = "";

async function parseError(res) {
  try {
    const j = await res.json();
    if (j && j.error) return j.error;
  } catch {
    /* ignore */
  }
  return res.statusText || "Request failed";
}

async function request(path, options = {}) {
  const headers = { Accept: "application/json", ...(options.headers || {}) };
  if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(options.body);
  }
  const res = await fetch(BASE + path, { ...options, headers });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(await parseError(res));
  if (res.headers.get("content-length") === "0") return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export function getStudents(filters = {}) {
  const q = new URLSearchParams();
  if (filters.name && String(filters.name).trim() !== "") q.set("name", String(filters.name).trim());
  if (filters.studentClass && String(filters.studentClass).trim() !== "") {
    q.set("studentClass", String(filters.studentClass).trim());
  }
  const qs = q.toString();
  return request(qs ? `/students?${qs}` : "/students");
}

export function getStudent(id) {
  return request(`/students/${id}`);
}

export function createStudent(body) {
  return request("/students", { method: "POST", body });
}

export function getAttendanceByStudent(studentId, subject) {
  const q =
    subject != null && String(subject).trim() !== ""
      ? `?subject=${encodeURIComponent(String(subject).trim())}`
      : "";
  return request(`/attendance/${studentId}${q}`);
}

export function getAttendanceByDate(date, subject) {
  const params = new URLSearchParams({ date });
  if (subject != null && String(subject).trim() !== "") {
    params.set("subject", String(subject).trim());
  }
  return request(`/attendance?${params}`);
}

export function markAttendance(body) {
  return request("/attendance", { method: "POST", body });
}

export function savePerformance(body) {
  return request("/performance", { method: "POST", body });
}

/** All subject-wise rows for the student (array, may be empty). */
export function getPerformanceList(studentId) {
  return request(`/performance/${studentId}`);
}

export function getReport(studentId) {
  return request(`/report/${studentId}`);
}
