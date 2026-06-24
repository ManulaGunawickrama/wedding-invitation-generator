// Initialize Namespace
window.InvitationApp = window.InvitationApp || {};

window.InvitationApp.CsvParser = (function() {
  
  /**
   * Simple regex-based fallback CSV parser in case PapaParse is offline/unavailable
   * @param {string} text - Raw CSV content
   * @returns {string[]} parsed rows
   */
  function fallbackParse(text) {
    const lines = text.split(/\r\n|\n/);
    const result = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Basic quote stripping if the line is wrapped in quotes
      let cleanLine = line;
      if (cleanLine.startsWith('"') && cleanLine.endsWith('"')) {
        cleanLine = cleanLine.substring(1, cleanLine.length - 1);
      }
      // Replace double quotes with single quotes
      cleanLine = cleanLine.replace(/""/g, '"');
      
      if (cleanLine) {
        result.push(cleanLine);
      }
    }
    return result;
  }

  /**
   * Parse a CSV file or text and return array of overlay texts
   * @param {File|string} input - File object or CSV string
   * @returns {Promise<string[]>} Resolves to list of texts
   */
  function parseCsv(input) {
    return new Promise((resolve, reject) => {
      // Helper function to process parsed grid array
      const processGrid = (data) => {
        const rows = [];
        for (let i = 0; i < data.length; i++) {
          const cols = data[i];
          if (!cols || cols.length === 0) continue;
          
          // Reconstruct the text for this line:
          // Join multiple columns with a comma if they exist, filtering empty values
          const cleanCols = cols.map(c => (c !== null && c !== undefined) ? String(c).trim() : "");
          const joinedRowText = cleanCols.filter(c => c !== "").join(", ");
          
          if (joinedRowText) {
            rows.push(joinedRowText);
          }
        }
        return rows;
      };

      if (typeof input === 'string') {
        if (window.Papa) {
          const parsed = window.Papa.parse(input, { skipEmptyLines: true });
          resolve(processGrid(parsed.data));
        } else {
          resolve(fallbackParse(input));
        }
      } else if (input instanceof File) {
        if (window.Papa) {
          window.Papa.parse(input, {
            complete: function(results) {
              resolve(processGrid(results.data));
            },
            error: function(err) {
              reject(err);
            },
            skipEmptyLines: true
          });
        } else {
          // File reader fallback
          const reader = new FileReader();
          reader.onload = function(e) {
            resolve(fallbackParse(e.target.result));
          };
          reader.onerror = function(e) {
            reject(new Error("Failed to read CSV file."));
          };
          reader.readAsText(input);
        }
      } else {
        reject(new Error("Invalid CSV input type."));
      }
    });
  }

  return {
    parse: parseCsv
  };
})();
