import { loginUser } from "./api";

export function renderLogin() {
  const root = document.getElementById("app");
  
  // Extract role from URL if present
  const params = new URLSearchParams(window.location.hash.split('?')[1]);
  const role = params.get('role') || "";
  const roleDisplay = role ? role.charAt(0).toUpperCase() + role.slice(1) : "";

  root.innerHTML = `
    <div class="login-wrapper fade-in">
      <div class="login-card">
        <div class="login-header">
          <img src="/src/assets/logo.png" alt="University Logo" style="height: 50px; margin-bottom: 15px; object-fit: contain;" onerror="this.style.display='none'">
          <h2>CampusManager</h2>
          <p>Login as ${roleDisplay || "User"}</p>
        </div>

        <div class="form-group">
          <label for="loginId">Email or Username</label>
          <input class="form-control" id="loginId" type="text" placeholder="name@domain.com or user@role" />
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input class="form-control" id="password" type="password" placeholder="••••••••" />
        </div>

        <p id="error" class="error-msg"></p>
        
        <button id="loginBtn" class="btn btn-primary" style="margin-top: 10px;">Sign In</button>

        <div style="text-align: center; margin-top: 12px;">
          <a href="#forgot-password" class="forgot-password-link">Forgot password?</a>
        </div>

        <div style="font-size: 0.9rem; color: var(--text-muted); margin-top: 12px; text-align: center;">
          <p>Need a different role? <a href="#home" style="color: var(--primary-color);">Change Designation</a></p>
        </div>

        <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 12px; text-align: center; border-top: 1px solid var(--border-color); padding-top: 10px;">
          <p>Don't have an account? <a href="#register" style="color: var(--primary-color);">Register here</a></p>
        </div>
      </div>
    </div>
  `;

  document.getElementById("loginBtn").onclick = async () => {
    const loginId = document.getElementById("loginId").value;
    const password = document.getElementById("password").value;
    const errorEl = document.getElementById("error");

    if (!loginId || !password) {
      errorEl.style.display = "block";
      errorEl.innerText = "Please fill in all fields.";
      return;
    }

    try {
      const btn = document.getElementById("loginBtn");
      btn.innerHTML = "Signing in...";
      btn.disabled = true;

      const data = await loginUser(loginId, password);
      
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userEmail", data.user.email);
        localStorage.setItem("userRole", data.user.role);
        localStorage.setItem("userName", data.user.name);
        localStorage.setItem("userHandle", data.user.username || data.user.email);

        window.location.hash = "#dashboard";
      } else {
        throw new Error(data.message || "Invalid credentials");
      }
    } catch (err) {
      errorEl.style.display = "block";
      errorEl.innerText = err.message || "Login failed";
    } finally {
      const btn = document.getElementById("loginBtn");
      if(btn) {
        btn.innerHTML = "Sign In";
        btn.disabled = false;
      }
    }
  };
}