// Initialize Namespace
window.InvitationApp = window.InvitationApp || {};

window.InvitationApp.Config = {
  // Application Limits
  MAX_BATCH_LIMIT: 200,

  // Render Defaults
  DEFAULTS: {
    text: "John & Jane Doe",
    fontFamily: "Playfair Display",
    fontSize: 48,
    fontColor: "#c5a880", // Premium Gold
    alignment: "center",  // left, center, right
    xOffset: 50,          // 0 to 100 percentage
    yOffset: 50,          // 0 to 100 percentage
    templatePath: "assets/default_template.png"
  },

  // UI Strings & Errors
  STRINGS: {
    defaultFontPlaceholder: "e.g., Playfair Display, Great Vibes, Montserrat",
    unsupportedFontAlert: "Could not load font from Google Fonts. Reverting to default.",
    csvImportSuccess: "Successfully loaded {count} text items.",
    csvLimitWarning: "CSV file contains {count} items. Limiting export to the first 200 rows.",
    noCSVWarning: "Please upload a CSV file with text rows before exporting.",
    noTemplateWarning: "Please wait for template image to finish loading."
  }
};
