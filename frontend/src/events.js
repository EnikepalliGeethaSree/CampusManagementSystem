import { getEvents, getCompletedEvents, createEvent } from "./api";
import { injectContent } from "./layout";

export async function renderEvents() {
  const role = localStorage.getItem("userRole") || "faculty";
  
  let headerHtml = `
    <div class="page-header">
      <h2 class="page-title">Campus Events</h2>
      ${role === 'admin' ? '<button class="btn btn-primary" id="addEventBtn">+ Add Event</button>' : ''}
    </div>
  `;

  injectContent(headerHtml + '<div style="text-align:center; padding: 40px; color: var(--text-muted);">Loading events...</div>');

  try {
    const upcoming = await getEvents().catch(() => []);
    const completed = await getCompletedEvents().catch(() => []);

    const upcomingHtml = upcoming.length ? upcoming.map(e => `
      <div class="card">
        <h3 style="color: var(--primary-color); margin-bottom: 5px;">${e.title}</h3>
        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 10px;">📍 ${e.venue}</p>
        <div style="background: var(--bg-color); padding: 10px; border-radius: var(--radius-md); font-size: 0.85rem; font-weight: 500;">
          ⏱️ ${e.date} | ${e.startTime} - ${e.endTime}
        </div>
      </div>
    `).join('') : '<p style="color: var(--text-muted)">No upcoming events scheduled.</p>';

    const completedHtml = completed.length ? completed.map(e => `
      <div class="card" style="opacity: 0.8;">
        <h3 style="color: var(--text-muted); margin-bottom: 5px;">✅ ${e.title}</h3>
        <div style="font-size: 0.85rem;">Date: ${e.date}</div>
      </div>
    `).join('') : '<p style="color: var(--text-muted)">No completed events found.</p>';

    const html = `
      ${headerHtml}
      
      <div class="grid grid-cols-2">
        <div class="fade-in" style="animation-delay: 0.1s;">
          <h3 style="margin-bottom: 15px;">Upcoming Events</h3>
          <div style="display:flex; flex-direction:column; gap:15px;">
            ${upcomingHtml}
          </div>
        </div>
        
        <div class="fade-in" style="animation-delay: 0.2s;">
          <h3 style="margin-bottom: 15px;">Completed Events</h3>
          <div style="display:flex; flex-direction:column; gap:15px;">
            ${completedHtml}
          </div>
        </div>
      </div>

      <!-- Add Event Modal (Hidden by default) -->
      <div id="eventModal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 100; align-items: center; justify-content: center; backdrop-filter: blur(5px);">
        <div class="card fade-in" style="width: 100%; max-width: 500px;">
          <h3 style="margin-bottom: 20px;">Create New Event</h3>
          <div class="form-group">
             <label>Title</label>
             <input type="text" id="evTitle" class="form-control" />
          </div>
          <div class="form-group">
             <label>Venue</label>
             <input type="text" id="evVenue" class="form-control" />
          </div>
          <div class="grid grid-cols-2" style="gap:10px;">
             <div class="form-group">
               <label>Date</label>
               <input type="date" id="evDate" class="form-control" />
             </div>
             <div class="form-group">
               <label>Start Time</label>
               <input type="time" id="evStart" class="form-control" />
             </div>
          </div>
          <div style="display:flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button class="btn btn-secondary" id="closeEvModal">Cancel</button>
            <button class="btn btn-primary" id="saveEvBtn">Submit</button>
          </div>
        </div>
      </div>
    `;

    injectContent(html);

    if (role === 'admin') {
      const modal = document.getElementById("eventModal");
      document.getElementById("addEventBtn").onclick = () => {
        modal.style.display = "flex";
      };
      document.getElementById("closeEvModal").onclick = () => {
        modal.style.display = "none";
      };
      document.getElementById("saveEvBtn").onclick = async () => {
        const title = document.getElementById("evTitle").value;
        const venue = document.getElementById("evVenue").value;
        const date = document.getElementById("evDate").value;
        const start = document.getElementById("evStart").value;
        
        if(!title || !venue || !date || !start) {
          alert("Fill all required fields");
          return;
        }

        try {
          await createEvent({ title, venue, date, startTime: start, endTime: start });
          modal.style.display = "none";
          // Reload
          renderEvents();
        } catch(e) {
          console.error("Create event failed", e);
          alert("Failed to create event. Is backend running?");
        }
      };
    }

  } catch (err) {
    injectContent(headerHtml + '<p class="error-msg" style="display:block">Failed to load events data.</p>');
  }
}
