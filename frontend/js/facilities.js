// Facilities page behavior: lists and registers university facilities.
document.addEventListener("DOMContentLoaded", async () => {
  const content = document.querySelector("#page-content");
  const user = JSON.parse(localStorage.getItem("uniserve_user") || "{}");
  const manager = [
    "ADMIN_OFFICER",
    "UNIVERSITY_MANAGEMENT",
    "SYSTEM_ADMIN",
  ].includes(user.role);
  content.innerHTML = UniServe.heading(
    "Facilities",
    "Search and manage university rooms.",
    manager
      ? `<button class="primary-btn" id="add-facility" type="button">Add Facility</button>`
      : "",
  );

  async function loadFacilities() {
    try {
      const response = await UniServe.api("/api/facilities");
      content.insertAdjacentHTML(
        "beforeend",
        `<div class="toolbar"><input id="facility-search" placeholder="Search facilities"></div>
                <section class="card">${UniServe.table(
                  ["Name", "Type", "Location", "Capacity", "Status"],
                  response.data.map((row) => [
                    row.facilityName,
                    row.facilityType,
                    row.location,
                    row.capacity,
                    row.isAvailable ? "Available" : "Unavailable",
                  ]),
                )}</section>`,
      );
      document
        .querySelector("#facility-search")
        .addEventListener("input", (event) => {
          const search = event.target.value.toLowerCase();
          document.querySelectorAll(".table-wrap tbody tr").forEach((row) => {
            row.style.display = row.textContent.toLowerCase().includes(search)
              ? ""
              : "none";
          });
        });
    } catch (error) {
      content.insertAdjacentHTML(
        "beforeend",
        `<div class="empty-state">${UniServe.escapeHtml(error.message)}</div>`,
      );
    }
  }

  await loadFacilities();
  if (manager)
    document.querySelector("#add-facility").addEventListener("click", () => {
      content.insertAdjacentHTML(
        "beforeend",
        `<section class="card" style="margin-top:16px"><div class="card-header"><h3>Register Facility</h3></div>
            <form id="facility-form" class="form-grid">
                <label>Facility name<input name="facilityName" required></label><label>Facility type<input name="facilityType" required></label>
                <label>Location<input name="location" required></label><label>Capacity<input name="capacity" type="number" min="1" required></label>
                <label class="full">Description<textarea name="description"></textarea></label>
                <div class="form-actions full"><button class="secondary-btn" type="button" id="cancel-facility">Cancel</button><button class="primary-btn" type="submit">Save Facility</button></div>
            </form></section>`,
      );
      document
        .querySelector("#cancel-facility")
        .addEventListener("click", () => location.reload());
      document
        .querySelector("#facility-form")
        .addEventListener("submit", async (event) => {
          event.preventDefault();
          const form = new FormData(event.target);
          try {
            await UniServe.api("/api/facilities", {
              method: "POST",
              body: JSON.stringify({
                facilityName: form.get("facilityName"),
                facilityType: form.get("facilityType"),
                location: form.get("location"),
                capacity: Number(form.get("capacity")),
                description: form.get("description"),
              }),
            });
            UniServe.showToast("Facility registered.");
            location.reload();
          } catch (error) {
            UniServe.showToast(error.message);
          }
        });
    });
});
