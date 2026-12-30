// System-administrator user-management page behavior.
document.addEventListener("DOMContentLoaded", async () => {
  const content = document.querySelector("#page-content");
  const user = JSON.parse(localStorage.getItem("uniserve_user") || "{}");
  if (user.role !== "SYSTEM_ADMIN") {
    content.innerHTML = `<div class="empty-state">This page is restricted to System Administrators.</div>`;
    return;
  }
  content.innerHTML = UniServe.heading(
    "User Management",
    "Manage accounts and role assignments.",
  );
  try {
    const response = await UniServe.api("/api/users");
    content.insertAdjacentHTML(
      "beforeend",
      `<section class="card">${UniServe.table(
        ["Name", "Email", "Role", "Department", "Status", "Action"],
        response.data.map((row) => [
          row.fullName,
          row.email,
          row.role.replaceAll("_", " "),
          row.department?.departmentName || "-",
          row.isActive ? "Active" : "Inactive",
          `<button class="action-btn" data-user-id="${row.userId}" data-active="${row.isActive}">${row.isActive ? "Deactivate" : "Activate"}</button>`,
        ]),
      )}</section>`,
    );
    content.querySelectorAll("[data-user-id]").forEach((button) =>
      button.addEventListener("click", async () => {
        try {
          await UniServe.api(
            `/api/users/${button.dataset.userId}/${button.dataset.active === "true" ? "deactivate" : "activate"}`,
            { method: "PATCH", body: "{}" },
          );
          UniServe.showToast("Account status updated.");
          location.reload();
        } catch (error) {
          UniServe.showToast(error.message);
        }
      }),
    );
  } catch (error) {
    content.insertAdjacentHTML(
      "beforeend",
      `<div class="empty-state">${UniServe.escapeHtml(error.message)}</div>`,
    );
  }
});
