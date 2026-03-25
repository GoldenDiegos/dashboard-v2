// kpiEngine.js – ORPEL Dashboard
// Motor de cálculo de KPIs: parser aritmético manual sin eval() ni Function()

const KPIEngine = (function () {

  // ── Tokenizer ────────────────────────────────────────────────────────────
  function tokenize(expr) {
    const tokens = [];
    let i = 0;
    while (i < expr.length) {
      const ch = expr[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(expr[i + 1] || ''))) {
        let num = '';
        while (i < expr.length && /[0-9.]/.test(expr[i])) { num += expr[i++]; }
        tokens.push({ type: 'NUMBER', value: parseFloat(num) });
      } else if (/[a-zA-Z_]/.test(ch)) {
        let name = '';
        while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) { name += expr[i++]; }
        tokens.push({ type: 'VAR', value: name });
      } else if (ch === '+') { tokens.push({ type: 'OP', value: '+' }); i++; }
        else if (ch === '-') { tokens.push({ type: 'OP', value: '-' }); i++; }
        else if (ch === '*') { tokens.push({ type: 'OP', value: '*' }); i++; }
        else if (ch === '/') { tokens.push({ type: 'OP', value: '/' }); i++; }
        else if (ch === '%') { tokens.push({ type: 'OP', value: '%' }); i++; }
        else if (ch === '(') { tokens.push({ type: 'LPAREN' }); i++; }
        else if (ch === ')') { tokens.push({ type: 'RPAREN' }); i++; }
        else { i++; } // skip unknown chars
    }
    return tokens;
  }

  // ── Recursive descent parser ─────────────────────────────────────────────
  // Grammar:
  //   expr   := term (('+' | '-') term)*
  //   term   := factor (('*' | '/' | '%') factor)*
  //   factor := NUMBER | VAR | '(' expr ')' | '-' factor

  function parse(tokens, vars) {
    let pos = 0;

    function peek() { return tokens[pos] || null; }
    function consume() { return tokens[pos++]; }

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        if (op === '+') left = left + right;
        else left = left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parseFactor();
      while (peek() && peek().type === 'OP' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
        const op = consume().value;
        const right = parseFactor();
        if (op === '*') {
          left = left * right;
        } else if (op === '/') {
          if (right === 0) throw new Error('División entre cero detectada.');
          left = left / right;
        } else if (op === '%') {
          if (right === 0) throw new Error('Módulo entre cero detectado.');
          left = left % right;
        }
      }
      return left;
    }

    function parseFactor() {
      const tok = peek();
      if (!tok) throw new Error('Expresión incompleta.');

      if (tok.type === 'NUMBER') {
        consume();
        return tok.value;
      }

      if (tok.type === 'VAR') {
        consume();
        if (!(tok.value in vars)) throw new Error(`Variable desconocida: "${tok.value}"`);
        const v = vars[tok.value];
        if (typeof v !== 'number' || isNaN(v) || !isFinite(v)) {
          throw new Error(`El valor de "${tok.value}" no es un número válido.`);
        }
        return v;
      }

      if (tok.type === 'LPAREN') {
        consume();
        const val = parseExpr();
        if (!peek() || peek().type !== 'RPAREN') throw new Error('Paréntesis sin cerrar.');
        consume();
        return val;
      }

      if (tok.type === 'OP' && tok.value === '-') {
        consume();
        return -parseFactor();
      }

      throw new Error(`Token inesperado: "${tok.value || tok.type}"`);
    }

    const result = parseExpr();
    return result;
  }

  // ── Evaluate formula with variable map ──────────────────────────────────
  function evaluate(formula, vars) {
    try {
      const tokens = tokenize(formula);
      const result = parse(tokens, vars);
      if (isNaN(result)) return { ok: false, error: 'El resultado es NaN. Verifique los datos ingresados.' };
      if (!isFinite(result)) return { ok: false, error: 'El resultado es infinito. Posible división entre cero.' };
      return { ok: true, value: result };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  // ── Compute KPI from table rows ──────────────────────────────────────────
  // Returns array of {date, value} for charting, plus latest value
  function computeKPI(kpiConfig, rows) {
    if (!rows || rows.length === 0) {
      return { ok: false, error: 'No hay datos disponibles para este KPI.', points: [] };
    }

    const points = [];
    const errors = [];

    rows.forEach((row, idx) => {
      const vars = {};
      kpiConfig.formulaVars.forEach(v => {
        const val = parseFloat(row[v]);
        if (isNaN(val)) {
          errors.push(`Fila ${idx + 1}: "${v}" no es numérico.`);
        } else {
          vars[v] = val;
        }
      });
      if (errors.length === 0 || Object.keys(vars).length === kpiConfig.formulaVars.length) {
        const result = evaluate(kpiConfig.formula, vars);
        if (result.ok) {
          points.push({
            label: row.fecha || row.date || `Reg. ${idx + 1}`,
            value: Math.round(result.value * 100) / 100
          });
        } else {
          errors.push(`Fila ${idx + 1}: ${result.error}`);
        }
      }
    });

    if (points.length === 0) {
      return { ok: false, error: errors.join(' | ') || 'No se pudieron calcular valores.', points: [] };
    }

    const latest = points[points.length - 1].value;
    return { ok: true, points, latest, errors };
  }

  // ── Format value for display ─────────────────────────────────────────────
  function formatValue(value, unit) {
    if (value === null || value === undefined) return '—';
    const n = parseFloat(value);
    if (isNaN(n)) return '—';
    if (unit === '%') return n.toFixed(1) + '%';
    if (unit === '$') return '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 0 });
    if (unit === '/5') return n.toFixed(2) + '/5';
    return n.toFixed(1) + (unit ? ' ' + unit : '');
  }

  // ── Check goal achievement ───────────────────────────────────────────────
  function checkGoal(value, goal) {
    if (goal === null || goal === undefined) return null;
    return value >= goal;
  }

  return { evaluate, computeKPI, formatValue, checkGoal, tokenize };
})();

window.KPIEngine = KPIEngine;
