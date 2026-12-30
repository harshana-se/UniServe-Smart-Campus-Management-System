// Assets page behavior: lists and registers asset records.
document.addEventListener("DOMContentLoaded", async () => {
  const content = document.querySelector("#page-content");
  const user = JSON.parse(localStorage.getItem("uniserve_user") || "{}");
  const manager = [
    "ADMIN_OFFICER",
    "UNIVERSITY_MANAGEMENT",
    "SYSTEM_ADMIN",
  ].includes(user.role);
  content.innerHTML = UniServe.heading(
    "Asset Management",
    "Register, locate and transfer university assets.",
    manager
      ? `<button class="primary-btn" id="add-asset" type="button">Add Asset</button>`
      : "",
  );
  try {
    const response = await UniServe.api("/api/assets");
    content.insertAdjacentHTML(
      "beforeend",
      `<section class="card">${UniServe.table(
        [
          "Asset ID",
          "Name",
          "Category",
          "Location",
          "Department",
          "Condition",
          "Status",
        ],
        response.data.map((row) => [
          row.assetId,
          row.assetName,
          row.category,
          row.location,
          row.department?.departmentName,
          row.condition,
          UniServe.statusBadge(row.status),
        ]),
      )}</section>`,
    );
    if (manager)
      document
        .querySelector("#add-asset")
        .addEventListener("click", async () => {
          const departments = await UniServe.api("/api/departments");
          content.insertAdjacentHTML(
            "beforeend",
            `<section class="card" style="margin-top:16px"><div class="card-header"><h3>Register Asset</h3></div>
                <form id="asset-form" class="form-grid">
                    <label>Asset name<input name="assetName" required></label><label>Category<select name="category"><option>COMPUTER</option><option>LAPTOP</option><option>PROJECTOR</option><option>PRINTER</option><option>FURNITURE</option><option>NETWORK_EQUIPMENT</option><option>LAB_EQUIPMENT</option><option>OTHER</option></select></label>
                    <label>Location<input name="location" required></label><label>Department<select name="departmentId">${departments.data.map((row) => `<option value="${row.departmentId}">${UniServe.escapeHtml(row.departmentName)}</option>`).join("")}</select></label>
                    <label>Condition<select name="condition"><option>GOOD</option><option>FAIR</option><option>POOR</option><option>DAMAGED</option></select></label><label>Purchase date<input name="purchaseDate" type="date"></label>
                    <div class="form-actions full"><button class="secondary-btn" type="button" id="cancel-asset">Cancel</button><button class="primary-btn" type="submit">Save Asset</button></div>
                </form></section>`,
          );
          document
            .querySelector("#cancel-asset")
            .addEventListener("click", () => location.reload());
          document
            .querySelector("#asset-form")
            .addEventListener("submit", async (event) => {
              event.preventDefault();
              const form = new FormData(event.target);
              try {
                await UniServe.api("/api/assets", {
                  method: "POST",
                  body: JSON.stringify({
                    assetName: form.get("assetName"),
                    category: form.get("category"),
                    location: form.get("location"),
                    departmentId: Number(form.get("departmentId")),
                    condition: form.get("condition"),
                    purchaseDate: form.get("purchaseDate") || null,
                  }),
                });
                UniServe.showToast("Asset registered.");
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
