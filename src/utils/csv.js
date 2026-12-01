'use strict';

/**
 * Serialize one CSV cell and neutralize values Excel/LibreOffice may treat as formulas.
 * Numeric values produced by the application remain numeric; all other values are quoted.
 */
function csvCell(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);

  let text = value == null ? '' : String(value);
  // Prefix an apostrophe when a cell starts with a formula trigger, even after
  // whitespace/control characters. Also neutralize leading tab/CR/LF by themselves.
  if (/^[\s\uFEFF]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

module.exports = { csvCell };
