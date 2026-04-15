export function renderLayout(contentHTML, activeNav = 'dashboard') {
  const root = document.getElementById("app");
  
  const role = localStorage.getItem("userRole") || "faculty";
  const email = localStorage.getItem("userEmail") || "user@campus.edu";
  const handle = localStorage.getItem("userHandle") || email;

  root.innerHTML = `
    <div class="app-container fade-in">
      <aside class="sidebar">
        <div class="sidebar-header" style="cursor: pointer;" onclick="window.location.hash = '#dashboard'">
          <img src="/src/assets/logo.png" alt="University Logo" class="nav-logo" onerror="this.style.display='none'">
          <h2>CampusManager</h2>
        </div>
        <nav class="sidebar-nav">
          <div class="nav-item ${activeNav === 'dashboard' ? 'active' : ''}" data-path="#dashboard">
            📊 Dashboard
          </div>
          ${role === 'admin' ? `
          <div class="nav-item ${activeNav === 'users' ? 'active' : ''}" data-path="#users">
            👥 User Management
          </div>
          ` : ''}
          ${['faculty', 'estate', 'labtech', 'admin'].includes(role) ? `
          <div class="nav-item ${activeNav === 'bookings' ? 'active' : ''}" data-path="#bookings">
            📅 Bookings
          </div>
          ` : ''}
          ${['faculty', 'labtech', 'cr', 'admin', 'estate'].includes(role) ? `
          <div class="nav-item ${activeNav === 'issues' ? 'active' : ''}" data-path="#issues">
            🛠️ Issues & Complaints
          </div>
          ` : ''}
          <div class="nav-item ${activeNav === 'events' ? 'active' : ''}" data-path="#events">
            🎉 Events
          </div>
        </nav>
        <div class="sidebar-footer">
          <button class="btn btn-secondary" id="logoutBtn" style="width: 100%;">
            🚪 Logout
          </button>
        </div>
      </aside>

      <main class="main-content">
        <header class="topbar">
          <div></div>
          <div class="user-profile">
            <span style="color: var(--text-muted); font-size: 0.9rem; font-weight: 500;">${handle}</span>
            <div class="avatar" style="background: var(--primary-color); color: white;">${handle.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <section class="content-area" id="main-content-area">
          ${contentHTML}
        </section>
      </main>
    </div>
  `;

  // Attach nav listeners
  document.querySelectorAll(".nav-item").forEach(item => {
    item.addEventListener("click", () => {
      window.location.hash = item.getAttribute("data-path");
    });
  });

  // Attach logout listener
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.clear();
    window.location.hash = "#home";
  });
}

export function injectContent(html) {
  const area = document.getElementById("main-content-area");
  if(area) area.innerHTML = html;
}
