import { getIssues, createIssue, updateIssueStatus } from "./api";
import { injectContent } from "./layout";

export async function renderIssues() {
  const role = localStorage.getItem("userRole") || "faculty";
  
  let headerHtml = `
    <div class="page-header">
      <h2 class="page-title">Issues & Complaints</h2>
      ${['faculty', 'cr', 'labtech'].includes(role) ? '<button class="btn btn-primary" id="newIssueBtn">+ Report Issue</button>' : ''}
    </div>
  `;

  injectContent(headerHtml + '<div style="text-align:center; padding: 40px; color: var(--text-muted);">Loading issues...</div>');

  try {
    let issues = [];
    try { issues = await getIssues(); } catch(e) {}

    const renderIssueCards = (list) => {
      if(!list.length) return '<p style="color: var(--text-muted)">No issues found.</p>';
      
      return list.map(iss => {
        let statusBadge = '';
        if(iss.status === 'open') statusBadge = '<span class="badge badge-pending">Open</span>';
        else if(iss.status === 'in-progress') statusBadge = '<span class="badge badge-info">In Progress</span>';
        else statusBadge = '<span class="badge badge-approved">Resolved</span>';

        let actionBtns = '';
        if (role === 'estate' && iss.status !== 'resolved') {
          actionBtns = `
            <div style="display:flex; justify-content: flex-end; margin-top: 15px;">
              <select class="form-control status-select" data-id="${iss._id}" style="width: 150px; padding: 6px 10px; margin-right: 10px;">
                <option value="open" ${iss.status === 'open' ? 'selected' : ''}>Open</option>
                <option value="in-progress" ${iss.status === 'in-progress' ? 'selected' : ''}>In Progress</option>
                <option value="resolved" ${iss.status === 'resolved' ? 'selected' : ''}>Resolved</option>
              </select>
              <button class="btn btn-primary update-btn" data-id="${iss._id}">Update</button>
            </div>
          `;
        }

        return `
          <div class="card fade-in" style="margin-bottom: 15px;">
            <div class="card-header" style="margin-bottom:10px; padding-bottom:10px;">
              <div class="card-title">${iss.title || 'Issue'}</div>
              ${statusBadge}
            </div>
            <div style="font-size: 0.9rem; color: var(--text-muted);">
              <p>📍 Location: <b>${iss.locationName} (${iss.locationType})</b></p>
              <p>🏷️ Category: <b>${iss.category}</b> ${iss.assetNumber ? `| 🖥️ Asset: <b>${iss.assetNumber}</b>` : ''}</p>
              <p>📝 Description: <b>${iss.description}</b></p>
              ${iss.reportedBy ? `<p style="margin-top:5px;">👤 Reported by: <b>${iss.reportedBy.name || iss.reportedBy}</b></p>` : ''}
            </div>
            ${actionBtns}
          </div>
        `;
      }).join('');
    };

    const html = `
      ${headerHtml}
      
      <div class="grid grid-cols-1">
        <div>
          ${renderIssueCards(issues)}
        </div>
      </div>

      <!-- Report Issue Modal -->
      <div id="issueModal" style="display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 100; align-items: center; justify-content: center; backdrop-filter: blur(5px);">
        <div class="card fade-in" style="width: 100%; max-width: 500px;">
          <h3 style="margin-bottom: 20px;">Report an Issue</h3>
          
          <div class="form-group">
             <label>Location Type</label>
             <select id="issLocType" class="form-control">
               <option value="classroom">Classroom</option>
               <option value="hall">Hall</option>
               <option value="lab">Lab</option>
               <option value="corridor">Corridor</option>
               <option value="stairs">Stairs</option>
               <option value="other">Other</option>
             </select>
          </div>
          
          <div class="form-group">
             <label>Location Name (e.g., Room 101)</label>
             <input type="text" id="issLocName" class="form-control" placeholder="e.g. Room 101" />
          </div>

          <div class="form-group">
             <label>Category</label>
             <select id="issCat" class="form-control">
               <option value="lights">Lights</option>
               <option value="fans">Fans</option>
               <option value="projector">Projector</option>
               <option value="smart-board">Smart Board</option>
               <option value="internet">Internet</option>
               <option value="computer">Computer</option>
               <option value="machine">Lab Machine</option>
               <option value="other">Other</option>
             </select>
          </div>

          <div class="form-group">
             <label>Asset Number (Optional)</label>
             <input type="text" id="issAsset" class="form-control" placeholder="e.g. PC-12" />
          </div>

          <div class="form-group">
             <label>Description</label>
             <textarea id="issDesc" class="form-control" placeholder="Describe the problem..."></textarea>
          </div>
          
          <div style="display:flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button class="btn btn-secondary" id="closeIssModal">Cancel</button>
            <button class="btn btn-primary" id="saveIssBtn">Submit Report</button>
          </div>
        </div>
      </div>
    `;

    injectContent(html);

    // Modal Logic for reporting
    const modal = document.getElementById("issueModal");
    const newBtn = document.getElementById("newIssueBtn");
    
    if (newBtn && modal) {
      newBtn.onclick = () => { modal.style.display = "flex"; };
      document.getElementById("closeIssModal").onclick = () => { modal.style.display = "none"; };
      
      document.getElementById("saveIssBtn").onclick = async () => {
        const locationType = document.getElementById("issLocType").value;
        const locationName = document.getElementById("issLocName").value;
        const category = document.getElementById("issCat").value;
        const assetNumber = document.getElementById("issAsset").value;
        const description = document.getElementById("issDesc").value;

        if(!locationName || !description) return alert("Fill all required fields");

        try {
          await createIssue({ locationType, locationName, category, assetNumber, description });
          modal.style.display = "none";
          renderIssues();
        } catch(e) {
          console.error(e);
          alert("Failed to submit issue");
        }
      };
    }

    // Estate Office Status Update Logic
    if (role === 'estate') {
      document.querySelectorAll('.update-btn').forEach(btn => {
        btn.onclick = async (e) => {
          const id = e.target.getAttribute('data-id');
          const select = document.querySelector(`select[data-id="${id}"]`);
          const newStatus = select.value;
          
          try {
            await updateIssueStatus(id, newStatus);
            // Updating status offline -> trigger UI redraw
            renderIssues();
          } catch(err) {
            alert("Update failed");
          }
        };
      });
    }

  } catch (err) {
    injectContent(headerHtml + '<p class="error-msg" style="display:block">Failed to load issues data.</p>');
  }
}
