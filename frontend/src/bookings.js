import { 
  getBookings, getHalls, createBooking,
  getLabs, createLabBooking, getLabBookings,
  updateBookingStatus, updateLabBookingStatus
} from "./api";
import { injectContent } from "./layout";

export async function renderBookings() {
  const role = localStorage.getItem("userRole") || "faculty";
  const headerHtml = `
    <div class="page-header">
      <h2 class="page-title">Hall & Lab Bookings</h2>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-primary" id="new-hall-booking-btn">Book a Hall</button>
        <button class="btn btn-outline-primary" id="new-lab-booking-btn">Book a Lab</button>
      </div>
    </div>
  `;

  injectContent(headerHtml + `<div style="text-align:center; padding: 40px; color: var(--text-muted);">Fetching schedule...</div>`);

  try {
    const [hallBookings, labBookings, halls, labs] = await Promise.all([
      getBookings(), 
      getLabBookings(),
      getHalls(),
      getLabs()
    ]);
    
    const html = `
      ${headerHtml}
      
      <div class="grid grid-cols-2">
        <div class="card fade-in">
          <div class="card-header"><div class="card-title">Hall Schedule</div></div>
          <div>
            ${renderBookingList(hallBookings, 'hall', role)}
          </div>
        </div>

        <div class="card fade-in" style="animation-delay: 0.1s;">
          <div class="card-header"><div class="card-title">Lab Schedule</div></div>
          <div>
            ${renderBookingList(labBookings, 'lab', role)}
          </div>
        </div>
      </div>

      <div class="card fade-in" style="margin-top: 20px; animation-delay: 0.2s;">
        <div class="card-header"><div class="card-title">Resource Availability Status</div></div>
        <div style="padding: 20px;">
          <h4 style="margin-bottom: 15px; color: var(--primary-color); display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.2rem;">🏛️</span> Auditorium & Halls
          </h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 15px; margin-bottom: 30px;">
             ${halls.map(r => `
               <div style="border: 1px solid var(--border-color); border-radius: 12px; padding: 15px; text-align: center; background: var(--surface-color); transition: transform 0.2s;">
                 <h5 style="margin-bottom: 5px;">${r.name}</h5>
                 <div class="status-indicator">
                   <span class="status-dot ${isResourceBusy(r, hallBookings) ? 'engaged' : 'available'}"></span>
                   <span style="color: ${isResourceBusy(r, hallBookings) ? '#ef4444' : '#10b981'};">
                     ${isResourceBusy(r, hallBookings) ? 'Engaged' : 'Available'}
                   </span>
                 </div>
               </div>
             `).join("")}
          </div>

          <h4 style="margin-bottom: 15px; color: var(--secondary-color); display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 1.2rem;">🔬</span> Specialized Labs
          </h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 15px;">
             ${labs.map(r => `
               <div style="border: 1px solid var(--border-color); border-radius: 12px; padding: 15px; text-align: center; background: var(--surface-color); transition: transform 0.2s;">
                 <h5 style="margin-bottom: 5px;">${r.name}</h5>
                 <div class="status-indicator">
                   <span class="status-dot ${isResourceBusy(r, labBookings) ? 'engaged' : 'available'}"></span>
                   <span style="color: ${isResourceBusy(r, labBookings) ? '#ef4444' : '#10b981'};">
                     ${isResourceBusy(r, labBookings) ? 'Engaged' : 'Available'}
                   </span>
                 </div>
               </div>
             `).join("")}
          </div>
        </div>
      </div>

      <div id="booking-modal-container"></div>
    `;

    injectContent(html);

    document.getElementById("new-hall-booking-btn").onclick = () => openBookingModal('hall', halls);
    document.getElementById("new-lab-booking-btn").onclick = () => openBookingModal('lab', labs);

    // Dynamic event delegation for approval/rejection
    document.querySelectorAll(".approve-booking-btn").forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.id;
        const type = btn.dataset.type;
        try {
          if (type === 'hall') await updateBookingStatus(id, 'approved');
          else await updateLabBookingStatus(id, 'approved');
          renderBookings();
        } catch (e) { alert(e.message); }
      };
    });

    document.querySelectorAll(".reject-booking-btn").forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.id;
        const type = btn.dataset.type;
        try {
          if (type === 'hall') await updateBookingStatus(id, 'rejected');
          else await updateLabBookingStatus(id, 'rejected');
          renderBookings();
        } catch (e) { alert(e.message); }
      };
    });

  } catch (err) {
    console.error(err);
    injectContent(headerHtml + `<p class="error-msg" style="display:block">Error loading bookings: ${err.message}</p>`);
  }
}

function renderBookingList(bookings, type, role) {
  if (!bookings.length) return `<p style='padding: 20px; color: var(--text-muted);'>No ${type} bookings found.</p>`;
  
  return bookings.map(b => {
    const canApprove = (type === 'hall' && (role === 'estate' || role === 'admin')) || 
                        (type === 'lab' && (role === 'lab' || role === 'admin'));
    
    return `
    <div style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h4 style="color: var(--primary-color);">${b.hall?.name || b.lab?.name || 'Resource'}</h4>
        <p style="font-size: 0.85rem; color: var(--text-muted);">${b.date} | ${b.startTime} - ${b.endTime}</p>
        <p style="font-size: 0.7rem; color: var(--text-muted);">Purpose: ${b.purpose} | By: ${b.faculty?.name || 'Unknown'}</p>
        
        ${canApprove && b.status === 'pending' ? `
          <div style="margin-top: 10px; display: flex; gap: 8px;">
            <button class="btn btn-sm btn-success approve-booking-btn" data-id="${b._id}" data-type="${type}">Approve</button>
            <button class="btn btn-sm btn-outline-danger reject-booking-btn" data-id="${b._id}" data-type="${type}">Reject</button>
          </div>
        ` : ''}
      </div>
      <span class="badge ${b.status === 'approved' ? 'badge-success' : b.status === 'rejected' ? 'badge-danger' : 'badge-info'}">
        ${b.status.toUpperCase()}
      </span>
    </div>
  `; }).join("");
}

function isResourceBusy(resource, allBookings) {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = now.getHours() * 60 + now.getMinutes();

  return allBookings.some(b => {
    if ((b.hall?._id === resource._id || b.lab?._id === resource._id) && b.date === today && b.status === 'approved') {
      const [startH, startM] = b.startTime.split(':').map(Number);
      const [endH, endM] = b.endTime.split(':').map(Number);
      const startTotal = startH * 60 + startM;
      const endTotal = endH * 60 + endM;
      return currentTime >= startTotal && currentTime <= endTotal;
    }
    return false;
  });
}

function openBookingModal(type, resources) {
  const modal = document.getElementById("booking-modal-container");
  modal.innerHTML = `
    <div class="modal-overlay">
      <div class="modal-content fade-in">
        <h3>New ${type.charAt(0).toUpperCase() + type.slice(1)} Booking</h3>
        <div style="display: flex; flex-direction: column; gap: 15px; margin: 20px 0;">
          <div class="form-group">
            <label>Select ${type}</label>
            <select class="form-control" id="book-resource-id">
              ${resources.map(r => `<option value="${r._id}">${r.name}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>Date</label>
            <input type="date" class="form-control" id="book-date" value="${new Date().toISOString().split('T')[0]}" />
          </div>
          <div style="display:flex; gap:10px;">
            <div class="form-group" style="flex:1">
              <label>Start Time</label>
              <input type="time" class="form-control" id="book-start" value="09:00" />
            </div>
            <div class="form-group" style="flex:1">
              <label>End Time</label>
              <input type="time" class="form-control" id="book-end" value="10:00" />
            </div>
          </div>
          <div class="form-group">
            <label>Purpose</label>
            <input type="text" class="form-control" id="book-purpose" placeholder="e.g. Guest Lecture" />
          </div>
        </div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-primary" id="submit-booking-btn" style="flex: 1;">Submit Request</button>
          <button class="btn btn-outline-secondary" onclick="document.getElementById('booking-modal-container').innerHTML = ''">Cancel</button>
        </div>
        <p id="book-error" class="error-msg" style="margin-top:10px;"></p>
      </div>
    </div>
  `;

  document.getElementById("submit-booking-btn").onclick = async () => {
    const data = {
      [type === 'hall' ? 'hallId' : 'labId']: document.getElementById("book-resource-id").value,
      date: document.getElementById("book-date").value,
      startTime: document.getElementById("book-start").value,
      endTime: document.getElementById("book-end").value,
      purpose: document.getElementById("book-purpose").value
    };

    if (!data.purpose) {
       document.getElementById("book-error").style.display = "block";
       document.getElementById("book-error").innerText = "Please provide a purpose.";
       return;
    }

    try {
      const res = type === 'hall' ? await createBooking(data) : await createLabBooking(data);
      if (res.message) {
        modal.innerHTML = '';
        renderBookings();
      }
    } catch (e) {
      document.getElementById("book-error").style.display = "block";
      document.getElementById("book-error").innerText = e.message || "Booking failed";
    }
  };
}
