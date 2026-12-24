/* ==========================================================================
   AgriConnect — Theme & Language Adaptive Chart.js Manager
   ========================================================================== */
(function (global) {
  'use strict';

  const instances = new Map();

  function getPalette() {
    const isDark = global.AgriTheme.getEffective() === 'dark';
    return {
      isDark,
      primary: isDark ? '#44c477' : '#1a6b3c',
      secondary: isDark ? '#68d895' : '#2d9354',
      accent: isDark ? '#f0b14b' : '#d98a1f',
      info: isDark ? '#58b4ec' : '#1b6fa8',
      teal: isDark ? '#49c5bc' : '#1d7d76',
      danger: isDark ? '#f06d6d' : '#c63d3d',
      text: isDark ? '#d9e8de' : '#2d4537',
      muted: isDark ? '#9eb8a7' : '#4e6457',
      grid: isDark ? 'rgba(189, 208, 195, 0.14)' : 'rgba(20, 36, 27, 0.09)',
      tooltipBg: isDark ? 'rgba(9, 17, 12, 0.96)' : 'rgba(16, 32, 23, 0.94)',
      tooltipText: '#f4f9f5',
      surface: isDark ? '#142019' : '#ffffff'
    };
  }

  function baseOptions(pal) {
    const reduced = global.AgriAnimations && global.AgriAnimations.prefersReduced();
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: reduced ? false : { duration: 600, easing: 'easeOutQuart' },
      plugins: {
        legend: {
          labels: {
            color: pal.text,
            font: { family: getComputedStyle(document.body).fontFamily, weight: '600', size: 12 },
            usePointStyle: true,
            padding: 14
          }
        },
        tooltip: {
          backgroundColor: pal.tooltipBg,
          titleColor: pal.tooltipText,
          bodyColor: pal.tooltipText,
          borderColor: pal.primary,
          borderWidth: 1,
          padding: 10,
          cornerRadius: 10
        }
      },
      scales: {
        x: {
          ticks: { color: pal.muted, font: { weight: '600', size: 11 } },
          grid: { color: pal.grid, drawBorder: false }
        },
        y: {
          ticks: { color: pal.muted, font: { weight: '600', size: 11 } },
          grid: { color: pal.grid, drawBorder: false },
          beginAtZero: true
        }
      }
    };
  }

  function destroy(canvasId) {
    if (instances.has(canvasId)) {
      instances.get(canvasId).destroy();
      instances.delete(canvasId);
    }
  }

  function showChartFallback(canvas, msg) {
    const host = canvas.parentElement;
    if (!host) return;
    host.innerHTML = `<div class="d-flex flex-column align-items-center justify-content-center h-100 text-agri-muted text-center p-3">
      <i class="bi bi-bar-chart fs-2 mb-2"></i>
      <span class="small fw-semibold">${global.AgriUtils.escapeHtml(msg)}</span>
    </div>`;
  }

  function createOrUpdate(canvasId, configBuilder) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    if (typeof global.Chart === 'undefined') {
      showChartFallback(canvas, global.AgriLang.t('common.errorTitle', 'Chart unavailable'));
      return null;
    }

    destroy(canvasId);
    const pal = getPalette();
    const cfg = configBuilder(pal);
    const chart = new global.Chart(canvas, cfg);
    instances.set(canvasId, chart);
    return chart;
  }

  function renderProductionChart(canvasId, crops) {
    return createOrUpdate(canvasId, (pal) => {
      const lang = global.AgriLang.get();
      const sorted = [...crops].sort((a, b) => b.productionMt - a.productionMt).slice(0, 6);
      return {
        type: 'bar',
        data: {
          labels: sorted.map((c) => global.AgriUtils.pick(c.name, lang)),
          datasets: [{
            label: global.AgriLang.t('home.chartProdTitle', 'Production (MT)'),
            data: sorted.map((c) => c.productionMt),
            backgroundColor: [pal.primary, pal.secondary, pal.teal, pal.accent, pal.info, pal.primary],
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 44
          }]
        },
        options: {
          ...baseOptions(pal),
          plugins: {
            ...baseOptions(pal).plugins,
            legend: { display: false }
          }
        }
      };
    });
  }

  function renderSeasonDistributionChart(canvasId, crops) {
    return createOrUpdate(canvasId, (pal) => {
      const t = global.AgriLang.t;
      const counts = { kharif: 0, rabi: 0, zaid: 0, annual: 0 };
      crops.forEach((c) => { counts[c.season] = (counts[c.season] || 0) + 1; });
      const opts = baseOptions(pal);
      delete opts.scales;
      return {
        type: 'doughnut',
        data: {
          labels: [t('seasons.kharif'), t('seasons.rabi'), t('seasons.zaid'), t('seasons.annual')],
          datasets: [{
            data: [counts.kharif, counts.rabi, counts.zaid, counts.annual],
            backgroundColor: [pal.primary, pal.info, pal.accent, pal.teal],
            borderColor: pal.surface,
            borderWidth: 3,
            hoverOffset: 8
          }]
        },
        options: {
          ...opts,
          cutout: '62%'
        }
      };
    });
  }

  function renderPriceTrendChart(canvasId, marketData, cropKey) {
    return createOrUpdate(canvasId, (pal) => {
      const lang = global.AgriLang.get();
      const labels = marketData.monthlyTrends.labels[lang] || marketData.monthlyTrends.labels.en;
      const values = marketData.monthlyTrends.series[cropKey] || [];
      return {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: `${cropKey.toUpperCase()} (₹/q)`,
            data: values,
            borderColor: pal.primary,
            backgroundColor: pal.isDark ? 'rgba(68,196,119,0.18)' : 'rgba(26,107,60,0.13)',
            borderWidth: 3,
            pointBackgroundColor: pal.accent,
            pointBorderColor: pal.surface,
            pointBorderWidth: 2,
            pointRadius: 5,
            tension: 0.35,
            fill: true
          }]
        },
        options: {
          ...baseOptions(pal),
          scales: {
            ...baseOptions(pal).scales,
            y: { ...baseOptions(pal).scales.y, beginAtZero: false }
          }
        }
      };
    });
  }

  function renderMarketComparisonChart(canvasId, marketData) {
    return createOrUpdate(canvasId, (pal) => {
      const lang = global.AgriLang.get();
      const labels = marketData.marketComparison.labels[lang] || marketData.marketComparison.labels.en;
      return {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: '₹ / quintal',
            data: marketData.marketComparison.values,
            backgroundColor: [pal.primary, pal.accent, pal.teal, pal.secondary, pal.info],
            borderRadius: 8,
            maxBarThickness: 48
          }]
        },
        options: {
          ...baseOptions(pal),
          plugins: { ...baseOptions(pal).plugins, legend: { display: false } },
          scales: {
            ...baseOptions(pal).scales,
            y: { ...baseOptions(pal).scales.y, beginAtZero: false }
          }
        }
      };
    });
  }

  function renderRainfallChart(canvasId, weatherData) {
    return createOrUpdate(canvasId, (pal) => {
      const lang = global.AgriLang.get();
      const labels = weatherData.monthlyRainfall.labels[lang] || weatherData.monthlyRainfall.labels.en;
      return {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: lang === 'mr' ? 'पुणे (मिमी)' : (lang === 'hi' ? 'पुणे (मिमी)' : 'Pune (mm)'),
              data: weatherData.monthlyRainfall.pune,
              backgroundColor: pal.primary,
              borderRadius: 6
            },
            {
              label: lang === 'mr' ? 'नागपूर (मिमी)' : (lang === 'hi' ? 'नागपुर (मिमी)' : 'Nagpur (mm)'),
              data: weatherData.monthlyRainfall.nagpur,
              backgroundColor: pal.info,
              borderRadius: 6
            }
          ]
        },
        options: baseOptions(pal)
      };
    });
  }

  function refreshAllThemes() {
    const pal = getPalette();
    instances.forEach((chart) => {
      if (chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
        chart.options.plugins.legend.labels.color = pal.text;
      }
      if (chart.options.plugins && chart.options.plugins.tooltip) {
        chart.options.plugins.tooltip.backgroundColor = pal.tooltipBg;
        chart.options.plugins.tooltip.borderColor = pal.primary;
      }
      if (chart.options.scales) {
        Object.values(chart.options.scales).forEach((axis) => {
          if (axis.ticks) axis.ticks.color = pal.muted;
          if (axis.grid) axis.grid.color = pal.grid;
        });
      }
      if (chart.config.type === 'doughnut') {
        chart.data.datasets.forEach((ds) => { ds.borderColor = pal.surface; });
      }
      chart.update('none');
    });
  }

  document.addEventListener('agri:themechange', refreshAllThemes);

  global.AgriCharts = {
    renderProductionChart,
    renderSeasonDistributionChart,
    renderPriceTrendChart,
    renderMarketComparisonChart,
    renderRainfallChart,
    destroy,
    getInstancesCount: () => instances.size
  };
})(window);
