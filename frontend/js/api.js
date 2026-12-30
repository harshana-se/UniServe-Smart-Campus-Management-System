// UniServe shared API helper: adds the JWT and converts API errors for page scripts.
window.UniServe = window.UniServe || {};

window.UniServe.api = async function (path, options = {}) {
  const API_BASE_URL = "http://localhost:5000";
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  const token = localStorage.getItem("uniserve_token");
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const payload = await response.json().catch(() => ({
    success: false,
    message: "Invalid server response.",
  }));
  if (!response.ok) throw new Error(payload.message || "Request failed.");
  return payload;
};

window.UniServe.escapeHtml = function (value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
};

window.UniServe.statusBadge = function (value) {
  return `<span class="badge ${window.UniServe.escapeHtml(value)}">${window.UniServe.escapeHtml(value)}</span>`;
};

window.UniServe.table = function (headers, rows) {
  if (!rows.length) return `<div class="empty-state">No records found.</div>`;
  return `<div class="table-wrap"><table><thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>
        <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell ?? "-"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
};

window.UniServe.heading = function (title, subtitle, action = "") {
  return `<div class="page-heading"><div><h2>${title}</h2><p>${subtitle}</p></div>${action}</div>`;
};

window.UniServe.statCard = function (label, value) {
  return `<article class="card stat-card"><small>${label}</small><strong>${value ?? 0}</strong></article>`;
};

window.UniServe.showToast = function (message) {
  let toast = document.querySelector("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3200);
};
