// Bookings page behavior: submits requests and allows authorized approval/rejection.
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
    "Facility Bookings",
    "View reservations and availability.",
    requester
      ? `<button class="primary-btn" id="new-booking" type="button">New Booking</button>`
      : "",
  );

  try {
    const [bookings, facilities] = await Promise.all([
      UniServe.api("/api/bookings"),
      UniServe.api("/api/facilities"),
    ]);
    content.insertAdjacentHTML(
      "beforeend",
      `<section class="card">${UniServe.table(
        [
          "Reference",
          "Facility",
          "Date",
          "Time",
          "Purpose",
          "Status",
          "Actions",
        ],
        bookings.data.map((row) => [
          row.bookingReference,
          row.facility?.facilityName,
          row.bookingDate?.slice(0, 10),
          `${String(row.startTime).slice(11, 16)} - ${String(row.endTime).slice(11, 16)}`,
          row.purpose,
          UniServe.statusBadge(row.status),
          row.status === "PENDING" && administrator
            ? `<button class="action-btn" data-action="approve" data-id="${row.bookingId}">Approve</button><button class="danger-btn" data-action="reject" data-id="${row.bookingId}">Reject</button>`
            : "-",
        ]),
      )}</section>`,
    );

    content.querySelectorAll("[data-action]").forEach((button) =>
      button.addEventListener("click", async () => {
        try {
          await UniServe.api(
            `/api/bookings/${button.dataset.id}/${button.dataset.action === "approve" ? "approve" : "reject"}`,
            { method: "PATCH", body: "{}" },
          );
          UniServe.showToast(`Booking ${button.dataset.action}d.`);
          location.reload();
        } catch (error) {
          UniServe.showToast(error.message);
        }
      }),
    );

    if (requester)
      document.querySelector("#new-booking").addEventListener("click", () => {
        content.insertAdjacentHTML(
          "beforeend",
          `<section class="card" style="margin-top:16px"><div class="card-header"><h3>Submit Booking Request</h3></div>
                <form id="booking-form" class="form-grid">
                    <label>Facility<select name="facilityId" required>${facilities.data
                      .filter((row) => row.isAvailable)
                      .map(
                        (row) =>
                          `<option value="${row.facilityId}">${UniServe.escapeHtml(row.facilityName)}</option>`,
                      )
                      .join("")}</select></label>
                    <label>Booking date<input name="bookingDate" type="date" required></label>
                    <label>Start time<input name="startTime" type="time" required></label><label>End time<input name="endTime" type="time" required></label>
                    <label class="full">Purpose<textarea name="purpose" required></textarea></label>
                    <div class="form-actions full"><button class="secondary-btn" type="button" id="cancel-booking">Cancel</button><button class="primary-btn" type="submit">Submit Request</button></div>
                </form></section>`,
        );
        document
          .querySelector("#cancel-booking")
          .addEventListener("click", () => location.reload());
        document
          .querySelector("#booking-form")
          .addEventListener("submit", async (event) => {
            event.preventDefault();
            const form = new FormData(event.target);
            try {
              await UniServe.api("/api/bookings", {
                method: "POST",
                body: JSON.stringify({
                  facilityId: Number(form.get("facilityId")),
                  bookingDate: form.get("bookingDate"),
                  startTime: form.get("startTime"),
                  endTime: form.get("endTime"),
                  purpose: form.get("purpose"),
                }),
              });
              UniServe.showToast("Booking request submitted.");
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
