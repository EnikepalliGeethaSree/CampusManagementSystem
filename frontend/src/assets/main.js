import "./styles.css";
import { renderLogin } from "./login";
import { renderDashboard } from "./dashboard";

function router() {
  const hash = window.location.hash;

  if (hash === "#dashboard") {
    renderDashboard();
  } else {
    renderLogin();
  }
}

window.addEventListener("load", router);
window.addEventListener("hashchange", router);