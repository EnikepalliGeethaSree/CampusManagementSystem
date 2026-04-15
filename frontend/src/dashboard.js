import { 
  getEvents, 
  getNotifications 
} from "./api";
import { injectContent } from "./layout";

export async function renderDashboard() {
  const role = localStorage.getItem("userRole") || "faculty";
  const name = localStorage.getItem("userName") || "User";
  
  let headerHtml = `
    <div class="page-header">
      <h2 class="page-title">Welcome back, ${name}</h2>
    </div>
  `;

  let loaderHtml = `<div style="text-align:center; padding: 40px; color: var(--text-muted);">Syncing dashboard...</div>`;
  injectContent(headerHtml + loaderHtml);

  try {
    // 🔔 Notifications
    let notifications = [];
    try { notifications = await getNotifications(); } catch(e) {}

    let notifHtml = notifications.length
      ? notifications.map(n => `
          <div style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center; gap: 10px;">
            <div style="background: #e0e7ff; color: #4f46e5; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">🔔</div>
            <div style="flex: 1;">
              <p style="font-size: 0.95rem;">${n.message}</p>
              <p style="font-size: 0.75rem; color: var(--text-muted);">${new Date(n.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        `).join("")
      : "<p style='padding: 20px; color: var(--text-muted);'>No recent notifications</p>";

    // 📅 Events
    let events = [];
    try { events = await getEvents(); } catch(e) {}

    let eventHtml = events.length
      ? events.map(e => `
          <div style="padding: 15px; border-bottom: 1px solid var(--border-color);">
            <h4 style="color: var(--primary-color);">${e.title}</h4>
            <div style="color: var(--text-muted); font-size: 0.85rem; margin-top: 5px;">📍 ${e.venue} | ⏱️ ${e.date} ${e.startTime}</div>
          </div>
        `).join("")
      : "<p style='padding: 20px; color: var(--text-muted);'>No upcoming events</p>";

    const html = `
      ${headerHtml}
      <div class="grid grid-cols-2">
        <div class="card fade-in" style="animation-delay: 0.1s;">
          <div class="card-header">
            <div class="card-title">Notifications</div>
          </div>
          <div>${notifHtml}</div>
        </div>

        <div class="card fade-in" style="animation-delay: 0.2s;">
          <div class="card-header">
            <div class="card-title">Campus Events</div>
            <a href="#events" style="font-size: 0.85rem;">View Calendar</a>
          </div>
          <div>${eventHtml}</div>
        </div>
      </div>
      
      ${role === 'admin' ? `
        <div class="card fade-in" style="margin-top: 20px; animation-delay: 0.3s; background: linear-gradient(to right, #4f46e5, #7c3aed); color: white;">
           <div style="display: flex; align-items: center; justify-content: space-between;">
             <div>
               <h3 style="font-family: 'Outfit', sans-serif;">System Administration</h3>
               <p style="margin-top: 5px; opacity: 0.9;">Manage user accounts, roles, and registration applications.</p>
             </div>
             <button onclick="window.location.hash = '#users'" class="btn" style="background: white; color: #4f46e5; font-weight: 600;">Go to User Management</button>
           </div>
        </div>
      ` : ''}

      <div class="grid grid-cols-2" style="margin-top: 20px; gap: 20px;">
        ${['faculty', 'estate', 'labtech', 'admin'].includes(role) ? `
        <div class="card fade-in" style="background: linear-gradient(135deg, #0284c7, #0ea5e9); color: white; margin-bottom: 0;">
           <h3>Quick Booking</h3>
           <p style="font-size: 0.9rem; opacity: 0.9;">Reserve halls or labs for your sessions.</p>
           <button onclick="window.location.hash = '#bookings'" class="btn" style="background: white; color: #0284c7; margin-top: 15px; font-weight: 600;">Manage Bookings</button>
        </div>
        ` : ''}
        ${['faculty', 'estate', 'labtech', 'admin', 'cr'].includes(role) ? `
        <div class="card fade-in" style="background: linear-gradient(135deg, #f59e0b, #fbbf24); color: white; margin-bottom: 0; ${!['faculty', 'estate', 'labtech', 'admin'].includes(role) ? 'grid-column: span 2;' : ''}">
           <h3>Issues & Feedback</h3>
           <p style="font-size: 0.9rem; opacity: 0.9;">Report maintenance or lab equipment issues.</p>
           <button onclick="window.location.hash = '#issues'" class="btn" style="background: white; color: #f59e0b; margin-top: 15px; font-weight: 600;">Report Issue</button>
        </div>
        ` : ''}
      </div>
    `;

    injectContent(html);

  } catch (err) {
    console.error("Dashboard error:", err);
    injectContent(headerHtml + '<p class="error-msg" style="display:block">Failed to load dashboard data.</p>');
  }
}