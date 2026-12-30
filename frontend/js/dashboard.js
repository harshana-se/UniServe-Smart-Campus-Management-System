// Dashboard page behavior: loads operational totals and recent activity.
document.addEventListener("DOMContentLoaded", async () => {
  const content = document.querySelector("#page-content");
  const user = JSON.parse(localStorage.getItem("uniserve_user") || "{}");
  content.innerHTML = UniServe.heading(
    "Management Dashboard",
    `Welcome back, ${UniServe.escapeHtml(user.fullName || "User")}.`,
  );
  try {
    const response = await UniServe.api("/api/dashboard/overview");
    const data = response.data;
    content.insertAdjacentHTML(
      "beforeend",
      `
            <div class="grid stats-grid">
                ${UniServe.statCard("Registered Facilities", data.totalFacilities)}
                ${UniServe.statCard("Pending Bookings", data.pendingBookings)}
                ${UniServe.statCard("Pending Maintenance", data.pendingMaintenance)}
                ${UniServe.statCard("University Assets", data.totalAssets)}
            </div>
            <div class="grid dashboard-grid">
                <section class="card"><div class="card-header"><h3>Recent Bookings</h3></div>${UniServe.table(
                  ["Reference", "Facility", "Requester", "Status"],
                  data.recentBookings.map((row) => [
                    row.bookingReference,
                    row.facility?.facilityName,
                    row.user?.fullName,
                    UniServe.statusBadge(row.status),
                  ]),
                )}</section>
                <section class="card"><div class="card-header"><h3>Maintenance Status</h3></div>
                    <div class="notification-list">
                        <div class="notification-item"><strong>${data.pendingMaintenance || 0}</strong> Submitted</div>
                        <div class="notification-item"><strong>${data.assignedMaintenance || 0}</strong> Assigned / In Progress</div>
                        <div class="notification-item"><strong>${data.completedMaintenance || 0}</strong> Completed</div>
                    </div>
                </section>
            </div>
            <section class="card" style="margin-top:16px"><div class="card-header"><h3>Recent Maintenance Requests</h3></div>${UniServe.table(
              ["Reference", "Category", "Reporter", "Status"],
              data.recentMaintenance.map((row) => [
                row.referenceNumber,
                row.category,
                row.reporter?.fullName,
                UniServe.statusBadge(row.status),
              ]),
            )}</section>
        `,
    );
  } catch (error) {
    content.insertAdjacentHTML(
      "beforeend",
      `<div class="empty-state">${UniServe.escapeHtml(error.message)}</div>`,
    );
  }
});
