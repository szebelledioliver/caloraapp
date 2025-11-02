// script.js — számítások és Chart.js integráció
// Magyar kommentek: a számítás Mifflin–St Jeor képlettel történik.

(() => {
  const form = document.getElementById('calcForm');
  const genderEl = document.getElementById('gender');
  const weightEl = document.getElementById('weight');
  const heightEl = document.getElementById('height');
  const kcalValueEl = document.getElementById('kcalValue');
  const resetBtn = document.getElementById('resetBtn');

  // Chart.js inicializálás — kör alakú (doughnut) grafikon
  const ctx = document.getElementById('kcalChart').getContext('2d');
  // small plugin to draw center text (kcal value)
  const centerTextPlugin = {
    id: 'centerText',
    afterDraw(chart) {
      const { ctx, chartArea: { left, right, top, bottom, width, height } } = chart;
      const centerX = left + width / 2;
      const centerY = top + height / 2;
      const dataset = chart.data.datasets[0];
      const value = dataset && dataset.data && dataset.data[0] ? dataset.data[0] : 0;

      ctx.save();
      ctx.fillStyle = '#ffde59';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 20px system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial';
      ctx.fillText(`${value} kcal`, centerX, centerY);
      ctx.restore();
    }
  };

  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Napi kcal', 'Maradék'],
      datasets: [{
        data: [0, 100],
        backgroundColor: ['rgba(255, 222, 89, 0.95)', 'rgba(255,255,255,0.06)'],
        hoverBackgroundColor: ['rgba(255, 222, 89, 1)', 'rgba(255,255,255,0.08)'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      cutout: '70%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const idx = ctx.dataIndex;
              const val = ctx.dataset.data[idx];
              return `${ctx.chart.data.labels[idx]}: ${Math.round(val)} kcal`;
            }
          }
        }
      }
    },
    plugins: [centerTextPlugin]
  });

  // Alapértékek és segédfüggvények
  const DEFAULT_AGE = 30; // mivel csak nem, testsúly, magasság szerepelnek
  const ACTIVITY_FACTOR = 1.2; // ülő életmód feltételezése

  function calculateCalories({ gender, weightKg, heightCm, age = DEFAULT_AGE }){
    // Mifflin–St Jeor BMR
    // férfi: BMR = 10*w + 6.25*h - 5*age + 5
    // nő:    BMR = 10*w + 6.25*h - 5*age - 161
    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    const bmr = gender === 'male' ? base + 5 : base - 161;
    const tdee = bmr * ACTIVITY_FACTOR;
    return { bmr: Math.round(bmr), tdee: Math.round(tdee) };
  }

  function updateUI(calcs){
    kcalValueEl.textContent = `${calcs.tdee} kcal`;
    // For doughnut: show tdee as first slice and remaining to suggestedMax as second slice
    const suggestedMax = Math.max(1200, Math.ceil(calcs.tdee / 100) * 100 + 100); // ensure reasonable minimum
    const remaining = Math.max(0, suggestedMax - calcs.tdee);
    chart.data.datasets[0].data[0] = calcs.tdee;
    chart.data.datasets[0].data[1] = remaining;
    // update center text via plugin (value already set in dataset)
    chart.update();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const gender = genderEl.value;
    const weight = parseFloat(weightEl.value);
    const height = parseFloat(heightEl.value);

    if (!gender || Number.isNaN(weight) || Number.isNaN(height) || weight <= 0 || height <= 0){
      alert('Kérlek add meg helyesen a nemet, testsúlyt és magasságot.');
      return;
    }

    const result = calculateCalories({ gender, weightKg: weight, heightCm: height });
    updateUI(result);
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    kcalValueEl.textContent = '- kcal';
    chart.data.datasets[0].data[0] = 0;
    chart.options.scales.x.max = undefined;
    chart.update();
  });

  // kezdeti állapot: kis érték a grafikonon
  chart.update();

})();
