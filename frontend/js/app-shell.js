// Shared authenticated shell for every page under frontend/pages.
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("uniserve_token");
  const user = JSON.parse(localStorage.getItem("uniserve_user") || "null");
  if (!token || !user) {
    window.location.href = "/index.html";
    return;
  }

  document.querySelector("#profile-name").textContent = user.fullName;
  document.querySelector("#avatar").textContent = user.fullName
    .charAt(0)
    .toUpperCase();

  const navItems = [
    ["dashboard.html", "Dashboard", "dashboard"],
    ["facilities.html", "Facilities", "facility"],
    ["bookings.html", "Bookings", "booking"],
    ["maintenance.html", "Maintenance", "maintenance"],
    ["assets.html", "Assets", "asset"],
    ["reports.html", "Reports", "report"],
  ];
  if (user.role === "SYSTEM_ADMIN")
    navItems.push(["users.html", "User Management", "users"]);

  const currentPage = window.location.pathname.split("/").pop();
  document.querySelector("#main-nav").innerHTML = navItems
    .map(
      ([page, label, icon]) =>
        `<a class="nav-item ${page === currentPage ? "active" : ""}" href="${page}">
            <img src="../assets/icons/${icon}.svg" alt="">${label}
        </a>`,
    )
    .join("");

  document.querySelector("#menu-btn").addEventListener("click", () => {
    document.querySelector("#sidebar").classList.toggle("open");
  });
  document.querySelector("#logout-btn").addEventListener("click", () => {
    localStorage.removeItem("uniserve_token");
    localStorage.removeItem("uniserve_user");
    window.location.href = "/index.html";
  });

  UniServe.api("/api/notifications")
    .then((response) => {
      const unread = response.data.filter((item) => !item.isRead).length;
      document.querySelector("#notification-count").textContent = unread
        ? String(unread)
        : "";
    })
    .catch(() => {});

  // The bell opens a compact notification panel on every authenticated page.
  const notificationButton = document.querySelector("#notification-btn");
  if (notificationButton) {
    notificationButton.addEventListener("click", async () => {
      try {
        const response = await UniServe.api("/api/notifications");
        let panel = document.querySelector("#notification-panel");
        if (!panel) {
          panel = document.createElement("div");
          panel.id = "notification-panel";
          panel.className = "notification-panel";
          document.querySelector(".topbar").appendChild(panel);
        }
        panel.innerHTML = `<div class="notification-panel-title"><strong>Notifications</strong><button type="button" id="close-notifications">×</button></div>
                    ${
                      response.data.length
                        ? response.data
                            .slice(0, 8)
                            .map(
                              (item) =>
                                `<div class="notification-item ${item.isRead ? "" : "unread"}"><strong>${UniServe.escapeHtml(item.message)}</strong><small>${new Date(item.createdAt).toLocaleString()}</small></div>`,
                            )
                            .join("")
                        : `<div class="empty-state">No notifications.</div>`
                    }`;
        panel.classList.toggle("open");
        document
          .querySelector("#close-notifications")
          .addEventListener("click", () => panel.classList.remove("open"));
      } catch (error) {
        UniServe.showToast(error.message);
      }
    });
  }
});
