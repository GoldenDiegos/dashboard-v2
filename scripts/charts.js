// charts.js – ORPEL Dashboard
// Wrapper seguro para Chart.js: destruye instancias previas, renderizado controlado

const Charts = (function () {
  const instances = {};

  function getColors(config, count) {
    const base = config.style.colors.chartColors;
    const result = [];
    for (let i = 0; i < count; i++) result.push(base[i % base.length]);
    return result;
  }

  function destroyChart(canvasId) {
    if (instances[canvasId]) {
      try { instances[canvasId].destroy(); } catch (e) {}
      delete instances[canvasId];
    }
  }

  function getCanvas(canvasId) {
    const el = document.getElementById(canvasId);
    if (!el) return null;
    return el.getContext('2d');
  }

  // ── Line Chart ───────────────────────────────────────────────────────────
  function renderLine(canvasId, points, kpiName, config) {
    destroyChart(canvasId);
    const ctx = getCanvas(canvasId);
    if (!ctx) return;
    const color = config.style.colors.primary;
    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: points.map(p => p.label),
        datasets: [{
          label: kpiName,
          data: points.map(p => p.value),
          borderColor: color,
          backgroundColor: color + '22',
          borderWidth: 2.5,
          pointBackgroundColor: color,
          pointRadius: 5,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ' ' + ctx.parsed.y } } },
        scales: {
          x: { ticks: { color: '#7A768C', font: { size: 11 } }, grid: { color: '#2A2A36' } },
          y: { ticks: { color: '#7A768C', font: { size: 11 } }, grid: { color: '#2A2A36' } }
        }
      }
    });
  }

  // ── Bar Chart ────────────────────────────────────────────────────────────
  function renderBar(canvasId, points, kpiName, config) {
    destroyChart(canvasId);
    const ctx = getCanvas(canvasId);
    if (!ctx) return;
    const colors = getColors(config, points.length);
    instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: points.map(p => p.label),
        datasets: [{
          label: kpiName,
          data: points.map(p => p.value),
          backgroundColor: colors.map(c => c + 'CC'),
          borderColor: colors,
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#7A768C', font: { size: 11 } }, grid: { color: '#2A2A36' } },
          y: { ticks: { color: '#7A768C', font: { size: 11 } }, grid: { color: '#2A2A36' } }
        }
      }
    });
  }

  // ── Doughnut Chart ───────────────────────────────────────────────────────
  function renderDoughnut(canvasId, points, kpiName, config) {
    destroyChart(canvasId);
    const ctx = getCanvas(canvasId);
    if (!ctx) return;
    const colors = getColors(config, points.length);
    instances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: points.map(p => p.label),
        datasets: [{
          data: points.map(p => p.value),
          backgroundColor: colors.map(c => c + 'CC'),
          borderColor: colors,
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: { legend: { position: 'bottom', labels: { color: '#7A768C', padding: 12, font: { size: 11 } } } }
      }
    });
  }

  // ── Pie Chart ────────────────────────────────────────────────────────────
  function renderPie(canvasId, points, kpiName, config) {
    destroyChart(canvasId);
    const ctx = getCanvas(canvasId);
    if (!ctx) return;
    const colors = getColors(config, points.length);
    instances[canvasId] = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: points.map(p => p.label),
        datasets: [{
          data: points.map(p => p.value),
          backgroundColor: colors.map(c => c + 'CC'),
          borderColor: colors,
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: '#7A768C', padding: 12, font: { size: 11 } } } }
      }
    });
  }

  // ── Radar Chart ──────────────────────────────────────────────────────────
  function renderRadar(canvasId, points, kpiName, config) {
    destroyChart(canvasId);
    const ctx = getCanvas(canvasId);
    if (!ctx) return;
    const color = config.style.colors.secondary;
    instances[canvasId] = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: points.map(p => p.label),
        datasets: [{
          label: kpiName,
          data: points.map(p => p.value),
          backgroundColor: color + '33',
          borderColor: color,
          borderWidth: 2,
          pointBackgroundColor: color,
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { r: { ticks: { color: '#7A768C', backdropColor: 'transparent' }, grid: { color: '#2A2A36' }, pointLabels: { color: '#7A768C', font: { size: 11 } } } }
      }
    });
  }

  // ── Dispatcher ───────────────────────────────────────────────────────────
  function render(canvasId, chartType, points, kpiName, config) {
    if (!points || points.length === 0) return;
    switch (chartType) {
      case 'line':     renderLine(canvasId, points, kpiName, config); break;
      case 'bar':      renderBar(canvasId, points, kpiName, config); break;
      case 'doughnut': renderDoughnut(canvasId, points, kpiName, config); break;
      case 'pie':      renderPie(canvasId, points, kpiName, config); break;
      case 'radar':    renderRadar(canvasId, points, kpiName, config); break;
      default:         renderBar(canvasId, points, kpiName, config);
    }
  }

  return { render, destroyChart };
})();

window.Charts = Charts;
