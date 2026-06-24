// Initialize Namespace
window.InvitationApp = window.InvitationApp || {};

window.InvitationApp.CanvasRenderer = (function() {
  
  /**
   * Helper to wrap text into lines based on maximum width
   * @param {CanvasRenderingContext2D} ctx - Canvas 2D context
   * @param {string} text - Text to wrap
   * @param {number} maxWidth - Maximum width in pixels
   * @returns {string[]} array of lines
   */
  function wrapText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let currentLine = words[0] || "";

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine + " " + word;
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxWidth && currentLine !== "") {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return lines;
  }

  /**
   * Main render function that draws the template and wraps/overlays text
   * @param {HTMLCanvasElement} canvas - The canvas to draw on
   * @param {HTMLImageElement} templateImg - The loaded template image
   * @param {Object} options - Custom rendering options
   * @param {string} options.text - The text to write
   * @param {string} options.fontFamily - Google Font name
   * @param {number} options.fontSize - Font size in pixels
   * @param {string} options.fontColor - Hex/RGB/RGBA color string
   * @param {string} options.alignment - 'left' | 'center' | 'right'
   * @param {number} options.yOffset - Vertical offset percentage (0 to 100)
   */
  function draw(canvas, templateImg, options) {
    if (!canvas || !templateImg) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Establish internal canvas dimensions matching the template image natural size.
    // This guarantees that downloading the canvas results in a high-quality export.
    const width = templateImg.naturalWidth || 800;
    const height = templateImg.naturalHeight || 1200;
    
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    // 2. Clear canvas & Draw background template image
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(templateImg, 0, 0, width, height);

    // 3. Configure text styling
    const text = options.text || "";
    if (!text.trim()) return;

    // Apply font size and family
    ctx.font = `${options.fontSize}px "${options.fontFamily}", serif`;
    ctx.fillStyle = options.fontColor;
    ctx.textBaseline = 'middle';

    // 4. Calculate horizontal coordinate and max wrapping width dynamically
    const xPct = (options.xOffset !== undefined) ? options.xOffset : 50;
    const xCoord = width * (xPct / 100);
    const padding = width * 0.05; // 5% safety margin padding
    let maxWidth;
    
    if (options.alignment === 'left') {
      ctx.textAlign = 'left';
      maxWidth = Math.max(100, (width - xCoord) - padding);
    } else if (options.alignment === 'right') {
      ctx.textAlign = 'right';
      maxWidth = Math.max(100, xCoord - padding);
    } else {
      ctx.textAlign = 'center';
      const maxHalfWidth = Math.min(xCoord, width - xCoord);
      maxWidth = Math.max(100, (maxHalfWidth * 2) - (padding * 2));
    }

    // 5. Wrap text into lines based on computed maxWidth
    const lines = wrapText(ctx, text, maxWidth);
    
    // 6. Line height calculations
    const lineSpacing = 1.35;
    const lineHeight = options.fontSize * lineSpacing;
    const totalTextHeight = (lines.length - 1) * lineHeight;

    // 7. Calculate vertical coordinates
    const yCenter = height * (options.yOffset / 100);
    const startY = yCenter - (totalTextHeight / 2);

    // 7. Draw each line
    for (let i = 0; i < lines.length; i++) {
      const lineY = startY + (i * lineHeight);
      ctx.fillText(lines[i], xCoord, lineY);
    }
  }

  return {
    draw: draw
  };
})();
