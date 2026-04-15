import { registerUser } from "./api";

export function renderRegister() {
  const root = document.getElementById("app");

  root.innerHTML = `
    <div class="login-wrapper fade-in">
      <div class="login-card">
        <div class="login-header">
          <h2>Create Account</h2>
          <p>Register as a new user.</p>
        </div>

        <div class="form-group">
          <label for="reg-firstname">First Name</label>
          <input class="form-control" id="reg-firstname" type="text" placeholder="e.g. John" />
        </div>
        <div class="form-group">
          <label for="reg-fullname">Full Name</label>
          <input class="form-control" id="reg-fullname" type="text" placeholder="e.g. John Doe" />
        </div>
        <div class="form-group">
          <label for="reg-email">Real Email Address (Gmail)</label>
          <input class="form-control" id="reg-email" type="email" placeholder="e.g. jdoe@gmail.com" />
        </div>
        <div class="form-group">
          <label for="reg-password">Password</label>
          <input class="form-control" id="reg-password" type="password" placeholder="••••••••" />
        </div>
        <div class="form-group">
          <label for="reg-confirm">Confirm Password</label>
          <input class="form-control" id="reg-confirm" type="password" placeholder="••••••••" />
        </div>
        <div class="form-group">
          <label for="reg-role">Designation</label>
          <select class="form-control" id="reg-role">
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="estate">Estate Office</option>
            <option value="labtech">Lab Technician</option>
            <option value="cr">Class Representative</option>
          </select>
        </div>

        <p id="reg-error" class="error-msg"></p>
        <p id="reg-success" style="color: var(--success-color); font-size: 0.9rem; display: none; margin-bottom: 10px;"></p>
        
        <button id="registerBtn" class="btn btn-primary" style="margin-top: 10px;">Submit Application</button>

        <div style="font-size: 0.9rem; color: var(--text-muted); margin-top: 15px; text-align: center;">
          <p>Already have an account? <a href="#home" style="color: var(--primary-color);">Select Designation</a></p>
        </div>
      </div>
    </div>
  `;

  document.getElementById("registerBtn").onclick = async () => {
    const firstName = document.getElementById("reg-firstname").value.trim();
    const name = document.getElementById("reg-fullname").value.trim();
    const email = document.getElementById("reg-email").value.trim();
    const password = document.getElementById("reg-password").value;
    const confirm = document.getElementById("reg-confirm").value;
    const role = document.getElementById("reg-role").value;
    const errorEl = document.getElementById("reg-error");
    const successEl = document.getElementById("reg-success");
    const btn = document.getElementById("registerBtn");

    errorEl.style.display = "none";
    successEl.style.display = "none";

    if (!firstName || !name || !email || !password || !confirm || !role) {
      errorEl.style.display = "block";
      errorEl.innerText = "Please fill in all fields.";
      return;
    }

    if (password !== confirm) {
      errorEl.style.display = "block";
      errorEl.innerText = "Passwords do not match.";
      return;
    }

    try {
      btn.innerHTML = "Submitting...";
      btn.disabled = true;

      const data = await registerUser({ name, firstName, email, password, role });
      
      successEl.style.display = "block";
      successEl.innerText = data.message || "Registration submitted. You will receive an email once approved.";
      
      // Clear form
      document.getElementById("reg-firstname").value = "";
      document.getElementById("reg-fullname").value = "";
      document.getElementById("reg-email").value = "";
      document.getElementById("reg-password").value = "";
      document.getElementById("reg-confirm").value = "";

    } catch (err) {
      errorEl.style.display = "block";
      errorEl.innerText = err.message || "Registration failed";
    } finally {
      btn.innerHTML = "Submit Application";
      btn.disabled = false;
    }
  };
}
