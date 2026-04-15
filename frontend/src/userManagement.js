import { 
  getPendingRegistrations, 
  getApprovedUsers, 
  getRejectedUsers,
  approveRegistration, 
  rejectRegistration,
  updateUserDetails,
  deleteUser
} from "./api";
import { injectContent } from "./layout";

export async function renderUserManagement() {
  const role = localStorage.getItem("userRole");
  if (role !== 'admin') {
    window.location.hash = "#dashboard";
    return;
  }

  const headerHtml = `
    <div class="page-header">
      <h2 class="page-title">User Management</h2>
    </div>
  `;

  injectContent(headerHtml + `<div style="text-align:center; padding: 40px; color: var(--text-muted);">Syncing user database...</div>`);

  try {
    const pending = await getPendingRegistrations();
    const approved = await getApprovedUsers();
    const rejected = await getRejectedUsers();

    const html = `
      ${headerHtml}
      <div class="tabs">
        <button class="tab-btn active" id="tab-pending">Pending Application (${pending.length})</button>
        <button class="tab-btn" id="tab-approved">Approved Users (${approved.length})</button>
        <button class="tab-btn" id="tab-rejected">Rejected List (${rejected.length})</button>
      </div>

      <div id="user-view-container">
        ${renderPendingTable(pending)}
      </div>

      <div id="modal-container"></div>
    `;

    injectContent(html);

    document.getElementById("tab-pending").onclick = () => switchTab("pending", pending, approved, rejected);
    document.getElementById("tab-approved").onclick = () => switchTab("approved", pending, approved, rejected);
    document.getElementById("tab-rejected").onclick = () => switchTab("rejected", pending, approved, rejected);

    attachActionListeners(pending, approved, rejected);

  } catch (err) {
    console.error(err);
    injectContent(headerHtml + `<p class="error-msg" style="display:block">Failed to load user management data.</p>`);
  }
}

function switchTab(type, pending, approved, rejected) {
  const container = document.getElementById("user-view-container");
  const tabs = ["tab-pending", "tab-approved", "tab-rejected"];
  tabs.forEach(t => document.getElementById(t).classList.remove("active"));
  document.getElementById(`tab-${type}`).classList.add("active");

  if (type === "pending") container.innerHTML = renderPendingTable(pending);
  else if (type === "approved") container.innerHTML = renderApprovedTable(approved);
  else container.innerHTML = renderRejectedTable(rejected);
  
  attachActionListeners(pending, approved, rejected);
}

function renderPendingTable(users) {
  if (!users.length) return `<div class="card" style="padding: 40px; text-align: center; color: var(--text-muted);">No pending applications.</div>`;
  return `
    <div class="card fade-in">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="text-align: left; border-bottom: 1px solid var(--border-color);">
            <th style="padding: 15px;">Full Name</th>
            <th style="padding: 15px;">Email</th>
            <th style="padding: 15px;">Role</th>
            <th style="padding: 15px; text-align: right;">Action</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr style="border-bottom: 1px solid var(--border-color);">
              <td style="padding: 15px; font-weight: 500;">${u.name}</td>
              <td style="padding: 15px; color: var(--text-muted);">${u.email}</td>
              <td style="padding: 15px;"><span class="badge badge-info">${u.role.toUpperCase()}</span></td>
              <td style="padding: 15px; text-align: right;">
                <button class="btn btn-outline-primary view-app-btn" data-id="${u._id}">Review</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderApprovedTable(users) {
  if (!users.length) return `<div class="card" style="padding: 40px; text-align: center; color: var(--text-muted);">No approved users.</div>`;
  return `
    <div class="card fade-in">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="text-align: left; border-bottom: 1px solid var(--border-color);">
            <th style="padding: 15px;">Username</th>
            <th style="padding: 15px;">Name</th>
            <th style="padding: 15px;">Role</th>
            <th style="padding: 15px; text-align: right;">Action</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr style="border-bottom: 1px solid var(--border-color);">
              <td style="padding: 15px; font-weight: 600; color: var(--primary-color);">${u.username}</td>
              <td style="padding: 15px;">${u.name}</td>
              <td style="padding: 15px;"><span class="badge badge-success">${u.role.toUpperCase()}</span></td>
              <td style="padding: 15px; text-align: right;">
                <button class="btn btn-outline-info edit-user-btn" data-id="${u._id}">Edit</button>
                <button class="btn btn-outline-danger delete-user-btn" data-id="${u._id}" style="margin-left:5px">Delete</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderRejectedTable(users) {
  if (!users.length) return `<div class="card" style="padding: 40px; text-align: center; color: var(--text-muted);">No rejected applications.</div>`;
  return `
    <div class="card fade-in">
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="text-align: left; border-bottom: 1px solid var(--border-color);">
            <th style="padding: 15px;">Name</th>
            <th style="padding: 15px;">Email</th>
            <th style="padding: 15px;">Rejection Date</th>
            <th style="padding: 15px; text-align: right;">Action</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr style="border-bottom: 1px solid var(--border-color);">
              <td style="padding: 15px;">${u.name}</td>
              <td style="padding: 15px;">${u.email}</td>
              <td style="padding: 15px; color: var(--accent-color);">${new Date(u.updatedAt).toLocaleDateString()}</td>
              <td style="padding: 15px; text-align: right;">
                <button class="btn btn-outline-primary approve-btn" data-id="${u._id}">Re-consider</button>
                <button class="btn btn-outline-danger delete-user-btn" data-id="${u._id}" style="margin-left:5px">Permanent Wipe</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function attachActionListeners(pending, approved, rejected) {
  document.querySelectorAll(".view-app-btn").forEach(btn => {
    btn.onclick = () => openApplicationModal(pending.find(x => x._id === btn.getAttribute("data-id")));
  });

  document.querySelectorAll(".edit-user-btn").forEach(btn => {
    btn.onclick = () => openEditModal(approved.find(x => x._id === btn.getAttribute("data-id")));
  });

  document.querySelectorAll(".approve-btn").forEach(btn => {
    btn.onclick = async () => {
      const id = btn.getAttribute("data-id");
      try { await approveRegistration(id); renderUserManagement(); } catch(e) { alert("Action failed"); }
    };
  });

  document.querySelectorAll(".delete-user-btn").forEach(btn => {
    btn.onclick = async () => {
      if (!confirm("Are you sure? This action is permanent.")) return;
      const id = btn.getAttribute("data-id");
      try { await deleteUser(id); renderUserManagement(); } catch(e) { alert("Action failed"); }
    };
  });
}

function openApplicationModal(u) {
  const modal = document.getElementById("modal-container");
  modal.innerHTML = `
    <div class="modal-overlay">
      <div class="modal-content fade-in">
        <h3>Application Details</h3>
        <div style="margin: 20px 0;">
           <p><strong>Name:</strong> ${u.name}</p>
           <p><strong>Email:</strong> ${u.email}</p>
           <p><strong>Role:</strong> ${u.role}</p>
        </div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-primary" id="final-approve-btn" style="flex: 1;">Approve</button>
          <button class="btn btn-outline-danger" id="final-reject-btn">Reject Application</button>
          <button class="btn btn-outline-secondary" onclick="document.getElementById('modal-container').innerHTML = ''">Close</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("final-approve-btn").onclick = async () => {
    try { await approveRegistration(u._id); modal.innerHTML = ''; renderUserManagement(); } catch(e) { alert("Approval failed"); }
  };

  document.getElementById("final-reject-btn").onclick = async () => {
    try { await rejectRegistration(u._id); modal.innerHTML = ''; renderUserManagement(); } catch(e) { alert("Rejection failed"); }
  };
}

function openEditModal(u) {
  const modal = document.getElementById("modal-container");
  modal.innerHTML = `
    <div class="modal-overlay">
      <div class="modal-content fade-in">
        <h3>Edit Account</h3>
        <div style="margin: 20px 0;">
           <div class="form-group"><label>Full Name</label><input class="form-control" id="edit-name" value="${u.name}" /></div>
           <div class="form-group"><label>Username</label><input class="form-control" id="edit-username" value="${u.username}" /></div>
        </div>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-primary" id="save-user-btn" style="flex: 1;">Save</button>
          <button class="btn btn-outline-secondary" onclick="document.getElementById('modal-container').innerHTML = ''">Cancel</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("save-user-btn").onclick = async () => {
    const data = { name: document.getElementById("edit-name").value, username: document.getElementById("edit-username").value };
    try { await updateUserDetails(u._id, data); modal.innerHTML = ''; renderUserManagement(); } catch(e) { alert("Save failed"); }
  };
}
