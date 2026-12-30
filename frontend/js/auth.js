// Handles login and public STUDENT registration on the login page.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#auth-form");
  const modeButton = document.querySelector("#auth-mode");
  let registerMode = false;

  modeButton.addEventListener("click", () => {
    registerMode = !registerMode;
    document.querySelector("#auth-title").textContent = registerMode
      ? "Create account"
      : "Welcome back";
    document.querySelector("#auth-subtitle").textContent = registerMode
      ? "Register as a student"
      : "Sign in to manage campus operations";
    document.querySelector("#auth-submit").textContent = registerMode
      ? "Create account"
      : "Sign in";
    modeButton.textContent = registerMode
      ? "Already have an account? Sign in"
      : "Create a student account";
    document
      .querySelector("#name-field")
      .classList.toggle("hidden", !registerMode);
    document
      .querySelector("#contact-field")
      .classList.toggle("hidden", !registerMode);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const errorElement = document.querySelector("#auth-error");
    errorElement.textContent = "";
    try {
      if (registerMode) {
        const result = await UniServe.api("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            fullName: document.querySelector("#fullName").value,
            email: document.querySelector("#email").value,
            password: document.querySelector("#password").value,
            contactNumber: document.querySelector("#contactNumber").value,
          }),
        });
        UniServe.showToast(result.message);
        modeButton.click();
      } else {
        const result = await UniServe.api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: document.querySelector("#email").value,
            password: document.querySelector("#password").value,
          }),
        });
        localStorage.setItem("uniserve_token", result.data.token);
        localStorage.setItem("uniserve_user", JSON.stringify(result.data.user));
        window.location.href = "pages/dashboard.html";
      }
    } catch (error) {
      errorElement.textContent = error.message;
    }
  });

  // A logged-in user should go directly to the dashboard.
  if (
    localStorage.getItem("uniserve_token") &&
    localStorage.getItem("uniserve_user")
  ) {
    window.location.href = "pages/dashboard.html";
  }
});
