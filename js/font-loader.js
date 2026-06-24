// Initialize Namespace
window.InvitationApp = window.InvitationApp || {};

window.InvitationApp.FontLoader = (function() {
  const loadedFonts = new Set(["sans-serif", "serif", "monospace"]);
  const linkElements = {};

  /**
   * Helper to format font name for Google Fonts URL
   */
  function formatFontFamilyForUrl(fontName) {
    return fontName.trim().replace(/\s+/g, '+');
  }

  /**
   * Dynamically loads a font from the Google Fonts API
   * @param {string} fontFamilyName - Name of the font (e.g. "Great Vibes")
   * @returns {Promise<boolean>} Resolves to true if font loaded successfully, false otherwise
   */
  async function loadGoogleFont(fontFamilyName) {
    const cleanFontName = fontFamilyName.trim();
    if (!cleanFontName) return false;

    // If already verified as loaded, resolve immediately
    if (loadedFonts.has(cleanFontName)) {
      return true;
    }

    // Generate link ID
    const linkId = `gfont-${cleanFontName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    // 1. Create and inject link if it doesn't exist, and wait for stylesheet to load
    if (!linkElements[linkId]) {
      const urlFontName = formatFontFamilyForUrl(cleanFontName);
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${urlFontName}:wght@400;700&display=swap`;
      
      const stylesheetLoadPromise = new Promise((resolve, reject) => {
        link.onload = () => resolve(true);
        link.onerror = () => reject(new Error(`Stylesheet load failed for ${cleanFontName}`));
      });
      
      document.head.appendChild(link);
      linkElements[linkId] = link;
      
      try {
        // Wait for stylesheet load or 4 second timeout
        await Promise.race([
          stylesheetLoadPromise,
          new Promise((_, reject) => setTimeout(() => reject(new Error('Stylesheet timeout')), 4000))
        ]);
      } catch (err) {
        console.warn(`Failed loading stylesheet for "${cleanFontName}":`, err);
        link.remove();
        delete linkElements[linkId];
        return false;
      }
    }

    // 2. Wait for the font file to load using Font Loading API
    const fontSpec = `12px "${cleanFontName}"`;
    try {
      // Load specific font specification
      await document.fonts.load(fontSpec);
      
      // Wait for all document font loads to settle
      await document.fonts.ready;
      
      // Confirm availability
      const isLoaded = document.fonts.check(fontSpec);
      if (isLoaded) {
        loadedFonts.add(cleanFontName);
        // Brief timeout to ensure browser graphics pipeline updates
        await new Promise(resolve => setTimeout(resolve, 50));
        return true;
      }
      return false;
    } catch (error) {
      console.warn(`Failed to load Google Font "${cleanFontName}":`, error);
      if (linkElements[linkId]) {
        linkElements[linkId].remove();
        delete linkElements[linkId];
      }
      return false;
    }
  }

  return {
    load: loadGoogleFont,
    isLoaded: (font) => loadedFonts.has(font)
  };
})();
