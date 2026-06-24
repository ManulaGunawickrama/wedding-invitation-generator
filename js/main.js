/**
   * Main Entry Point for Batch Wedding Invitation Generator
   */
document.addEventListener('DOMContentLoaded', () => {
  if (window.InvitationApp && window.InvitationApp.UiManager) {
    window.InvitationApp.UiManager.init();
    console.log("Invitation Generator Initialized Successfully.");
  } else {
    console.error("Failed to initialize: InvitationApp modules are missing.");
  }
});
