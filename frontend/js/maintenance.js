// Maintenance page behavior: submit, assign and progress maintenance requests.
document.addEventListener("DOMContentLoaded", async () => {
  const content = document.querySelector("#page-content");
  const user = JSON.parse(localStorage.getItem("uniserve_user") || "{}");
  const requester = ["STUDENT", "ACADEMIC_STAFF"].includes(user.role);
  const administrator = [
    "ADMIN_OFFICER",
    "UNIVERSITY_MANAGEMENT",
    "SYSTEM_ADMIN",
  ].includes(user.role);
  content.innerHTML = UniServe.heading(
    "Maintenance",
    "Submit, assign and complete maintenance work.",
    requester
      ? `<button class="primary-btn" id="new-maintenance" type="button">Report Issue</button>`
      : "",
  );

  try {
    const techniciansRequest = administrator
      ? UniServe.api("/api/users?role=MAINTENANCE_PERSONNEL")
      : Promise.resolve({ data: [] });
    const [requests, technicians, facilities, assets] = await Promise.all([
      UniServe.api("/api/maintenance"),
      techniciansRequest,
      UniServe.api("/api/facilities"),
      UniServe.api("/api/assets"),
    ]);
    content.insertAdjacentHTML(
      "beforeend",
      `<section class="card">${UniServe.table(
        ["Reference", "Category", "Resource", "Status", "Actions"],
        requests.data.map((row) => [
          row.referenceNumber,
          row.category,
          row.facility?.facilityName || row.asset?.assetName || "-",
          UniServe.statusBadge(row.status),
          maintenanceActions(row, technicians.data, user, administrator),
        ]),
      )}</section>`,
    );

    content.querySelectorAll("[data-maint-action]").forEach((button) =>
      button.addEventListener("click", async () => {
        try {
          if (button.dataset.maintAction === "assign") {
            const select = content.querySelector(
              `[data-tech="${button.dataset.id}"]`,
            );
            await UniServe.api(`/api/maintenance/${button.dataset.id}/assign`, {
              method: "PATCH",
              body: JSON.stringify({ technicianId: Number(select.value) }),
            });
          } else {
            await UniServe.api(`/api/maintenance/${button.dataset.id}/status`, {
              method: "PATCH",
              body: JSON.stringify({ status: button.dataset.maintAction }),
            });
          }
          UniServe.showToast("Maintenance request updated.");
          location.reload();
        } catch (error) {
          UniServe.showToast(error.message);
        }
      }),
    );

    if (requester)
      document
        .querySelector("#new-maintenance")
        .addEventListener("click", () => {
          content.insertAdjacentHTML(
            "beforeend",
            `<section class="card" style="margin-top:16px"><div class="card-header"><h3>Report Maintenance Issue</h3></div>
                <form id="maintenance-form" class="form-grid">
                    <label>Category<select name="category" required><option>ELECTRICAL</option><option>PLUMBING</option><option>NETWORK_IT</option><option>FURNITURE_EQUIPMENT</option><option>BUILDING_MAINTENANCE</option></select></label>
                    <label>Facility<select name="facilityId"><option value="">None</option>${facilities.data.map((row) => `<option value="${row.facilityId}">${UniServe.escapeHtml(row.facilityName)}</option>`).join("")}</select></label>
                    <label>Asset<select name="assetId"><option value="">None</option>${assets.data.map((row) => `<option value="${row.assetId}">${UniServe.escapeHtml(row.assetName)}</option>`).join("")}</select></label>
                    <label class="full">Description<textarea name="description" required></textarea></label>
                    <div class="form-actions full"><button class="secondary-btn" type="button" id="cancel-maintenance">Cancel</button><button class="primary-btn" type="submit">Submit Request</button></div>
                </form></section>`,
          );
          document
            .querySelector("#cancel-maintenance")
            .addEventListener("click", () => location.reload());
          document
            .querySelector("#maintenance-form")
            .addEventListener("submit", async (event) => {
              event.preventDefault();
              const form = new FormData(event.target);
              try {
                await UniServe.api("/api/maintenance", {
                  method: "POST",
                  body: JSON.stringify({
                    category: form.get("category"),
                    facilityId: form.get("facilityId") || undefined,
                    assetId: form.get("assetId") || undefined,
                    description: form.get("description"),
                  }),
                });
                UniServe.showToast("Maintenance request submitted.");
                location.reload();
              } catch (error) {
                UniServe.showToast(error.message);
              }
            });
        });
  } catch (error) {
    content.insertAdjacentHTML(
      "beforeend",
      `<div class="empty-state">${UniServe.escapeHtml(error.message)}</div>`,
    );
  }
});

function maintenanceActions(row, technicians, user, administrator) {
  if (administrator && row.status === "SUBMITTED") {
    if (!technicians.length) return "No technicians available";
    return `<select class="action-btn" data-tech="${row.requestId}">${technicians.map((person) => `<option value="${person.userId}">${UniServe.escapeHtml(person.fullName)}</option>`).join("")}</select><button class="action-btn" data-maint-action="assign" data-id="${row.requestId}">Assign</button>`;
  }
  if (
    user.role === "MAINTENANCE_PERSONNEL" &&
    row.assignedTechnician === user.userId
  ) {
    if (row.status === "ASSIGNED")
      return `<button class="action-btn" data-maint-action="IN_PROGRESS" data-id="${row.requestId}">Start Work</button>`;
    if (row.status === "IN_PROGRESS")
      return `<button class="action-btn" data-maint-action="COMPLETED" data-id="${row.requestId}">Complete</button>`;
  }
  return "-";
}
