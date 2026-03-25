// dataManager.js – ORPEL Dashboard
// Gestión de datos: localStorage CRUD, validación de tipos, parseo CSV seguro

const DataManager = (function () {
  const PREFIX = 'orpel_';

  // ── Sanitize string to prevent XSS ──────────────────────────────────────
  function sanitizeString(val) {
    if (typeof val !== 'string') return String(val);
    return val.replace(/[<>&"'`]/g, function (c) {
      const map = { '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&#39;', '`':'&#96;' };
      return map[c] || c;
    });
  }

  // ── Type coercion & validation ───────────────────────────────────────────
  function validateAndCoerce(value, type) {
    if (value === null || value === undefined || String(value).trim() === '') {
      return { ok: false, error: 'El campo no puede estar vacío.' };
    }
    const v = String(value).trim();
    if (type === 'number') {
      const n = parseFloat(v);
      if (isNaN(n)) return { ok: false, error: `"${v}" no es un número válido.` };
      if (!isFinite(n)) return { ok: false, error: `"${v}" produce un valor infinito.` };
      return { ok: true, value: n };
    }
    if (type === 'date') {
      const d = new Date(v);
      if (isNaN(d.getTime())) return { ok: false, error: `"${v}" no es una fecha válida (use YYYY-MM-DD).` };
      return { ok: true, value: v };
    }
    if (type === 'string') {
      return { ok: true, value: sanitizeString(v) };
    }
    return { ok: true, value: sanitizeString(v) };
  }

  // ── Validate full row against schema ────────────────────────────────────
  function validateRow(row, columns) {
    const result = {};
    const errors = [];
    for (const col of columns) {
      const raw = row[col.name];
      if (col.required && (raw === undefined || raw === null || String(raw).trim() === '')) {
        errors.push(`El campo "${col.label || col.name}" es obligatorio.`);
        continue;
      }
      if (!col.required && (raw === undefined || raw === null || String(raw).trim() === '')) {
        result[col.name] = '';
        continue;
      }
      const check = validateAndCoerce(raw, col.type);
      if (!check.ok) {
        errors.push(`"${col.label || col.name}": ${check.error}`);
      } else {
        result[col.name] = check.value;
      }
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true, row: result };
  }

  // ── CRUD: get table ──────────────────────────────────────────────────────
  function getTable(tableName) {
    try {
      const raw = localStorage.getItem(PREFIX + tableName);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch (e) {
      console.error('DataManager.getTable error:', e);
      return [];
    }
  }

  // ── CRUD: save table ─────────────────────────────────────────────────────
  function saveTable(tableName, rows) {
    try {
      localStorage.setItem(PREFIX + tableName, JSON.stringify(rows));
      return true;
    } catch (e) {
      console.error('DataManager.saveTable error:', e);
      return false;
    }
  }

  // ── CRUD: add row ────────────────────────────────────────────────────────
  function addRow(tableName, row, columns) {
    const validation = validateRow(row, columns);
    if (!validation.ok) return { ok: false, errors: validation.errors };
    const rows = getTable(tableName);
    rows.push(validation.row);
    saveTable(tableName, rows);
    return { ok: true };
  }

  // ── CRUD: update row by index ────────────────────────────────────────────
  function updateRow(tableName, index, row, columns) {
    const validation = validateRow(row, columns);
    if (!validation.ok) return { ok: false, errors: validation.errors };
    const rows = getTable(tableName);
    if (index < 0 || index >= rows.length) return { ok: false, errors: ['Índice de fila inválido.'] };
    rows[index] = validation.row;
    saveTable(tableName, rows);
    return { ok: true };
  }

  // ── CRUD: delete row by index ────────────────────────────────────────────
  function deleteRow(tableName, index) {
    const rows = getTable(tableName);
    if (index < 0 || index >= rows.length) return false;
    rows.splice(index, 1);
    saveTable(tableName, rows);
    return true;
  }

  // ── CRUD: clear table ────────────────────────────────────────────────────
  function clearTable(tableName) {
    localStorage.removeItem(PREFIX + tableName);
  }

  // ── CRUD: clear all tables ───────────────────────────────────────────────
  function clearAll(schema) {
    const tables = Object.keys(schema.tables);
    tables.forEach(t => clearTable(t));
  }

  // ── CSV parsing (safe, no eval) ──────────────────────────────────────────
  function parseCSV(text) {
    const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim() !== '');
    if (lines.length < 2) return { ok: false, error: 'El CSV debe tener encabezados y al menos una fila de datos.' };

    function parseLine(line) {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
          else { inQuotes = !inQuotes; }
        } else if (ch === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
      result.push(current.trim());
      return result;
    }

    const headers = parseLine(lines[0]);
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const values = parseLine(lines[i]);
      if (values.length !== headers.length) continue;
      const row = {};
      headers.forEach((h, idx) => { row[h] = values[idx]; });
      rows.push(row);
    }
    return { ok: true, headers, rows };
  }

  // ── Validate CSV against schema columns ─────────────────────────────────
  function validateCSV(text, columns) {
    const parsed = parseCSV(text);
    if (!parsed.ok) return { ok: false, errors: [parsed.error] };

    const expectedHeaders = columns.map(c => c.name);
    const missingHeaders = expectedHeaders.filter(h => !parsed.headers.includes(h));
    if (missingHeaders.length > 0) {
      return { ok: false, errors: [`Columnas faltantes en el CSV: ${missingHeaders.join(', ')}`] };
    }

    const validRows = [];
    const rowErrors = [];
    parsed.rows.forEach((row, idx) => {
      const v = validateRow(row, columns);
      if (!v.ok) {
        rowErrors.push(`Fila ${idx + 2}: ${v.errors.join(' | ')}`);
      } else {
        validRows.push(v.row);
      }
    });

    if (rowErrors.length > 0) return { ok: false, errors: rowErrors };
    return { ok: true, rows: validRows };
  }

  // ── Load example data from CSV text ─────────────────────────────────────
  function loadExampleData(tableName, csvText, columns) {
    const result = validateCSV(csvText, columns);
    if (!result.ok) return result;
    saveTable(tableName, result.rows);
    return { ok: true, count: result.rows.length };
  }

  return {
    getTable, saveTable, addRow, updateRow, deleteRow,
    clearTable, clearAll, parseCSV, validateCSV, loadExampleData,
    validateRow, sanitizeString
  };
})();

window.DataManager = DataManager;
