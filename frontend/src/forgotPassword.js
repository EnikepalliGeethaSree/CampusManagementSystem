import { forgotPassword, resetPassword } from "./api";

export function renderForgotPassword() {
  const root = document.getElementById("app");

  // State
  let currentStep = 1;
  let emailValue = "";

  function getStepIndicator(step) {
    return `
      <div class="fp-steps">
        <div class="fp-step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}">
          <div class="fp-step-circle">${step > 1 ? '✓' : '1'}</div>
          <span>Email</span>
        </div>
        <div class="fp-step-line ${step > 1 ? 'active' : ''}"></div>
        <div class="fp-step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}">
          <div class="fp-step-circle">${step > 2 ? '✓' : '2'}</div>
          <span>OTP</span>
        </div>
        <div class="fp-step-line ${step > 2 ? 'active' : ''}"></div>
        <div class="fp-step ${step >= 3 ? 'active' : ''}">
          <div class="fp-step-circle">3</div>
          <span>New Password</span>
        </div>
      </div>
    `;
  }

  function renderStep1() {
    root.innerHTML = `
      <div class="login-wrapper fade-in">
        <div class="login-card fp-card">
          <div class="login-header">
            <div class="fp-icon">🔑</div>
            <h2>Forgot Password</h2>
            <p>Enter your registered email address</p>
          </div>
          ${getStepIndicator(1)}
          <div class="form-group">
            <label for="fp-email">Email Address</label>
            <input class="form-control" id="fp-email" type="email" placeholder="your@email.com" autofocus />
          </div>
          <p id="fp-error" class="error-msg"></p>
          <button id="fp-send-otp" class="btn btn-primary fp-btn">Send OTP</button>
          <div class="fp-back-link">
            <a href="#login">← Back to Login</a>
          </div>
        </div>
      </div>
    `;

    document.getElementById("fp-send-otp").onclick = async () => {
      const email = document.getElementById("fp-email").value.trim();
      const errorEl = document.getElementById("fp-error");
      errorEl.style.display = "none";

      if (!email) {
        errorEl.style.display = "block";
        errorEl.innerText = "Please enter your email address.";
        return;
      }

      const btn = document.getElementById("fp-send-otp");
      btn.innerHTML = `<span class="fp-spinner"></span> Sending...`;
      btn.disabled = true;

      try {
        await forgotPassword(email);
        emailValue = email;
        renderStep2();
      } catch (err) {
        errorEl.style.display = "block";
        errorEl.innerText = err.message || "Something went wrong. Please try again.";
        btn.innerHTML = "Send OTP";
        btn.disabled = false;
      }
    };
  }

  function renderStep2() {
    root.innerHTML = `
      <div class="login-wrapper fade-in">
        <div class="login-card fp-card">
          <div class="login-header">
            <div class="fp-icon">📬</div>
            <h2>Check Your Email</h2>
            <p>We sent a 6-digit OTP to <strong>${emailValue}</strong></p>
          </div>
          ${getStepIndicator(2)}
          <div class="form-group">
            <label for="fp-otp">Enter OTP</label>
            <div class="otp-input-group">
              ${[0,1,2,3,4,5].map(i => `<input class="otp-box" id="otp-${i}" type="text" maxlength="1" inputmode="numeric" pattern="[0-9]" />`).join('')}
            </div>
          </div>
          <p id="fp-otp-timer" class="fp-timer">OTP expires in <span id="fp-countdown">10:00</span></p>
          <p id="fp-error" class="error-msg"></p>
          <button id="fp-verify-otp" class="btn btn-primary fp-btn">Verify OTP</button>
          <div class="fp-back-link">
            <a href="#" id="fp-resend">Didn't receive it? Resend OTP</a>
          </div>
        </div>
      </div>
    `;

    // OTP box auto-focus & jump
    const boxes = document.querySelectorAll(".otp-box");
    boxes.forEach((box, idx) => {
      box.addEventListener("input", (e) => {
        const val = e.target.value.replace(/\D/g, "");
        e.target.value = val;
        if (val && idx < 5) boxes[idx + 1].focus();
      });
      box.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !box.value && idx > 0) boxes[idx - 1].focus();
      });
      box.addEventListener("paste", (e) => {
        e.preventDefault();
        const pasted = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 6);
        [...pasted].forEach((char, i) => {
          if (boxes[i]) boxes[i].value = char;
        });
        if (boxes[Math.min(pasted.length, 5)]) boxes[Math.min(pasted.length, 5)].focus();
      });
    });
    boxes[0].focus();

    // Countdown timer
    let timeLeft = 10 * 60;
    const countdownEl = document.getElementById("fp-countdown");
    const timerInterval = setInterval(() => {
      timeLeft--;
      const m = String(Math.floor(timeLeft / 60)).padStart(2, "0");
      const s = String(timeLeft % 60).padStart(2, "0");
      if (countdownEl) countdownEl.textContent = `${m}:${s}`;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        if (countdownEl) countdownEl.textContent = "Expired";
        const btn = document.getElementById("fp-verify-otp");
        if (btn) { btn.disabled = true; btn.innerHTML = "OTP Expired"; }
      }
    }, 1000);

    // Resend OTP
    document.getElementById("fp-resend").onclick = async (e) => {
      e.preventDefault();
      const link = document.getElementById("fp-resend");
      link.textContent = "Resending...";
      try {
        await forgotPassword(emailValue);
        timeLeft = 10 * 60;
        link.textContent = "Resent! Check your inbox.";
        const btn = document.getElementById("fp-verify-otp");
        if (btn) { btn.disabled = false; btn.innerHTML = "Verify OTP"; }
        setTimeout(() => { if (document.getElementById("fp-resend")) document.getElementById("fp-resend").textContent = "Didn't receive it? Resend OTP"; }, 3000);
      } catch {
        link.textContent = "Failed to resend. Try again.";
      }
    };

    // Verify OTP
    document.getElementById("fp-verify-otp").onclick = () => {
      const otp = [...document.querySelectorAll(".otp-box")].map(b => b.value).join("");
      const errorEl = document.getElementById("fp-error");
      errorEl.style.display = "none";

      if (otp.length < 6) {
        errorEl.style.display = "block";
        errorEl.innerText = "Please enter all 6 digits of the OTP.";
        return;
      }

      clearInterval(timerInterval);
      renderStep3(otp);
    };
  }

  function renderStep3(otp) {
    root.innerHTML = `
      <div class="login-wrapper fade-in">
        <div class="login-card fp-card">
          <div class="login-header">
            <div class="fp-icon">🔒</div>
            <h2>Set New Password</h2>
            <p>Create a strong new password for your account</p>
          </div>
          ${getStepIndicator(3)}
          <div class="form-group">
            <label for="fp-newpass">New Password</label>
            <div class="pass-input-wrap">
              <input class="form-control" id="fp-newpass" type="password" placeholder="Minimum 6 characters" />
              <span class="pass-toggle" id="toggle-new">👁</span>
            </div>
          </div>
          <div class="form-group">
            <label for="fp-confirmpass">Confirm Password</label>
            <div class="pass-input-wrap">
              <input class="form-control" id="fp-confirmpass" type="password" placeholder="Re-enter new password" />
              <span class="pass-toggle" id="toggle-confirm">👁</span>
            </div>
          </div>
          <div class="fp-strength-bar">
            <div id="fp-strength-fill" class="fp-strength-fill"></div>
          </div>
          <p id="fp-strength-label" class="fp-strength-label"></p>
          <p id="fp-error" class="error-msg"></p>
          <button id="fp-reset-btn" class="btn btn-primary fp-btn">Update Password</button>
        </div>
      </div>
    `;

    // Password visibility toggles
    document.getElementById("toggle-new").onclick = () => {
      const inp = document.getElementById("fp-newpass");
      inp.type = inp.type === "password" ? "text" : "password";
    };
    document.getElementById("toggle-confirm").onclick = () => {
      const inp = document.getElementById("fp-confirmpass");
      inp.type = inp.type === "password" ? "text" : "password";
    };

    // Strength meter
    document.getElementById("fp-newpass").oninput = (e) => {
      const val = e.target.value;
      const fill = document.getElementById("fp-strength-fill");
      const label = document.getElementById("fp-strength-label");
      let strength = 0;
      if (val.length >= 6) strength++;
      if (val.length >= 10) strength++;
      if (/[A-Z]/.test(val)) strength++;
      if (/[0-9]/.test(val)) strength++;
      if (/[^A-Za-z0-9]/.test(val)) strength++;
      const levels = [
        { color: "#ef4444", text: "Very Weak" },
        { color: "#f97316", text: "Weak" },
        { color: "#eab308", text: "Fair" },
        { color: "#22c55e", text: "Strong" },
        { color: "#10b981", text: "Very Strong" },
      ];
      const lvl = Math.max(0, Math.min(strength - 1, 4));
      fill.style.width = `${(strength / 5) * 100}%`;
      fill.style.background = levels[lvl]?.color || "#ef4444";
      label.textContent = val.length ? levels[lvl]?.text || "" : "";
      label.style.color = levels[lvl]?.color || "";
    };

    document.getElementById("fp-reset-btn").onclick = async () => {
      const newPassword = document.getElementById("fp-newpass").value;
      const confirmPassword = document.getElementById("fp-confirmpass").value;
      const errorEl = document.getElementById("fp-error");
      errorEl.style.display = "none";

      if (!newPassword || !confirmPassword) {
        errorEl.style.display = "block";
        errorEl.innerText = "Please fill in both password fields.";
        return;
      }
      if (newPassword.length < 6) {
        errorEl.style.display = "block";
        errorEl.innerText = "Password must be at least 6 characters.";
        return;
      }
      if (newPassword !== confirmPassword) {
        errorEl.style.display = "block";
        errorEl.innerText = "Passwords do not match.";
        return;
      }

      const btn = document.getElementById("fp-reset-btn");
      btn.innerHTML = `<span class="fp-spinner"></span> Updating...`;
      btn.disabled = true;

      try {
        await resetPassword(emailValue, otp, newPassword);
        renderSuccess();
      } catch (err) {
        errorEl.style.display = "block";
        errorEl.innerText = err.message || "Failed to reset password.";
        btn.innerHTML = "Update Password";
        btn.disabled = false;
      }
    };
  }

  function renderSuccess() {
    root.innerHTML = `
      <div class="login-wrapper fade-in">
        <div class="login-card fp-card fp-success-card">
          <div class="fp-success-icon">✅</div>
          <h2>Password Updated!</h2>
          <p style="color: var(--text-muted); text-align:center; margin-top: 8px;">
            Your password has been successfully changed. You can now log in with your new password.
          </p>
          <a href="#login" class="btn btn-primary fp-btn" style="margin-top: 20px; text-decoration:none;">
            Go to Login
          </a>
        </div>
      </div>
    `;
  }

  // Start at step 1
  renderStep1();
}
