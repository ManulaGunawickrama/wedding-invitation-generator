// Initialize Namespace
window.InvitationApp = window.InvitationApp || {};

window.InvitationApp.ZipExporter = (function() {
  
  /**
   * Helper to create a safe, clean filename from index and text
   * @param {number} index - 0-based index
   * @param {string} text - Guest text
   * @returns {string} Safe PNG filename
   */
  function getSafeFilename(index, text) {
    const paddedIndex = String(index + 1).padStart(3, '0');
    // Keep only alphanumeric characters and spaces, then replace spaces with underscores
    let cleanText = text.trim()
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .replace(/\s+/g, '_');
    
    // Limit name length in filename
    if (cleanText.length > 30) {
      cleanText = cleanText.substring(0, 30);
    }
    
    return `Invitation_${paddedIndex}_${cleanText || 'Guest'}.png`;
  }

  /**
   * Batch renders images and packages them into a ZIP archive
   * @param {HTMLImageElement} templateImg - The card template image
   * @param {string[]} textList - Array of texts to render
   * @param {Object} renderOptions - Rendering parameters (fontFamily, fontSize, fontColor, alignment, yOffset)
   * @param {Object} callbacks - Status callbacks
   * @param {Function} callbacks.onProgress - Called with (currentIndex, totalCount, phase)
   * @param {Function} callbacks.onComplete - Called with (zipBlob)
   * @param {Function} callbacks.onError - Called with (error)
   */
  function exportBatch(templateImg, textList, renderOptions, callbacks) {
    const maxLimit = window.InvitationApp.Config.MAX_BATCH_LIMIT;
    // Slice list if it exceeds max limit
    const itemsToProcess = textList.slice(0, maxLimit);
    const totalCount = itemsToProcess.length;

    if (totalCount === 0) {
      callbacks.onError(new Error(window.InvitationApp.Config.STRINGS.noCSVWarning));
      return;
    }

    if (!window.JSZip) {
      callbacks.onError(new Error("JSZip library is not loaded. Cannot generate ZIP file."));
      return;
    }

    const zip = new window.JSZip();
    
    // Create hidden canvas for offscreen rendering
    const offscreenCanvas = document.createElement('canvas');
    const width = templateImg.naturalWidth || 800;
    const height = templateImg.naturalHeight || 1200;
    offscreenCanvas.width = width;
    offscreenCanvas.height = height;

    let currentIndex = 0;

    // Process items sequentially to avoid UI freezing and allow progress updates
    async function processNext() {
      if (currentIndex < totalCount) {
        try {
          const text = itemsToProcess[currentIndex];
          
          // Draw invitation card on the offscreen canvas
          window.InvitationApp.CanvasRenderer.draw(offscreenCanvas, templateImg, {
            text: text,
            fontFamily: renderOptions.fontFamily,
            fontSize: renderOptions.fontSize,
            fontColor: renderOptions.fontColor,
            alignment: renderOptions.alignment,
            xOffset: renderOptions.xOffset,
            yOffset: renderOptions.yOffset
          });

          // Convert canvas to Blob (PNG format for premium resolution)
          const blob = await new Promise((resolve, reject) => {
            offscreenCanvas.toBlob((b) => {
              if (b) resolve(b);
              else reject(new Error("Canvas conversion to blob failed."));
            }, 'image/png');
          });

          // Add file to ZIP
          const filename = getSafeFilename(currentIndex, text);
          zip.file(filename, blob);

          // Update progress
          currentIndex++;
          callbacks.onProgress(currentIndex, totalCount, 'rendering');

          // Yield thread and run next tick
          setTimeout(processNext, 10);
        } catch (err) {
          callbacks.onError(err);
        }
      } else {
        // Step 2: Generate zip file asynchronously
        callbacks.onProgress(totalCount, totalCount, 'compressing');
        
        zip.generateAsync({ type: 'blob' }, (metadata) => {
          // You could optionally report compression progress here: metadata.percent
        })
        .then((blob) => {
          callbacks.onComplete(blob);
        })
        .catch((err) => {
          callbacks.onError(err);
        });
      }
    }

    // Start batch process
    processNext();
  }

  return {
    exportBatch: exportBatch
  };
})();
