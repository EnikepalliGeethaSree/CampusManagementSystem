import "./styles.css";
import { renderHome } from "./home.js";
import { renderLogin } from "./login";
import { renderRegister } from "./register.js";
import { renderForgotPassword } from "./forgotPassword.js";
import { renderDashboard } from "./dashboard";
import { renderLayout } from "./layout";
import { renderUserManagement } from "./userManagement.js";
import { renderBookings } from "./bookings.js";
import { renderIssues } from "./issues.js";
import { renderEvents } from "./events.js";
import { socketService } from "./socket";

async function router() {
  const hash = window.location.hash.split('?')[0]; // Ignore query params for routing
  const root = document.getElementById("app");
  
  const token = localStorage.getItem("token");

  // Authentication Guard
  if (!token) {
    if (hash === "#register") {
      renderRegister();
      return;
    }
    if (hash === "#login") {
      renderLogin();
      return;
    }
    if (hash === "#forgot-password") {
      renderForgotPassword();
      return;
    }
    // Default to Home (Designation Selection)
    window.location.hash = "#home";
    renderHome();
    return;
  }

  // Connect socket if authenticated
  socketService.connect();

  // Simple router
  switch (hash) {
    case "#dashboard":
    case "":
      renderLayout('<div id="module-content">Loading Dashboard...</div>', 'dashboard');
      await renderDashboard();
      break;
      
    case "#users":
      renderLayout('<div id="module-content">Loading User Database...</div>', 'users');
      await renderUserManagement();
      break;

    case "#bookings":
      renderLayout('<div id="module-content">Loading Schedule...</div>', 'bookings');
      await renderBookings();
      break;
      
    case "#issues":
      renderLayout('<div id="module-content">Loading Issues...</div>', 'issues');
      await renderIssues();
      break;

    case "#events":
      renderLayout('<div id="module-content">Loading Events...</div>', 'events');
      await renderEvents();
      break;

    default:
      // If logged in and hitting login/register/home, go to dashboard
      if (["#login", "#register", "#home"].includes(hash)) {
        window.location.hash = "#dashboard";
      } else {
        renderLayout('<div class="page-header"><h2 class="page-title">Page not found</h2></div>', '');
      }
      break;
  }
}

window.addEventListener("load", router);
window.addEventListener("hashchange", router);