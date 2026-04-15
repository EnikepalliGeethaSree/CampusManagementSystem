export function renderHome() {
  const root = document.getElementById("app");

  const designations = [
    { id: "student", label: "Student", icon: "🎓", color: "#4f46e5" },
    { id: "faculty", label: "Faculty", icon: "👨‍🏫", color: "#0891b2" },
    { id: "admin", label: "Administrator", icon: "🔐", color: "#be123c" },
    { id: "estate", label: "Estate Office", icon: "🏢", color: "#ca8a04" },
    { id: "labtech", label: "Lab Technician", icon: "🔬", color: "#16a34a" },
    { id: "cr", label: "Class Representative", icon: "📢", color: "#9333ea" }
  ];

  root.innerHTML = `
    <div class="home-wrapper fade-in">
      <div class="home-container">
        <div class="home-header">
          <img src="/src/assets/logo.png" alt="University Logo" class="home-hero-logo" onerror="this.style.display='none'">
          <h1 style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 2.8rem; color: var(--primary-color); margin-bottom: 0.5rem; font-weight: 800; letter-spacing: -1px;">CampusManager</h1>
          <p style="color: var(--text-muted); font-size: 1.1rem; font-weight: 500;">Select your designation to continue</p>
        </div>

        <div class="designation-grid">
          ${designations.map(d => `
            <div class="designation-card" onclick="window.location.hash = '#login?role=${d.id}'" style="--card-hover-color: ${d.color}">
              <div class="designation-icon" style="background-color: ${d.color}20; color: ${d.color};">
                ${d.icon}
              </div>
              <h3 class="designation-label">${d.label}</h3>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 5px;">Login as ${d.label}</p>
            </div>
          `).join("")}
        </div>

        <div style="margin-top: 40px; text-align: center;">
          <p style="color: var(--text-muted);">New to the platform? <a href="#register" style="color: var(--primary-color); font-weight: 500;">Apply for Registration</a></p>
        </div>
      </div>
    </div>
  `;
}
