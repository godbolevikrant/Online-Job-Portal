const BASE = "/api";

export const getToken = () => localStorage.getItem("token");

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// body = JSON object, form = FormData (for file uploads)
export async function api(path, { method = "GET", body, form } = {}) {
  const headers = { ...authHeaders() };
  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const res = await fetch(BASE + path, { method, headers, body: payload });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || "Request failed");
    err.status = res.status;
    err.errors = data.errors || {};
    throw err;
  }
  return data;
}

// Resumes need the login token, so fetch the file and save it with its original name
export async function downloadResume(applicationId, filename = "resume") {
  const res = await fetch(`${BASE}/applications/${applicationId}/resume`, { headers: authHeaders() });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Could not download the resume.");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
