// Reports page behavior: displays inventory and operational analytics.
document.addEventListener("DOMContentLoaded", async () => {
  const content = document.querySelector("#page-content");
  content.innerHTML = UniServe.heading(
    "Reports & Analytics",
    "Operational inventory and campus statistics.",
  );
  try {
    const [assetReport, dashboard] = await Promise.all([
      UniServe.api("/api/assets/reports/inventory"),
      UniServe.api("/api/dashboard/overview"),
    ]);
    content.insertAdjacentHTML(
      "beforeend",
      `<div class="grid stats-grid">
            ${UniServe.statCard("Total Assets", assetReport.data.totalAssets)}
            ${UniServe.statCard("Approved Bookings", dashboard.data.approvedBookings)}
            ${UniServe.statCard("Completed Maintenance", dashboard.data.completedMaintenance)}
            ${UniServe.statCard("Available Facilities", dashboard.data.availableFacilities)}
        </div><section class="card" style="margin-top:16px"><div class="card-header"><h3>Assets by Status</h3></div><div class="report-bars">${assetReport.data.byStatus
          .map((row) => {
            const height = Math.min(160, Math.max(20, row._count._all * 8));
            return `<div class="report-bar" style="height:${height}px"><span>${UniServe.escapeHtml(row.status)} (${row._count._all})</span></div>`;
          })
          .join("")}</div></section>`,
    );
  } catch (error) {
    content.insertAdjacentHTML(
      "beforeend",
      `<div class="empty-state">${UniServe.escapeHtml(error.message)}</div>`,
    );
  }
});
