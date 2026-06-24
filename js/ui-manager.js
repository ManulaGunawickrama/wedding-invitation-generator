// Initialize Namespace
window.InvitationApp = window.InvitationApp || {};

window.InvitationApp.UiManager = (function() {
  
  // Application State
  const state = {
    textList: [window.InvitationApp.Config.DEFAULTS.text],
    currentIndex: 0,
    alignment: window.InvitationApp.Config.DEFAULTS.alignment,
    fontFamily: window.InvitationApp.Config.DEFAULTS.fontFamily,
    fontSize: window.InvitationApp.Config.DEFAULTS.fontSize,
    fontColor: window.InvitationApp.Config.DEFAULTS.fontColor,
    xOffset: window.InvitationApp.Config.DEFAULTS.xOffset,
    yOffset: window.InvitationApp.Config.DEFAULTS.yOffset,
    templateImg: null,
    isTemplateLoaded: false,
    isExporting: false
  };

  // DOM Elements cache
  let el = {};

  /**
   * Cache DOM element selections
   */
  function cacheElements() {
    el = {
      canvas: document.getElementById('preview-canvas'),
      
      // File Uploads
      templateUpload: document.getElementById('template-upload'),
      templateDropzone: document.getElementById('template-dropzone'),
      templateName: document.getElementById('template-file-name'),
      csvUpload: document.getElementById('csv-upload'),
      csvDropzone: document.getElementById('csv-dropzone'),
      csvName: document.getElementById('csv-file-name'),
      
      // Styling Controls
      alignLeft: document.getElementById('align-left'),
      alignCenter: document.getElementById('align-center'),
      alignRight: document.getElementById('align-right'),
      
      fontFamilyInput: document.getElementById('font-family-input'),
      fontLoaderSpinner: document.getElementById('font-loader-spinner'),
      fontStatusMsg: document.getElementById('font-status-msg'),
      
      fontSizeRange: document.getElementById('font-size-range'),
      fontSizeVal: document.getElementById('font-size-val'),
      
      fontColorInput: document.getElementById('font-color-input'),
      fontColorHex: document.getElementById('font-color-hex'),
      
      xOffsetRange: document.getElementById('x-offset-range'),
      xOffsetVal: document.getElementById('x-offset-val'),
      btnXOffsetMinus: document.getElementById('btn-x-minus'),
      btnXOffsetPlus: document.getElementById('btn-x-plus'),
      
      yOffsetRange: document.getElementById('y-offset-range'),
      yOffsetVal: document.getElementById('y-offset-val'),
      btnYOffsetMinus: document.getElementById('btn-y-minus'),
      btnYOffsetPlus: document.getElementById('btn-y-plus'),
      
      // Navigation
      btnPrev: document.getElementById('btn-prev'),
      btnNext: document.getElementById('btn-next'),
      navStatus: document.getElementById('nav-status'),
      textSelect: document.getElementById('text-select'),
      
      // Action Buttons
      btnDownloadSingle: document.getElementById('btn-download-single'),
      btnExportZip: document.getElementById('btn-export-zip'),
      
      // Progress UI
      progressPanel: document.getElementById('export-progress-panel'),
      progressBar: document.getElementById('export-progress-bar'),
      progressText: document.getElementById('export-progress-text'),
      progressStatusText: document.getElementById('export-status-text')
    };
  }

  /**
   * Trigger redrawing of the Canvas with current state
   */
  async function requestRender() {
    if (!state.isTemplateLoaded || !state.templateImg) return;
    
    // Ensure all registered fonts are fully loaded and active before rendering
    await document.fonts.ready;
    
    const currentText = state.textList[state.currentIndex] || "";
    
    window.InvitationApp.CanvasRenderer.draw(el.canvas, state.templateImg, {
      text: currentText,
      fontFamily: state.fontFamily,
      fontSize: state.fontSize,
      fontColor: state.fontColor,
      alignment: state.alignment,
      xOffset: state.xOffset,
      yOffset: state.yOffset
    });
  }

  /**
   * Set up default values on UI controls
   */
  function applyDefaultsToUi() {
    const defaults = window.InvitationApp.Config.DEFAULTS;
    
    // Set ranges
    el.fontSizeRange.value = defaults.fontSize;
    el.fontSizeVal.textContent = defaults.fontSize + "px";
    
    el.fontColorInput.value = defaults.fontColor;
    el.fontColorHex.value = defaults.fontColor.toUpperCase();
    
    el.xOffsetRange.value = defaults.xOffset;
    el.xOffsetVal.textContent = defaults.xOffset.toFixed(1) + "%";
    
    el.yOffsetRange.value = defaults.yOffset;
    el.yOffsetVal.textContent = defaults.yOffset.toFixed(1) + "%";
    
    el.fontFamilyInput.value = defaults.fontFamily;
    
    // Set Alignment buttons
    updateAlignmentButtons();
    
    // Setup dropdown select and nav
    updateNavigationControls();
  }

  /**
   * Update active class state for alignment toggle buttons
   */
  function updateAlignmentButtons() {
    el.alignLeft.classList.toggle('active', state.alignment === 'left');
    el.alignCenter.classList.toggle('active', state.alignment === 'center');
    el.alignRight.classList.toggle('active', state.alignment === 'right');
  }

  /**
   * Update navigation UI (Dropdown and Prev/Next labels)
   */
  function updateNavigationControls() {
    const total = state.textList.length;
    
    // Update nav counter status
    el.navStatus.textContent = `${state.currentIndex + 1} of ${total}`;
    
    // Disable prev/next if out of bounds
    el.btnPrev.disabled = state.currentIndex <= 0;
    el.btnNext.disabled = state.currentIndex >= total - 1;
    
    // Clear and rebuild dropdown selector
    el.textSelect.innerHTML = "";
    state.textList.forEach((text, index) => {
      const option = document.createElement('option');
      option.value = index;
      option.selected = index === state.currentIndex;
      
      // Truncate options names for clean UI dropdown display
      let displayVal = `${index + 1}. ${text}`;
      if (displayVal.length > 35) {
        displayVal = displayVal.substring(0, 35) + "...";
      }
      option.textContent = displayVal;
      el.textSelect.appendChild(option);
    });
  }

  /**
   * Handle dynamic Google Font loading from input field
   */
  async function handleFontChange() {
    const fontName = el.fontFamilyInput.value.trim();
    if (!fontName) return;

    // Show spinner & reset status message
    el.fontLoaderSpinner.classList.remove('hidden');
    el.fontStatusMsg.textContent = "";
    el.fontStatusMsg.className = "text-xs mt-1 text-gray-400";

    try {
      const success = await window.InvitationApp.FontLoader.load(fontName);
      
      el.fontLoaderSpinner.classList.add('hidden');
      if (success) {
        state.fontFamily = fontName;
        el.fontStatusMsg.textContent = "✓ Font loaded successfully";
        el.fontStatusMsg.className = "text-xs mt-1 text-emerald-400 font-medium";
        requestRender();
      } else {
        el.fontStatusMsg.textContent = "✗ Font not found. Using standard backup font.";
        el.fontStatusMsg.className = "text-xs mt-1 text-rose-400 font-medium";
      }
    } catch (e) {
      el.fontLoaderSpinner.classList.add('hidden');
      el.fontStatusMsg.textContent = "✗ Error loading font.";
      el.fontStatusMsg.className = "text-xs mt-1 text-rose-400 font-medium";
    }
  }

  /**
   * Load custom background image file
   */
  function handleImageFile(file) {
    if (!file || !file.type.match('image.*')) {
      alert("Please upload a valid image file (PNG/JPG).");
      return;
    }

    el.templateName.textContent = file.name;
    
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        state.templateImg = img;
        state.isTemplateLoaded = true;
        requestRender();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /**
   * Load custom CSV data file
   */
  async function handleCsvFile(file) {
    if (!file) return;
    
    el.csvName.textContent = file.name;
    
    try {
      const parsedTexts = await window.InvitationApp.CsvParser.parse(file);
      
      if (parsedTexts.length === 0) {
        alert("The CSV file did not contain any valid text items.");
        return;
      }
      
      // Update state
      state.textList = parsedTexts;
      state.currentIndex = 0;
      
      // Alert user if limit exceeded
      const limit = window.InvitationApp.Config.MAX_BATCH_LIMIT;
      if (parsedTexts.length > limit) {
        alert(window.InvitationApp.Config.STRINGS.csvLimitWarning.replace("{count}", parsedTexts.length));
      } else {
        const successMsg = window.InvitationApp.Config.STRINGS.csvImportSuccess.replace("{count}", parsedTexts.length);
        console.log(successMsg);
      }
      
      updateNavigationControls();
      requestRender();
    } catch (err) {
      alert("Error parsing CSV: " + err.message);
    }
  }

  /**
   * Download single invitation card
   */
  function downloadSingleCard() {
    if (!state.isTemplateLoaded || !state.templateImg) {
      alert(window.InvitationApp.Config.STRINGS.noTemplateWarning);
      return;
    }
    
    const currentText = state.textList[state.currentIndex] || "Guest";
    const filename = `Invitation_${state.currentIndex + 1}_${currentText.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
    
    // Render and capture link
    const dataUrl = el.canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Batch download cards via ZIP
   */
  function exportBatchZip() {
    if (!state.isTemplateLoaded || !state.templateImg) {
      alert(window.InvitationApp.Config.STRINGS.noTemplateWarning);
      return;
    }

    if (state.textList.length === 0) {
      alert(window.InvitationApp.Config.STRINGS.noCSVWarning);
      return;
    }

    // Toggle overlay
    el.progressPanel.classList.remove('hidden');
    el.progressBar.style.width = '0%';
    el.progressText.textContent = '0%';
    el.progressStatusText.textContent = 'Rendering cards...';
    
    state.isExporting = true;
    el.btnExportZip.disabled = true;

    window.InvitationApp.ZipExporter.exportBatch(
      state.templateImg,
      state.textList,
      {
        fontFamily: state.fontFamily,
        fontSize: state.fontSize,
        fontColor: state.fontColor,
        alignment: state.alignment,
        xOffset: state.xOffset,
        yOffset: state.yOffset
      },
      {
        onProgress: function(current, total, phase) {
          const percent = Math.round((current / total) * 100);
          
          if (phase === 'rendering') {
            el.progressBar.style.width = `${percent}%`;
            el.progressText.textContent = `${percent}% (${current}/${total})`;
            el.progressStatusText.textContent = `Rendering card ${current} of ${total}...`;
          } else if (phase === 'compressing') {
            el.progressBar.style.width = `99%`;
            el.progressText.textContent = `99%`;
            el.progressStatusText.textContent = `Compressing images into ZIP archive...`;
          }
        },
        onComplete: function(zipBlob) {
          // Trigger download
          const link = document.createElement('a');
          link.download = `Wedding_Invitations_Batch_${Date.now()}.zip`;
          link.href = URL.createObjectURL(zipBlob);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          // Reset UI
          setTimeout(() => {
            el.progressPanel.classList.add('hidden');
            el.btnExportZip.disabled = false;
            state.isExporting = false;
          }, 1000);
        },
        onError: function(err) {
          alert("Error during export: " + err.message);
          el.progressPanel.classList.add('hidden');
          el.btnExportZip.disabled = false;
          state.isExporting = false;
        }
      }
    );
  }

  /**
   * Bind event listeners to DOM controls
   */
  function bindEvents() {
    // 1. Text alignment buttons
    el.alignLeft.addEventListener('click', () => {
      state.alignment = 'left';
      updateAlignmentButtons();
      requestRender();
    });
    
    el.alignCenter.addEventListener('click', () => {
      state.alignment = 'center';
      updateAlignmentButtons();
      requestRender();
    });
    
    el.alignRight.addEventListener('click', () => {
      state.alignment = 'right';
      updateAlignmentButtons();
      requestRender();
    });

    // 2. Google Font Input
    el.fontFamilyInput.addEventListener('change', handleFontChange);
    el.fontFamilyInput.addEventListener('blur', handleFontChange);
    el.fontFamilyInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleFontChange();
        el.fontFamilyInput.blur();
      }
    });

    // 3. Font Size Controls (Slider & Display Sync)
    el.fontSizeRange.addEventListener('input', (e) => {
      state.fontSize = parseInt(e.target.value, 10);
      el.fontSizeVal.textContent = state.fontSize + "px";
      requestRender();
    });

    // 4. Font Color Controls
    el.fontColorInput.addEventListener('input', (e) => {
      state.fontColor = e.target.value;
      el.fontColorHex.value = state.fontColor.toUpperCase();
      requestRender();
    });
    
    el.fontColorHex.addEventListener('input', (e) => {
      const hexVal = e.target.value.trim();
      // Validate hex structure: starts with # followed by 3 or 6 hex digits
      if (/^#[0-9A-F]{6}$/i.test(hexVal)) {
        state.fontColor = hexVal;
        el.fontColorInput.value = hexVal;
        requestRender();
      }
    });

    // 5. Offset Controls (X and Y Axis)
    el.xOffsetRange.addEventListener('input', (e) => {
      state.xOffset = parseFloat(e.target.value);
      el.xOffsetVal.textContent = state.xOffset.toFixed(1) + "%";
      requestRender();
    });

    el.yOffsetRange.addEventListener('input', (e) => {
      state.yOffset = parseFloat(e.target.value);
      el.yOffsetVal.textContent = state.yOffset.toFixed(1) + "%";
      requestRender();
    });

    // Fine Adjustments
    el.btnXOffsetMinus.addEventListener('click', () => {
      state.xOffset = Math.max(0, parseFloat((state.xOffset - 0.1).toFixed(1)));
      el.xOffsetRange.value = state.xOffset;
      el.xOffsetVal.textContent = state.xOffset.toFixed(1) + "%";
      requestRender();
    });
    
    el.btnXOffsetPlus.addEventListener('click', () => {
      state.xOffset = Math.min(100, parseFloat((state.xOffset + 0.1).toFixed(1)));
      el.xOffsetRange.value = state.xOffset;
      el.xOffsetVal.textContent = state.xOffset.toFixed(1) + "%";
      requestRender();
    });

    el.btnYOffsetMinus.addEventListener('click', () => {
      state.yOffset = Math.max(0, parseFloat((state.yOffset - 0.1).toFixed(1)));
      el.yOffsetRange.value = state.yOffset;
      el.yOffsetVal.textContent = state.yOffset.toFixed(1) + "%";
      requestRender();
    });
    
    el.btnYOffsetPlus.addEventListener('click', () => {
      state.yOffset = Math.min(100, parseFloat((state.yOffset + 0.1).toFixed(1)));
      el.yOffsetRange.value = state.yOffset;
      el.yOffsetVal.textContent = state.yOffset.toFixed(1) + "%";
      requestRender();
    });

    // 6. Template Dropzone and Upload
    el.templateUpload.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleImageFile(e.target.files[0]);
      }
    });

    // Drag-and-drop template
    setupDragAndDrop(el.templateDropzone, handleImageFile);

    // 7. CSV Dropzone and Upload
    el.csvUpload.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleCsvFile(e.target.files[0]);
      }
    });

    // Drag-and-drop CSV
    setupDragAndDrop(el.csvDropzone, handleCsvFile);

    // 8. Navigation buttons
    el.btnPrev.addEventListener('click', () => {
      if (state.currentIndex > 0) {
        state.currentIndex--;
        updateNavigationControls();
        requestRender();
      }
    });

    el.btnNext.addEventListener('click', () => {
      if (state.currentIndex < state.textList.length - 1) {
        state.currentIndex++;
        updateNavigationControls();
        requestRender();
      }
    });

    // Dropdown selection change
    el.textSelect.addEventListener('change', (e) => {
      state.currentIndex = parseInt(e.target.value, 10);
      updateNavigationControls();
      requestRender();
    });

    // 9. Downloads / Exports
    el.btnDownloadSingle.addEventListener('click', downloadSingleCard);
    el.btnExportZip.addEventListener('click', exportBatchZip);
  }

  /**
   * Helper to attach standard drag-and-drop events to a dropzone container
   */
  function setupDragAndDrop(dropzoneEl, fileHandler) {
    ['dragenter', 'dragover'].forEach(eventName => {
      dropzoneEl.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzoneEl.classList.add('dragover');
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropzoneEl.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzoneEl.classList.remove('dragover');
      }, false);
    });

    dropzoneEl.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length > 0) {
        fileHandler(files[0]);
      }
    }, false);
  }

  /**
   * Initializer function for UI.
   * Loads the default template image, binds UI actions, and triggers first render.
   */
  function init() {
    cacheElements();
    applyDefaultsToUi();
    bindEvents();

    // Load default image background
    const defaultImg = new Image();
    defaultImg.onload = function() {
      state.templateImg = defaultImg;
      state.isTemplateLoaded = true;
      
      // Load default font dynamically, then render canvas
      window.InvitationApp.FontLoader.load(state.fontFamily)
        .then(() => {
          requestRender();
        });
    };
    
    defaultImg.src = window.InvitationApp.Config.DEFAULTS.templatePath;
  }

  return {
    init: init
  };
})();
