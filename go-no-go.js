document.addEventListener('DOMContentLoaded', () => {
  // --- Elementos del DOM ---
  const stimulus = document.getElementById('stimulus');
  const results = document.getElementById('results');
  const startBtn = document.getElementById('start');
  const stageIntro = document.getElementById('stage-intro');
  const stageTitle = document.getElementById('stage-title');
  const stageInstructions = document.getElementById('stage-instructions');
  const stageProgress = document.getElementById('stage-progress');
  const beginStageBtn = document.getElementById('begin-stage');
  const nextStageBtn = document.getElementById('next-stage');

  // Botones de respuesta
  const siBtn = document.getElementById('si');
  const noBtn = document.getElementById('no');
  const otroBtn = document.getElementById('otro');
  const rojoBtn = document.getElementById('rojo');
  const azulBtn = document.getElementById('azul');
  const otroColorBtn = document.getElementById('otro-color');
  const xlBtn = document.getElementById('xl');
  const lBtn = document.getElementById('l');
  const xxBtn = document.getElementById('xx');
  const otroSignoBtn = document.getElementById('otro-signo');

  // --- Configuración ---
  const STAGE_DURATION_MS = 45000; // 45s por etapa

  // --- Estado ---
  let data = [];            // respuestas de la etapa actual
  let running = false;      // si la etapa está activa
  let currentStimulus = ''; // estímulo actual
  let trialStartTime = 0;   // inicio de estímulo
  let responded = false;    // para evitar múltiples respuestas por estímulo
  let stageIndex = 0;       // índice de etapa
  let stageTimer = null;    // timeout de etapa

  // --- Definición de Etapas ---
  const stages = [
    {
      name: 'Palabras',
      stimuli: ['SI', 'NO', 'SU', 'NU', 'NI', 'SE', 'NA', 'NE', 'SA'],
      getExpectedResponse: (s) => {
        if (s === 'SI') return 'no';
        if (s === 'NO') return 'si';
        return 'otro';
      },
      renderStimulus: (s) => {
        resetStimulusStyle();
        stimulus.textContent = s;
        stimulus.style.display = 'flex';
      },
      instructions: 'Marca "NO" cuando veas "SI", "SÍ" cuando veas "NO" y "OTRO" con cualquier otra sílaba.'
    },
    {
      name: 'Colores Invertidos',
      stimuli: ['red', 'blue', 'yellow', 'green'],
      getExpectedResponse: (c) => {
        if (c === 'red') return 'azul';
        if (c === 'blue') return 'rojo';
        return 'otro';
      },
      renderStimulus: (c) => {
        resetStimulusStyle();
        stimulus.textContent = '';
        stimulus.style.backgroundColor = c;
        stimulus.style.borderRadius = '50%';
        stimulus.style.width = '110px';
        stimulus.style.height = '110px';
        stimulus.style.margin = '20px auto';
        stimulus.style.display = 'flex';
      },
      instructions: 'Presiona "AZUL" si ves ROJO, "ROJO" si ves AZUL, o "OTRO" para cualquier otro color (amarillo o verde).'
    },
    {
      name: 'Signos',
      stimuli: ['>', '/', '()', 'x', '&', '%'],
      getExpectedResponse: (s) => {
        if (s === '/') return '>';
        if (s === '>') return '/';
        if (s === '()') return 'x';
        if (s === 'x') return '()';
        return 'otro';
      },
      renderStimulus: (s) => {
        resetStimulusStyle();
        stimulus.textContent = s;
        stimulus.style.display = 'flex';
      },
      instructions: 'Marca ">" cuando aparece "/", "/" cuando aparece ">", "x" cuando aparece "()", y "OTRO" en cualquier otro símbolo (&, %).'
    },
  ];

  // --- UI helpers ---
  function resetStimulusStyle() {
    stimulus.style.borderRadius = '20px';
    stimulus.style.width = 'min(800px, 90%)';
    stimulus.style.height = '200px';
    stimulus.style.margin = '20px auto';
    stimulus.style.background = '';
    stimulus.style.backgroundColor = '';
    stimulus.textContent = '';
  }

  function showButtonsForStage(stageName) {
    const sectionSiNoOtro = document.getElementById('section-si-no-otro');
    const sectionColores = document.getElementById('section-colores');
    const sectionSignals = document.getElementById('section-signals');

    // Ocultar todas las secciones
    sectionSiNoOtro.classList.add('d-none');
    sectionColores.classList.add('d-none');
    sectionSignals.classList.add('d-none');

    // Mostrar la que corresponde
    if (stageName === 'Palabras') {
      sectionSiNoOtro.classList.remove('d-none');
    } else if (stageName === 'Colores Invertidos') {
      sectionColores.classList.remove('d-none');
    } else if (stageName === 'Signos') {
      sectionSignals.classList.remove('d-none');
    }
  }

  // --- Flujo de Etapa ---
  function showStageIntro(stage, index) {
    // Preparar pantalla de introducción de etapa
    document.getElementById('encabezado').classList.add('d-none');

    stimulus.style.display = 'none';
    results.innerHTML = '';
    stageTitle.textContent = `Etapa ${index + 1}: ${stage.name}`;
    stageInstructions.textContent = stage.instructions;
    stageProgress.textContent = `Etapa ${index + 1} de ${stages.length}`;

    // Mostrar intro
    stageIntro.classList.remove('d-none');

    beginStageBtn.onclick = () => {
      stageIntro.classList.add('d-none');
      runStage(stage);
    };
  }

  function runStage(stage) {
    // Reset de la etapa
    data = [];
    responded = false;
    results.innerHTML = '';
    startBtn.style.display = 'none';
    nextStageBtn.classList.add('d-none');
    showButtonsForStage(stage.name);

    running = true;
    stimulus.style.display = 'flex';

    // Primer estímulo
    nextTrial(stage);

    // Temporizador de 45s (no visible)
    stageTimer = setTimeout(() => {
      running = false;
      showResults(stage.name);
    }, STAGE_DURATION_MS);
  }

  function nextTrial(stage) {
    if (!running) return;
    resetStimulusStyle();
    responded = false;

    // Seleccionar y renderizar estímulo
    currentStimulus = stage.stimuli[Math.floor(Math.random() * stage.stimuli.length)];
    stage.renderStimulus(currentStimulus);
    trialStartTime = Date.now();
  }

  function recordResponse(response, stage) {
    if (!running || responded) return; // ignorar múltiples clics por estímulo
    responded = true;

    const expected = stage.getExpectedResponse(currentStimulus);
    const correct = response === expected;

    data.push({
      stimulus: currentStimulus,
      response,
      expected,
      correct,
      rt: Date.now() - trialStartTime
    });

    // Lanzar el siguiente estímulo inmediatamente
    nextTrial(stage);
  }

  function showResults(stageName) {
    // Limpieza
    if (stageTimer) clearTimeout(stageTimer);
    stimulus.style.display = 'none';
    showButtonsForStage(''); // ocultar botones

    // Métricas
    const correct = data.filter(d => d.correct).length;
    const total = data.length;
    const errors = total - correct;
    const correctRTs = data.filter(d => d.correct).map(d => d.rt);
    const avgRt = correctRTs.length
      ? correctRTs.reduce((a, b) => a + b, 0) / correctRTs.length
      : null;

    // Mostrar resultados (solo al final de la etapa)
    results.innerHTML = `
      <b>Etapa: ${stageName}</b><br>
      Ensayos: ${total}<br>
      ✅ Aciertos: ${correct}<br>
      ❌ Errores: ${errors}<br>
      ⏱️ Tiempo promedio (aciertos): ${avgRt !== null ? avgRt.toFixed(2) + ' ms' : 'N/A'}
    `;
  }

  // --- Listeners de respuesta (mapeados para evitar repetición) ---
  const responseMap = [
    [siBtn,   'si'],
    [noBtn,   'no'],
    [otroBtn, 'otro'],
    [rojoBtn, 'rojo'],
    [azulBtn, 'azul'],
    [otroColorBtn, 'otro'],
    [xlBtn,   '>'],
    [lBtn,    '/'],
    [xxBtn,   'x'],
    [otroSignoBtn, 'otro'],
  ];

  responseMap.forEach(([btn, resp]) => {
    btn.addEventListener('click', () => recordResponse(resp, stages[stageIndex]));
  });

  // --- Inicio / Navegación ---
  // Ocultar secciones al cargar
  showButtonsForStage('');

  startBtn.addEventListener('click', () => {
    stageIndex = 0;
    showStageIntro(stages[stageIndex], stageIndex);
  });

  nextStageBtn.addEventListener('click', () => {
    stageIndex++;
    if (stageIndex < stages.length) {
      showStageIntro(stages[stageIndex], stageIndex);
    } else {
      results.innerHTML = '<b>¡Juego finalizado!</b>';
      nextStageBtn.classList.add('d-none');
      startBtn.style.display = 'inline-block';
      showButtonsForStage('');
    }
  });
});
