/* ========================================================
   A ARCA DOS TRÊS GUARDIÕES DA ESCOLA — APPLICATION LOGIC
   ======================================================== */

// --- Global State ---
const gameState = {
  soundEnabled: true,
  voiceEnabled: true,
  currentScene: 0,
  
  // Enigmas completion state for each group (3 flashcards per mission)
  enigmas: {
    words: [false, false, false],
    numbers: [false, false, false],
    nature: [false, false, false]
  },

  // Disc solutions & current positions
  discs: {
    words: {
      target: ['L', 'I', 'V', 'R', 'O', 'S'],
      current: ['A', 'A', 'A', 'A', 'A', 'A'],
      unlocked: false
    },
    numbers: {
      target: [2, 4, 6, 7, 8],
      current: [0, 0, 0, 0, 0],
      unlocked: false
    },
    nature: {
      target: ['F', 'O', 'N', 'T', 'E', 'S'],
      current: ['A', 'A', 'A', 'A', 'A', 'A'],
      unlocked: false
    }
  },

  // 8 Levers binary state (0 = Down/Adormecida, 1 = Up/Ativada)
  levers: [0, 0, 0, 0, 0, 0, 0, 0],
  targetLevers: [1, 0, 1, 0, 1, 0, 1, 0],

  leverData: [
    { num: 1, sym: '☀️', name: 'Sol' },
    { num: 2, sym: '🌧️', name: 'Tempestade' },
    { num: 3, sym: '🦉', name: 'Coruja' },
    { num: 4, sym: '🪨', name: 'Rocha' },
    { num: 5, sym: '🌿', name: 'Broto' },
    { num: 6, sym: '🌪️', name: 'Vento' },
    { num: 7, sym: '💧', name: 'Gota' },
    { num: 8, sym: '🌫️', name: 'Névoa' }
  ]
};

// --- Story Scenes Data ---
const storyScenes = [
  {
    tag: "Cena 1 de 4: O Chamamento do Guardião",
    image: "assets/images/wizard_narrator.jpg",
    text: "Olá, pequenos exploradores! Aproximem-se sem receio. Eu sou o Guardião da vossa escola. Há muitos, muitos anos, quando este pátio onde vocês correm ainda era apenas relva e árvores antigas, escondi aqui um grande segredo… um tesouro verdadeiro, guardado com todo o cuidado para quando chegasse uma turma curiosa e corajosa como a vossa!"
  },
  {
    tag: "Cena 2 de 4: As Três Equipas da Turma",
    image: "assets/images/guardians_crests.jpg",
    text: "Para desvendar este mistério, a turma foi dividida em três equipas sagradas: os Guardiões das Palavras, mestres das letras e das rimas; os Guardiões dos Números, detetives dos cálculos e das regularidades; e os Guardiões da Natureza, protetores dos ciclos da terra. Lembrem-se da regra de ouro: ninguém no mundo consegue descobrir este segredo sozinho!"
  },
  {
    tag: "Cena 3 de 4: Os Três Discos Secretos",
    image: "assets/images/discs_mechanism.jpg",
    text: "Cada grupo tem em sua posse um artefato ancestral: o Disco das Palavras com 6 letras, o Disco dos Números com 5 algarismos e o Disco da Natureza com 6 letras. Cada grupo tem de resolver 3 enigmas encadeados para encontrar a combinação do seu disco e libertar o pergaminho que repousa no seu interior!"
  },
  {
    tag: "Cena 4 de 4: Escolham a Vossa Missão Sagrada",
    image: "assets/images/ancient_vault.jpg",
    text: "Chegou o momento decisivo! Cada equipa tem o seu desafio sagrado para desvendar o seu disco ancestral. Escolham democraticamente qual das três missões pretendem iniciar primeiro!"
  }
];

// --- Web Audio API Synthesizer (Zero Dependencies) ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSound(type) {
  if (!gameState.soundEnabled) return;
  initAudio();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;

    if (type === 'click') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.05);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'gear') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.setValueAtTime(220, now + 0.04);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'lever') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'unlock') {
      // Harmonic magical chime
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0, now);
        gain.gain.setValueAtTime(0.25, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.6);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.6);
      });
    } else if (type === 'victory') {
      const fanfare = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      fanfare.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.3, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.8);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.8);
      });
    } else if (type === 'error') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.setValueAtTime(110, now + 0.1);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch (e) {
    console.warn("Audio Context Warning:", e);
  }
}

// --- Group Mission Speeches for Scene 2 ---
const groupMissionSpeeches = {
  words: {
    title: "Guardiões das Palavras",
    text: "A primeira missão vai para os Guardiões das Palavras! Vocês são os exploradores das letras, dos livros e das rimas secretas. Sem vós, a história da escola perder-se-ia no vento! O vosso artefato é o Disco Alfabético de seis letras."
  },
  numbers: {
    title: "Guardiões dos Números",
    text: "A segunda missão é dos Guardiões dos Números! São os detetives das formas, das contagens rápidas e das distâncias. Têm o olho vivo para encontrar regularidades onde mais ninguém as vê! O vosso artefato é o Disco Numérico de cinco algarismos."
  },
  nature: {
    title: "Guardiões da Natureza",
    text: "A terceira missão é dos Guardiões da Natureza! Vocês são os guardiões do recreio, os amigos da terra e os mestres do ciclo da vida. Sem respeito e união pela natureza, nenhuma fechadura se move! O vosso artefato é o Disco da Natureza de seis letras."
  }
};

function resetAllListenButtons() {
  const btnWords = document.getElementById('btnListenWords');
  const btnNumbers = document.getElementById('btnListenNumbers');
  const btnNature = document.getElementById('btnListenNature');
  const btnDefault = document.getElementById('btnSpeakScene');

  if (btnWords) { btnWords.innerHTML = '<span>▶ Ouvir Missão</span>'; btnWords.classList.remove('playing'); }
  if (btnNumbers) { btnNumbers.innerHTML = '<span>▶ Ouvir Missão</span>'; btnNumbers.classList.remove('playing'); }
  if (btnNature) { btnNature.innerHTML = '<span>▶ Ouvir Missão</span>'; btnNature.classList.remove('playing'); }
  if (btnDefault) { btnDefault.innerHTML = '<span>▶ Ouvir Narração</span>'; }
}

function playGroupSpeech(groupKey) {
  const btn = document.getElementById(`btnListen${groupKey.charAt(0).toUpperCase() + groupKey.slice(1)}`);
  
  if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    resetAllListenButtons();
    return;
  }

  resetAllListenButtons();

  const speechData = groupMissionSpeeches[groupKey];
  if (!speechData) return;

  speakText(speechData.text, btn);

  if (btn) {
    btn.innerHTML = `<span>⏹ Parar</span>`;
    btn.classList.add('playing');
  }
}

let saveDebounceTimer = null;
let isServerStateLoaded = false;

// ========================================================
// ESTADO ÚNICO E SINCRONIZAÇÃO COLABORATIVA ENTRE COMPUTADORES
// ========================================================
let sharedGameState = {
  versao: "1.0",
  projeto: "A Arca dos Três Guardiões da Escola",
  data_atualizacao: "",
  cena_atual: 0,
  alunos_atribuidos: {
    palavras: "",
    numeros: "",
    natureza: ""
  },
  enigmas: {
    words: [false, false, false],
    numbers: [false, false, false],
    nature: [false, false, false]
  },
  discos: {
    words: ["A", "A", "A", "A", "A", "A"],
    numbers: [0, 0, 0, 0, 0],
    nature: ["A", "A", "A", "A", "A", "A"]
  },
  discos_destrancados: {
    words: false,
    numbers: false,
    nature: false
  },
  alavancas_cofre: [0, 0, 0, 0, 0, 0, 0, 0],
  cofre_aberto: false,
  respostas_enigmas: {
    words: {
      step1: {},
      step2: {},
      step3: {}
    },
    numbers: {
      step1: {},
      step2: {},
      step3: {}
    },
    nature: {
      step1: {},
      step2: {},
      step3: {}
    }
  }
};

let syncInterval = null;

// Gestão de passo ativo nos cartões de cada grupo (1, 2 ou 3)
const currentRollupStep = {
  words: 1,
  numbers: 1,
  nature: 1
};

// Flag de inicialização do rollup para respeitar a navegação do utilizador ao rever passos anteriores
const rollupInitialized = {
  words: false,
  numbers: false,
  nature: false
};


async function initGameArchive() {
  try {
    const res = await fetch(`/api/load-game?t=${Date.now()}`);
    if (res.ok) {
      const data = await res.json();
      if (data) {
        applySharedState(data);
      }
    }
  } catch (err) {
    console.warn("Aviso ao carregar dados do jogo, a usar armazenamento local:", err);
    try {
      const local = localStorage.getItem('guardioes_shared_state');
      if (local) {
        applySharedState(JSON.parse(local));
      }
    } catch (e) {}
  } finally {
    isServerStateLoaded = true;
  }

  // Ativar sincronização contínua a cada 3 segundos entre diferentes computadores da sala
  startSyncPolling();
}

function startSyncPolling() {
  if (syncInterval) clearInterval(syncInterval);
  syncInterval = setInterval(async () => {
    try {
      const res = await fetch(`/api/load-game?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.data_atualizacao && data.data_atualizacao !== sharedGameState.data_atualizacao) {
          applySharedState(data);
        }
      }
    } catch (e) {}
  }, 3000);
}

function applySharedState(data) {
  if (!data) return;
  sharedGameState = Object.assign({}, sharedGameState, data);

  // 1. Restaurar nomes dos alunos atribuídos (se o utilizador não estiver a escrever neles)
  if (data.alunos_atribuidos) {
    const w = document.getElementById('assignWords');
    const n = document.getElementById('assignNumbers');
    const nat = document.getElementById('assignNature');
    if (w && document.activeElement !== w && data.alunos_atribuidos.palavras !== undefined) {
      w.value = data.alunos_atribuidos.palavras;
    }
    if (n && document.activeElement !== n && data.alunos_atribuidos.numeros !== undefined) {
      n.value = data.alunos_atribuidos.numeros;
    }
    if (nat && document.activeElement !== nat && data.alunos_atribuidos.natureza !== undefined) {
      nat.value = data.alunos_atribuidos.natureza;
    }
  }

  // 2. Restaurar discos e segredos
  if (data.discos) {
    ['words', 'numbers', 'nature'].forEach(type => {
      const arr = data.discos[type];
      if (Array.isArray(arr)) {
        gameState.discs[type].current = [...arr];
        arr.forEach((val, i) => {
          const dial = document.getElementById(`dial_${type}_${i}`);
          if (dial) dial.textContent = val;
        });
      }
    });
  }

  // 3. Restaurar discos destrancados
  if (data.discos_destrancados) {
    ['words', 'numbers', 'nature'].forEach(type => {
      const isUnlocked = !!data.discos_destrancados[type];
      gameState.discs[type].unlocked = isUnlocked;

      const pill = document.getElementById(`pill${type.charAt(0).toUpperCase() + type.slice(1)}Status`);
      if (pill) {
        if (isUnlocked) {
          pill.className = 'disk-status-pill unlocked';
          pill.innerHTML = '<span>🔓 Disco Destrancado!</span>';
        } else {
          pill.className = 'disk-status-pill';
          pill.innerHTML = '<span>🔒 Disco Trancado</span>';
        }
      }

      const badge = document.getElementById(`badgeStatus${type.charAt(0).toUpperCase() + type.slice(1)}`);
      if (badge) {
        if (isUnlocked) {
          badge.className = 'team-status unlocked';
          badge.textContent = 'Destrancado ✓';
        } else {
          badge.className = 'team-status locked';
          badge.textContent = 'Bloqueado';
        }
      }

      const scrollBox = document.getElementById(`scroll${type.charAt(0).toUpperCase() + type.slice(1)}`);
      if (scrollBox) {
        if (isUnlocked) scrollBox.classList.remove('hidden');
        else scrollBox.classList.add('hidden');
      }

      updateVaultRelic(type);
    });
  }

  // 4. Restaurar alavancas da Arca
  if (Array.isArray(data.alavancas_cofre)) {
    data.alavancas_cofre.forEach((val, idx) => {
      gameState.levers[idx] = val;
      const cell = document.getElementById(`lever_cell_${idx}`);
      const stateDisp = document.getElementById(`lever_state_${idx}`);
      if (cell) {
        if (val === 1) cell.classList.add('active-1');
        else cell.classList.remove('active-1');
      }
      if (stateDisp) stateDisp.textContent = String(val);
    });
  }

  // 5. Restaurar estado dos enigmas concluídos
  if (data.enigmas) {
    gameState.enigmas.words = Array.isArray(data.enigmas.words) ? [...data.enigmas.words] : [false, false, false];
    gameState.enigmas.numbers = Array.isArray(data.enigmas.numbers) ? [...data.enigmas.numbers] : [false, false, false];
    gameState.enigmas.nature = Array.isArray(data.enigmas.nature) ? [...data.enigmas.nature] : [false, false, false];

    // Gerir passo ativo do rollup:
    // Apenas na primeira inicialização (ou arranque da página) posiciona no enigma mais avançado já alcançado.
    // Uma vez inicializado, se o aluno recuou para rever (Enigma 1 ou 2), RESPEITA a escolha do aluno e fica no anterior!
    ['words', 'numbers', 'nature'].forEach(grp => {
      const en = gameState.enigmas[grp];
      let maxAllowed = 1;
      if (en[1]) maxAllowed = 3;
      else if (en[0]) maxAllowed = 2;

      if (!rollupInitialized[grp]) {
        currentRollupStep[grp] = maxAllowed;
        rollupInitialized[grp] = true;
      } else {
        // Se o professor reiniciou o jogo, ajusta caso o passo atual exceda o permitido
        if (currentRollupStep[grp] > maxAllowed) {
          currentRollupStep[grp] = maxAllowed;
        }
        if (en[0] === false && en[1] === false) {
          rollupInitialized[grp] = false;
        }
      }
    });
  }
  restoreEnigmasUI();

  // 6. Restaurar respostas dos enigmas se existirem e não estiverem vazias
  if (data.respostas_enigmas) {
    sharedGameState.respostas_enigmas = Object.assign({}, sharedGameState.respostas_enigmas, data.respostas_enigmas);
    restoreAllEnigmaInputs();
  }

  // 7. Atualizar cartões do Hub
  updateMissionsHubUI();
}

function saveCurrentGameState(syncServer = true, immediate = false) {
  // BLOQUEIO FUNDAMENTAL: Nunca guardar nem sobrescrever o ficheiro central antes de o carregar
  if (!isServerStateLoaded) {
    console.warn("Gravação bloqueada: aguardando carregamento do ficheiro central jogos_guardioes.json.");
    return;
  }

  // Recolher todas as respostas dos enigmas para persistência
  collectAllEnigmaInputs();

  sharedGameState.cena_atual = gameState.currentScene;
  const w = document.getElementById('assignWords')?.value;
  const n = document.getElementById('assignNumbers')?.value;
  const nat = document.getElementById('assignNature')?.value;
  if (!sharedGameState.alunos_atribuidos) {
    sharedGameState.alunos_atribuidos = { palavras: '', numeros: '', natureza: '' };
  }
  if (w !== undefined && w.trim() !== '') sharedGameState.alunos_atribuidos.palavras = w.trim();
  if (n !== undefined && n.trim() !== '') sharedGameState.alunos_atribuidos.numeros = n.trim();
  if (nat !== undefined && nat.trim() !== '') sharedGameState.alunos_atribuidos.natureza = nat.trim();
  sharedGameState.enigmas = {
    words: [...gameState.enigmas.words],
    numbers: [...gameState.enigmas.numbers],
    nature: [...gameState.enigmas.nature]
  };
  sharedGameState.discos = {
    words: [...gameState.discs.words.current],
    numbers: [...gameState.discs.numbers.current],
    nature: [...gameState.discs.nature.current]
  };
  sharedGameState.discos_destrancados = {
    words: !!gameState.discs.words.unlocked,
    numbers: !!gameState.discs.numbers.unlocked,
    nature: !!gameState.discs.nature.unlocked
  };
  sharedGameState.alavancas_cofre = [...gameState.levers];
  sharedGameState.cofre_aberto = !!gameState.vaultUnlocked;
  sharedGameState.data_atualizacao = new Date().toISOString();

  // Persistir em localStorage
  try {
    localStorage.setItem('guardioes_shared_state', JSON.stringify(sharedGameState));
  } catch (e) {}

  // Sincronizar com o ficheiro central jogos_guardioes.json via servidor Python
  if (syncServer) {
    if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
    const doSync = async () => {
      try {
        await fetch('/api/save-game', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sharedGameState, null, 2)
        });
      } catch (err) {
        console.warn("Aviso ao guardar no ficheiro jogos_guardioes.json:", err);
      }
    };

    if (immediate) {
      doSync();
    } else {
      saveDebounceTimer = setTimeout(doSync, 250);
    }
  }
}

function saveAssignments() {
  saveCurrentGameState(true);
  updateMissionsHubUI();
}

// Disponibilizar funções globais
window.playGroupSpeech = playGroupSpeech;
window.saveAssignments = saveAssignments;
window.resetAllListenButtons = resetAllListenButtons;
window.switchTab = switchTab;
window.activateNextCard = activateNextCard;
window.checkWordsEnigma1 = checkWordsEnigma1;
window.checkWordsEnigma2 = checkWordsEnigma2;
window.checkWordsEnigma3 = checkWordsEnigma3;
window.checkNumbersEnigma1 = checkNumbersEnigma1;
window.selectNumberIntruder = selectNumberIntruder;
window.checkNumbersEnigma3 = checkNumbersEnigma3;
window.checkNatureEnigma1 = checkNatureEnigma1;
window.checkNatureEnigma2 = checkNatureEnigma2;
window.checkNatureEnigma3 = checkNatureEnigma3;
window.restoreEnigmasUI = restoreEnigmasUI;
window.testDisc = testDisc;
window.testVault = testVault;
window.resetLevers = resetLevers;
window.closeVictoryModal = closeVictoryModal;
window.updateScene = updateScene;
window.updateMissionsHubUI = updateMissionsHubUI;
window.rollupNext = rollupNext;
window.rollupPrev = rollupPrev;
window.goToRollupStep = goToRollupStep;
window.saveCurrentGameState = saveCurrentGameState;
window.collectEnigmaInputs = collectEnigmaInputs;
window.restoreEnigmaInputs = restoreEnigmaInputs;

// --- Text To Speech (Voz Masculina do Guardião) ---
function getGuardianVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // Filter Portuguese voices
  const ptVoices = voices.filter(v => v.lang.toLowerCase().startsWith('pt'));
  if (ptVoices.length === 0) return null;

  // Keywords that identify male voices
  const maleKeywords = ['duarte', 'antonio', 'antónio', 'daniel', 'manuel', 'joão', 'joao', 'cristiano', 'fábio', 'fabio', 'david', 'male', 'homem', 'george', 'alvaro', 'álvaro'];
  const femaleKeywords = ['raquel', 'maria', 'fernanda', 'heloisa', 'francisca', 'leticia', 'vitoria', 'female', 'mulher', 'luciana', 'yara', 'inês', 'ines', 'catarina', 'camila', 'clara'];

  // 1. Prioridade: Voz masculina de Portugal (PT-PT)
  const ptPtMale = ptVoices.find(v => 
    v.lang.toLowerCase().includes('pt-pt') && 
    maleKeywords.some(kw => v.name.toLowerCase().includes(kw))
  );
  if (ptPtMale) return ptPtMale;

  // 2. Prioridade: Qualquer voz masculina em Português
  const anyPtMale = ptVoices.find(v => 
    maleKeywords.some(kw => v.name.toLowerCase().includes(kw))
  );
  if (anyPtMale) return anyPtMale;

  // 3. Prioridade: Voz PT-PT que não seja explicitamente feminina
  const ptPtNotFemale = ptVoices.find(v => 
    v.lang.toLowerCase().includes('pt-pt') && 
    !femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))
  );
  if (ptPtNotFemale) return ptPtNotFemale;

  // 4. Prioridade: Qualquer voz PT não feminina
  const anyNotFemale = ptVoices.find(v => 
    !femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))
  );
  if (anyNotFemale) return anyNotFemale;

  return ptVoices[0];
}

function speakText(text, callingBtn = null) {
  if (!('speechSynthesis' in window)) return;
  
  window.speechSynthesis.cancel();

  const cleanedText = text
    .replace(/[“”"«»]/g, '')
    .replace(/…/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  const utterance = new SpeechSynthesisUtterance(cleanedText);
  utterance.lang = 'pt-PT';
  utterance.rate = 0.92; // Cadência solene e pausada de guardião
  utterance.pitch = 0.80; // Tom mais grave e encorpado masculino (Feiticeiro/Guardião)

  const guardianVoice = getGuardianVoice();
  if (guardianVoice) {
    utterance.voice = guardianVoice;
  }

  const speakBtn = callingBtn || document.getElementById('btnSpeakScene');
  utterance.onstart = () => {
    if (speakBtn) {
      if (speakBtn.id === 'btnSpeakScene') {
        speakBtn.innerHTML = '<span>⏹ Parar Narração</span>';
      } else {
        speakBtn.innerHTML = '<span>⏹ Parar Narração</span>';
        speakBtn.classList.add('playing');
      }
    }
  };
  utterance.onend = () => {
    resetAllListenButtons();
  };
  utterance.onerror = () => {
    resetAllListenButtons();
  };

  window.speechSynthesis.speak(utterance);
}

// --- Toast Notifications ---
function showToast(msg) {
  const toast = document.getElementById('audioToast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

// --- Missions Hub Dynamic UI Updater ---
function updateMissionsHubUI() {
  const wVal = document.getElementById('assignWords')?.value?.trim();
  const nVal = document.getElementById('assignNumbers')?.value?.trim();
  const natVal = document.getElementById('assignNature')?.value?.trim();

  const hubW = document.getElementById('hubTeamWords');
  const hubN = document.getElementById('hubTeamNumbers');
  const hubNat = document.getElementById('hubTeamNature');

  if (hubW) hubW.textContent = wVal ? wVal : 'Toda a Turma';
  if (hubN) hubN.textContent = nVal ? nVal : 'Toda a Turma';
  if (hubNat) hubNat.textContent = natVal ? natVal : 'Toda a Turma';

  const wStat = document.getElementById('hubStatusWords');
  const nStat = document.getElementById('hubStatusNumbers');
  const natStat = document.getElementById('hubStatusNature');

  if (wStat) {
    if (gameState.discs.words.unlocked) {
      wStat.textContent = '🔓 Destrancado ✓';
      wStat.classList.add('unlocked');
    } else {
      wStat.textContent = '🔒 Trancado';
      wStat.classList.remove('unlocked');
    }
  }

  if (nStat) {
    if (gameState.discs.numbers.unlocked) {
      nStat.textContent = '🔓 Destrancado ✓';
      nStat.classList.add('unlocked');
    } else {
      nStat.textContent = '🔒 Trancado';
      nStat.classList.remove('unlocked');
    }
  }

  if (natStat) {
    if (gameState.discs.nature.unlocked) {
      natStat.textContent = '🔓 Destrancado ✓';
      natStat.classList.add('unlocked');
    } else {
      natStat.textContent = '🔒 Trancado';
      natStat.classList.remove('unlocked');
    }
  }
}

// --- Tab Switching Navigation ---
function switchTab(tabId) {
  try {
    sessionStorage.setItem('guardioes_last_tab', tabId);
  } catch (e) {}
  playSound('click');
  
  // Parar narração ao mudar de aba
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  resetAllListenButtons();

  if (tabId === 'tab-missions') {
    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.remove('active');
    });
    const storyPanel = document.getElementById('tab-story');
    if (storyPanel) {
      storyPanel.classList.add('active');
    }
    updateScene(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (tabId === 'tab-story') {
    if (gameState.currentScene === 3) {
      updateScene(0);
    }
  }

  document.querySelectorAll('.view-panel').forEach(panel => {
    panel.classList.remove('active');
  });
  const target = document.getElementById(tabId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const btnTab = btn.getAttribute('data-tab');
    if (tabId === 'tab-words' || tabId === 'tab-numbers' || tabId === 'tab-nature') {
      btn.classList.toggle('active', btnTab === 'tab-missions');
    } else {
      btn.classList.toggle('active', btnTab === tabId);
    }
  });
}

// --- Story Carousel Logic ---
function updateScene(idx, save = true) {
  gameState.currentScene = idx;
  const scene = storyScenes[idx];
  
  // Parar qualquer narração anterior ao mudar de cena (o professor clica quando desejar)
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  resetAllListenButtons();

  const defaultTheater = document.getElementById('storyDefaultTheater');
  const scene2Theater = document.getElementById('scene2TeamsTheater');
  const scene4Theater = document.getElementById('scene4MissionsTheater');

  if (idx === 1) {
    // Show Scene 2 (3 Flashcards presentation & assignment view - exactly as it was)
    if (defaultTheater) {
      defaultTheater.classList.add('hidden');
      defaultTheater.style.display = 'none';
    }
    if (scene4Theater) {
      scene4Theater.classList.add('hidden');
      scene4Theater.style.display = 'none';
    }
    if (scene2Theater) {
      scene2Theater.classList.remove('hidden');
      scene2Theater.style.display = 'flex';
    }
  } else if (idx === 3) {
    // Show Scene 4 (The new screen immediately following Scene 3 - Missions Hub)
    if (defaultTheater) {
      defaultTheater.classList.add('hidden');
      defaultTheater.style.display = 'none';
    }
    if (scene2Theater) {
      scene2Theater.classList.add('hidden');
      scene2Theater.style.display = 'none';
    }
    if (scene4Theater) {
      scene4Theater.classList.remove('hidden');
      scene4Theater.style.display = 'flex';
    }
    updateMissionsHubUI();
  } else {
    // Show standard theater: Scene 1 (Chamamento) or Scene 3 (Discos Secretos - exactly as it was)
    if (scene2Theater) {
      scene2Theater.classList.add('hidden');
      scene2Theater.style.display = 'none';
    }
    if (scene4Theater) {
      scene4Theater.classList.add('hidden');
      scene4Theater.style.display = 'none';
    }
    if (defaultTheater) {
      defaultTheater.classList.remove('hidden');
      defaultTheater.style.display = 'grid';
    }

    const imgElem = document.getElementById('sceneImage');
    const tagElem = document.getElementById('sceneTag');
    const textElem = document.getElementById('sceneSubtitle');

    if (imgElem) imgElem.src = scene.image;
    if (tagElem) tagElem.textContent = scene.tag;
    if (textElem) textElem.textContent = `"${scene.text}"`;
  }

  const prevBtn = document.getElementById('btnPrevScene');
  const nextBtn = document.getElementById('btnNextScene');

  if (prevBtn) prevBtn.disabled = (idx === 0);
  if (nextBtn) {
    if (idx === 0) {
      nextBtn.textContent = "Continuar (Cena 2) ›";
    } else if (idx === 1) {
      nextBtn.textContent = "Continuar (Cena 3) ›";
    } else if (idx === 2) {
      nextBtn.textContent = "Continuar para as Missões (Cena 4) ›";
    } else if (idx === 3) {
      nextBtn.textContent = "🔐 Ir para o Cofre Final ›";
    }
  }

  // Update dots
  const dotsContainer = document.getElementById('sceneDots');
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    storyScenes.forEach((_, sIdx) => {
      const dot = document.createElement('span');
      dot.className = `dot ${sIdx === idx ? 'active' : ''}`;
      dot.onclick = () => updateScene(sIdx);
      dotsContainer.appendChild(dot);
    });
  }

  // Sincronizar botões do menu superior
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const btnTab = btn.getAttribute('data-tab');
    if (idx === 3) {
      btn.classList.toggle('active', btnTab === 'tab-missions');
    } else {
      btn.classList.toggle('active', btnTab === 'tab-story');
    }
  });

  if (save && isServerStateLoaded && typeof saveCurrentGameState === 'function') {
    saveCurrentGameState(true);
  }
}

// ========================================================
// SISTEMA PEDAGÓGICO DE ENIGMAS E DESBLOQUEIO SEQUENCIAL
// ========================================================

function showEnigmaFeedback(elemId, type, message) {
  const fb = document.getElementById(elemId);
  if (!fb) return;
  fb.className = `enigma-feedback active ${type}`;
  fb.innerHTML = message;
}

function clearEnigmaFeedback(elemId) {
  const fb = document.getElementById(elemId);
  if (!fb) return;
  fb.className = 'enigma-feedback';
  fb.innerHTML = '';
}

function normalizeInput(val) {
  return (val || '').toString().trim().toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

// Desbloqueia e avança para o enigma seguinte
function activateNextCard(group, stepNum) {
  playSound('click');
  const cardElem = document.getElementById(`card${group.charAt(0).toUpperCase() + group.slice(1)}${stepNum}`);
  if (cardElem) {
    cardElem.classList.remove('locked');
    cardElem.classList.add('active');
    cardElem.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Marcar avanço do passo anterior no estado
  const prevStep = stepNum - 1;
  if (gameState.enigmas[group]) {
    gameState.enigmas[group][prevStep - 1] = true;
  }
  saveCurrentGameState(true);
}

// ----------------------------------------------------
// 1. GUARDIÕES DAS PALAVRAS
// ----------------------------------------------------
function checkWordsEnigma1() {
  initAudio();
  const inp1 = normalizeInput(document.getElementById('inputWords1_1')?.value);
  const inp2 = normalizeInput(document.getElementById('inputWords1_2')?.value);

  if (!inp1 || !inp2) {
    playSound('error');
    showEnigmaFeedback('feedbackWords1', 'error', '⚠️ Preencham a 1.ª e a 2.ª letras antes de verificar.');
    return;
  }

  if (inp1 === 'L' && inp2 === 'I') {
    gameState.enigmas.words[0] = true;
    playSound('unlock');
    showEnigmaFeedback('feedbackWords1', 'success', '✨ Excelente decomposição! Descobriram as letras <strong>L</strong> e <strong>I</strong>.');
    
    const clue = document.getElementById('clueWords1');
    if (clue) clue.classList.remove('hidden');

    const nextBtn = document.getElementById('btnNextWords1');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.innerHTML = '<span>Avançar para o Enigma 2 ›</span>';
    }

    const nextCard = document.getElementById('cardWords2');
    if (nextCard) {
      nextCard.classList.remove('locked');
      nextCard.classList.add('active');
    }

    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackWords1', 'error', 'Tentem novamente! Lembrem-se: <em>Lu-ar</em> dá a letra <strong>L</strong> e <em>I-lu-são</em> dá a letra <strong>I</strong>.');
  }
}

function checkWordsEnigma2() {
  initAudio();
  if (!gameState.enigmas.words[0]) {
    playSound('error');
    showToast('🔒 Resolvam primeiro o Enigma 1!');
    return;
  }

  const inp1 = normalizeInput(document.getElementById('inputWords2_1')?.value);
  const inp2 = normalizeInput(document.getElementById('inputWords2_2')?.value);

  if (!inp1 || !inp2) {
    playSound('error');
    showEnigmaFeedback('feedbackWords2', 'error', '⚠️ Preencham as letras iniciais dos dois antónimos.');
    return;
  }

  const isFalsoOk = (inp1 === 'V' || inp1 === 'VERDADEIRO');
  const isLentoOk = (inp2 === 'R' || inp2 === 'RAPIDO');

  if (isFalsoOk && isLentoOk) {
    gameState.enigmas.words[1] = true;
    playSound('unlock');
    showEnigmaFeedback('feedbackWords2', 'success', '✨ Abstração perfeita! Antónimos filtrados: <strong>Verdadeiro (V)</strong> e <strong>Rápido (R)</strong>.');

    const clue = document.getElementById('clueWords2');
    if (clue) clue.classList.remove('hidden');

    const nextBtn = document.getElementById('btnNextWords2');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.innerHTML = '<span>Avançar para o Enigma 3 ›</span>';
    }

    const nextCard = document.getElementById('cardWords3');
    if (nextCard) {
      nextCard.classList.remove('locked');
      nextCard.classList.add('active');
    }

    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackWords2', 'error', 'Revejam com atenção: o contrário de Falso é <strong>Verdadeiro (letra V)</strong> e o de Lento é <strong>Rápido (letra R)</strong>.');
  }
}

function checkWordsEnigma3() {
  initAudio();
  if (!gameState.enigmas.words[1]) {
    playSound('error');
    showToast('🔒 Resolvam primeiro o Enigma 2!');
    return;
  }

  const word = normalizeInput(document.getElementById('inputWords3')?.value);

  if (!word) {
    playSound('error');
    showEnigmaFeedback('feedbackWords3', 'error', '⚠️ Digitem a palavra de 6 letras.');
    return;
  }

  if (word === 'LIVROS') {
    gameState.enigmas.words[2] = true;
    playSound('victory');
    showEnigmaFeedback('feedbackWords3', 'success', '🏆 Brilhante! Decifraram a Palavra Sagrada: <strong>L · I · V · R · O · S</strong>!');

    const hint = document.getElementById('targetHintWords');
    if (hint) hint.classList.remove('hidden');

    const alert = document.getElementById('actionAlertWords');
    if (alert) alert.classList.remove('hidden');

    showToast('🎉 Parabéns Guardiões das Palavras! Rodem agora o vosso Disco para LIVROS!');
    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackWords3', 'error', 'A palavra ainda não está certa. Sigam a receita: L - I - V - R + vogal circular (O) + plural de Livro (S).');
  }
}

// ----------------------------------------------------
// 2. GUARDIÕES DOS NÚMEROS
// ----------------------------------------------------
function checkNumbersEnigma1() {
  initAudio();
  const v1 = parseInt(document.getElementById('numAns1_1')?.value, 10);
  const v2 = parseInt(document.getElementById('numAns1_2')?.value, 10);
  const v3 = parseInt(document.getElementById('numAns1_3')?.value, 10);
  const v4 = parseInt(document.getElementById('numAns1_4')?.value, 10);
  const v5 = parseInt(document.getElementById('numAns1_5')?.value, 10);
  const v6 = parseInt(document.getElementById('numAns1_6')?.value, 10);

  const targets = [6, 7, 4, 2, 8, 5];
  const vals = [v1, v2, v3, v4, v5, v6];

  if (vals.some(v => isNaN(v))) {
    playSound('error');
    showEnigmaFeedback('feedbackNumbers1', 'error', '⚠️ Preencham todos os 6 cálculos antes de verificar.');
    return;
  }

  const isAllCorrect = vals.every((v, i) => v === targets[i]);

  if (isAllCorrect) {
    gameState.enigmas.numbers[0] = true;
    playSound('unlock');
    showEnigmaFeedback('feedbackNumbers1', 'success', '✨ Cálculos perfeitos! Os 6 números descobertos são: <strong>6, 7, 4, 2, 8, 5</strong>.');

    const clue = document.getElementById('clueNumbers1');
    if (clue) clue.classList.remove('hidden');

    const nextBtn = document.getElementById('btnNextNumbers1');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.innerHTML = '<span>Avançar para o Enigma 2 ›</span>';
    }

    const nextCard = document.getElementById('cardNumber2');
    if (nextCard) {
      nextCard.classList.remove('locked');
      nextCard.classList.add('active');
    }

    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackNumbers1', 'error', 'Alguns cálculos não estão certos. Verifiquem: 24÷4, a sequência de ímpares (1,3,5,...), lados do quadrado, 5-3, algarismo das unidades de 358 e 12-7.');
  }
}

function selectNumberIntruder(num, playAudio = true) {
  if (playAudio) {
    initAudio();
    playSound('click');
  }
  [2, 4, 5, 6, 7, 8].forEach(n => {
    const btn = document.getElementById(`tok_${n}`);
    if (btn) {
      btn.classList.remove('eliminated', 'official');
      if (String(n) === String(num)) {
        btn.classList.add('eliminated');
        btn.title = `Número ${num} escolhido como intruso`;
      } else {
        btn.classList.add('official');
      }
    }
  });
  if (sharedGameState && sharedGameState.respostas_enigmas) {
    if (!sharedGameState.respostas_enigmas.numbers) sharedGameState.respostas_enigmas.numbers = {};
    if (!sharedGameState.respostas_enigmas.numbers.step2) sharedGameState.respostas_enigmas.numbers.step2 = {};
    sharedGameState.respostas_enigmas.numbers.step2.intruder = parseInt(num, 10) || num;
  }
}

function checkNumbersEnigma3() {
  initAudio();
  if (!gameState.enigmas.numbers[1]) {
    playSound('error');
    showToast('🔒 Eliminem primeiro o intruso no Enigma 2!');
    return;
  }

  const p1 = parseInt(document.getElementById('numPos1')?.value, 10);
  const p2 = parseInt(document.getElementById('numPos2')?.value, 10);
  const p3 = parseInt(document.getElementById('numPos3')?.value, 10);
  const p4 = parseInt(document.getElementById('numPos4')?.value, 10);
  const p5 = parseInt(document.getElementById('numPos5')?.value, 10);

  const targetOrder = [2, 4, 6, 7, 8];
  const userOrder = [p1, p2, p3, p4, p5];

  if (userOrder.some(v => isNaN(v))) {
    playSound('error');
    showEnigmaFeedback('feedbackNumbers3', 'error', '⚠️ Preencham as 5 posições por ordem crescente.');
    return;
  }

  const isOk = userOrder.every((v, idx) => v === targetOrder[idx]);

  if (isOk) {
    gameState.enigmas.numbers[2] = true;
    playSound('victory');
    showEnigmaFeedback('feedbackNumbers3', 'success', '🏆 Sequência correta! Código dos Números: <strong>2 · 4 · 6 · 7 · 8</strong>!');

    const hint = document.getElementById('targetHintNumbers');
    if (hint) hint.classList.remove('hidden');

    const alert = document.getElementById('actionAlertNumbers');
    if (alert) alert.classList.remove('hidden');

    showToast('🎉 Parabéns Guardiões dos Números! Rodem agora o vosso Disco para 2 - 4 - 6 - 7 - 8!');
    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackNumbers3', 'error', 'A ordem deve ser estritamente crescente (do menor para o maior): 2 ➔ 4 ➔ 6 ➔ 7 ➔ 8.');
  }
}

// ----------------------------------------------------
// 3. GUARDIÕES DA NATUREZA
// ----------------------------------------------------
function checkNatureEnigma1() {
  initAudio();
  const sEvap = document.getElementById('stage_evap')?.value;
  const sCond = document.getElementById('stage_cond')?.value;
  const sPrec = document.getElementById('stage_prec')?.value;
  const sEsco = document.getElementById('stage_esco')?.value;

  if (!sEvap || !sCond || !sPrec || !sEsco) {
    playSound('error');
    showEnigmaFeedback('feedbackNature1', 'error', '⚠️ Atribuam a posição (1.º a 4.º) a todas as 4 etapas da água.');
    return;
  }

  if (sEvap === '1' && sCond === '2' && sPrec === '3' && sEsco === '4') {
    gameState.enigmas.nature[0] = true;
    playSound('unlock');
    showEnigmaFeedback('feedbackNature1', 'success', '✨ Viagem da água ordenada com perfeição! 1-Evaporação (⭐) ➔ 2-Condensação (🔺) ➔ 3-Precipitação (⚪) ➔ 4-Escoamento (🟦).');

    const clue = document.getElementById('clueNature1');
    if (clue) clue.classList.remove('hidden');

    const nextBtn = document.getElementById('btnNextNature1');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.innerHTML = '<span>Avançar para o Enigma 2 ›</span>';
    }

    const nextCard = document.getElementById('cardNature2');
    if (nextCard) {
      nextCard.classList.remove('locked');
      nextCard.classList.add('active');
    }

    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackNature1', 'error', 'A ordem natural do ciclo não é essa. Lembrem-se: 1.º o Sol aquece e a água evapora (⭐); 2.º o vapor arrefece e forma nuvens (🔺); 3.º chove (⚪); 4.º corre pelos rios (🟦).');
  }
}

function checkNatureEnigma2() {
  initAudio();
  if (!gameState.enigmas.nature[0]) {
    playSound('error');
    showToast('🔒 Resolvam primeiro o Enigma 1 da Natureza!');
    return;
  }

  const inp1 = normalizeInput(document.getElementById('inputNat2_1')?.value);
  const inp2 = normalizeInput(document.getElementById('inputNat2_2')?.value);

  if (!inp1 || !inp2) {
    playSound('error');
    showEnigmaFeedback('feedbackNature2', 'error', '⚠️ Preencham a letra inicial dos dois protetores da terra.');
    return;
  }

  if (inp1 === 'E' && inp2 === 'S') {
    gameState.enigmas.nature[1] = true;
    playSound('unlock');
    showEnigmaFeedback('feedbackNature2', 'success', '✨ Reconhecimento de padrões concluído! Protetores: <strong>E</strong> (Ervilhaca) e <strong>S</strong> (Sobreiro). Letras sagradas: <strong>F - O - N - T - E - S</strong>!');

    const clue = document.getElementById('clueNature2');
    if (clue) clue.classList.remove('hidden');

    const nextBtn = document.getElementById('btnNextNature2');
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.innerHTML = '<span>Avançar para o Enigma 3 ›</span>';
    }

    const nextCard = document.getElementById('cardNature3');
    if (nextCard) {
      nextCard.classList.remove('locked');
      nextCard.classList.add('active');
    }

    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackNature2', 'error', 'Revejam as letras iniciais: a <strong>E</strong>rvilhaca começa por <strong>E</strong> e o <strong>S</strong>obreiro começa por <strong>S</strong>.');
  }
}

function checkNatureEnigma3() {
  initAudio();
  if (!gameState.enigmas.nature[1]) {
    playSound('error');
    showToast('🔒 Descubram primeiro os protetores no Enigma 2!');
    return;
  }

  const word = normalizeInput(document.getElementById('inputNature3')?.value);

  if (!word) {
    playSound('error');
    showEnigmaFeedback('feedbackNature3', 'error', '⚠️ Digitem a Palavra Sagrada da Natureza.');
    return;
  }

  if (word === 'FONTES') {
    gameState.enigmas.nature[2] = true;
    playSound('victory');
    showEnigmaFeedback('feedbackNature3', 'success', '🏆 Extraordinário! A Palavra Sagrada da Natureza é <strong>F · O · N · T · E · S</strong>!');

    const hint = document.getElementById('targetHintNature');
    if (hint) hint.classList.remove('hidden');

    const alert = document.getElementById('actionAlertNature');
    if (alert) alert.classList.remove('hidden');

    showToast('🎉 Parabéns Guardiões da Natureza! Rodem agora o vosso Disco para FONTES!');
    saveCurrentGameState(true);
  } else {
    playSound('error');
    showEnigmaFeedback('feedbackNature3', 'error', 'A palavra ainda não está correta. Juntem as 6 letras sagradas: F - O - N - T - E - S!');
  }
}

// ----------------------------------------------------
// NAVEGAÇÃO ROLLUP ENTRE CARTÕES (ANTERIOR / SEGUINTE & STEPPER)
// ----------------------------------------------------

function getGroupCardIds(group) {
  if (group === 'words') return ['cardWords1', 'cardWords2', 'cardWords3'];
  if (group === 'numbers') return ['cardNumber1', 'cardNumber2', 'cardNumber3'];
  return ['cardNature1', 'cardNature2', 'cardNature3'];
}

function getGroupCap(group) {
  if (group === 'words') return 'Words';
  if (group === 'numbers') return 'Numbers';
  return 'Nature';
}

function updateRollupUI(group) {
  const cap = getGroupCap(group);
  const cardIds = getGroupCardIds(group);
  const curStep = currentRollupStep[group] || 1;
  const en = (gameState.enigmas && gameState.enigmas[group]) || [false, false, false];
  const step2Unlocked = !!en[0];
  const step3Unlocked = !!en[1];

  // 1. Alternar visibilidade Rollup dos 3 cartões (apenas 1 aberto de cada vez)
  cardIds.forEach((id, idx) => {
    const card = document.getElementById(id);
    if (!card) return;
    const cardStep = idx + 1;
    if (cardStep === curStep) {
      card.classList.remove('rollup-hidden');
      card.classList.add('rollup-active');
    } else {
      card.classList.remove('rollup-active');
      card.classList.add('rollup-hidden');
    }
  });

  // 2. Atualizar Stepper Rollup no topo
  for (let i = 1; i <= 3; i++) {
    const tab = document.getElementById(`tabStep${cap}${i}`);
    const lock = document.getElementById(`lockIcon${cap}${i}`);
    if (tab) {
      tab.classList.toggle('active', curStep === i);
      if (i === 1) {
        tab.classList.remove('locked');
        tab.classList.add('unlocked');
      } else if (i === 2) {
        tab.classList.toggle('unlocked', step2Unlocked);
        tab.classList.toggle('locked', !step2Unlocked);
        if (lock) lock.style.display = step2Unlocked ? 'none' : 'inline';
      } else if (i === 3) {
        tab.classList.toggle('unlocked', step3Unlocked);
        tab.classList.toggle('locked', !step3Unlocked);
        if (lock) lock.style.display = step3Unlocked ? 'none' : 'inline';
      }
    }
  }

  // Linhas do stepper
  const line1 = document.getElementById(`lineStep${cap}1`);
  if (line1) line1.classList.toggle('active', step2Unlocked);
  const line2 = document.getElementById(`lineStep${cap}2`);
  if (line2) line2.classList.toggle('active', step3Unlocked);

  // 3. Atualizar Botões de Avanço / Próximo nos cartões
  const btnNext1 = document.getElementById(`btnNext${cap}1`);
  if (btnNext1) {
    btnNext1.disabled = false;
    btnNext1.innerHTML = '<span>Guardar e Avançar ›</span>';
  }

  const btnNext2 = document.getElementById(`btnNext${cap}2`);
  if (btnNext2) {
    btnNext2.disabled = false;
    btnNext2.innerHTML = '<span>Guardar e Avançar ›</span>';
  }

  // Alertas de ação no Enigma 3
  const alertAction = document.getElementById(`actionAlert${cap}`);
  if (alertAction) alertAction.classList.remove('hidden');
}

// ----------------------------------------------------
// PERSISTÊNCIA DAS RESPOSTAS DOS ENIGMAS NO JSON
// ----------------------------------------------------
function collectAllEnigmaInputs() {
  if (!isServerStateLoaded) return;
  if (!sharedGameState.respostas_enigmas) {
    sharedGameState.respostas_enigmas = {
      words: { step1: {}, step2: {}, step3: {} },
      numbers: { step1: {}, step2: {}, step3: {} },
      nature: { step1: {}, step2: {}, step3: {} }
    };
  }
  collectEnigmaInputs('words');
  collectEnigmaInputs('numbers');
  collectEnigmaInputs('nature');
}

function collectEnigmaInputs(group, step) {
  if (!sharedGameState.respostas_enigmas) {
    sharedGameState.respostas_enigmas = {
      words: { step1: {}, step2: {}, step3: {} },
      numbers: { step1: {}, step2: {}, step3: {} },
      nature: { step1: {}, step2: {}, step3: {} }
    };
  }
  if (!sharedGameState.respostas_enigmas[group]) {
    sharedGameState.respostas_enigmas[group] = { step1: {}, step2: {}, step3: {} };
  }

  const grpData = sharedGameState.respostas_enigmas[group];

  if (group === 'words') {
    if (!step || step === 1) {
      const el1 = document.getElementById('inputWords1_1');
      const el2 = document.getElementById('inputWords1_2');
      if (el1 || el2) {
        if (!grpData.step1) grpData.step1 = {};
        if (el1 && el1.value.trim() !== '') {
          grpData.step1.inputWords1_1 = el1.value.trim().toUpperCase();
        }
        if (el2 && el2.value.trim() !== '') {
          grpData.step1.inputWords1_2 = el2.value.trim().toUpperCase();
        }
      }
    }
    if (!step || step === 2) {
      const el1 = document.getElementById('inputWords2_1');
      const el2 = document.getElementById('inputWords2_2');
      if (el1 || el2) {
        if (!grpData.step2) grpData.step2 = {};
        if (el1 && el1.value.trim() !== '') {
          grpData.step2.inputWords2_1 = el1.value.trim().toUpperCase();
        }
        if (el2 && el2.value.trim() !== '') {
          grpData.step2.inputWords2_2 = el2.value.trim().toUpperCase();
        }
      }
    }
    if (!step || step === 3) {
      const el3 = document.getElementById('inputWords3');
      if (el3 && el3.value.trim() !== '') {
        if (!grpData.step3) grpData.step3 = {};
        grpData.step3.inputWords3 = el3.value.trim().toUpperCase();
      }
    }
  } else if (group === 'numbers') {
    if (!step || step === 1) {
      if (!grpData.step1) grpData.step1 = {};
      for (let i = 1; i <= 6; i++) {
        const inp = document.getElementById(`numAns1_${i}`);
        if (inp && inp.value.trim() !== '') {
          grpData.step1[`numAns1_${i}`] = inp.value.trim();
        }
      }
    }
    if (!step || step === 2) {
      const el = document.querySelector('#tokensIntruderContainer button.eliminated');
      if (el) {
        if (!grpData.step2) grpData.step2 = {};
        grpData.step2.intruder = parseInt(el.textContent.trim(), 10) || el.textContent.trim();
      }
    }
    if (!step || step === 3) {
      if (!grpData.step3) grpData.step3 = {};
      for (let i = 1; i <= 5; i++) {
        const inp = document.getElementById(`numPos${i}`);
        if (inp && inp.value.trim() !== '') {
          grpData.step3[`numPos${i}`] = inp.value.trim();
        }
      }
    }
  } else if (group === 'nature') {
    if (!step || step === 1) {
      if (!grpData.step1) grpData.step1 = {};
      ['stage_evap', 'stage_cond', 'stage_prec', 'stage_esco'].forEach(id => {
        const sel = document.getElementById(id);
        if (sel && sel.value) {
          grpData.step1[id] = sel.value;
        }
      });
    }
    if (!step || step === 2) {
      const el1 = document.getElementById('inputNat2_1');
      const el2 = document.getElementById('inputNat2_2');
      if (el1 || el2) {
        if (!grpData.step2) grpData.step2 = {};
        if (el1 && el1.value.trim() !== '') {
          grpData.step2.inputNat2_1 = el1.value.trim().toUpperCase();
        }
        if (el2 && el2.value.trim() !== '') {
          grpData.step2.inputNat2_2 = el2.value.trim().toUpperCase();
        }
      }
    }
    if (!step || step === 3) {
      const el3 = document.getElementById('inputNature3');
      if (el3 && el3.value.trim() !== '') {
        if (!grpData.step3) grpData.step3 = {};
        grpData.step3.inputNature3 = el3.value.trim().toUpperCase();
      }
    }
  }
}

function restoreAllEnigmaInputs() {
  restoreEnigmaInputs('words');
  restoreEnigmaInputs('numbers');
  restoreEnigmaInputs('nature');
}

function restoreEnigmaInputs(group, step) {
  const resp = sharedGameState?.respostas_enigmas?.[group];
  if (!resp) return;

  if (group === 'words') {
    if ((!step || step === 1) && resp.step1) {
      const i1 = document.getElementById('inputWords1_1');
      const i2 = document.getElementById('inputWords1_2');
      if (i1 && resp.step1.inputWords1_1 !== undefined && resp.step1.inputWords1_1 !== '' && document.activeElement !== i1) {
        i1.value = resp.step1.inputWords1_1;
      }
      if (i2 && resp.step1.inputWords1_2 !== undefined && resp.step1.inputWords1_2 !== '' && document.activeElement !== i2) {
        i2.value = resp.step1.inputWords1_2;
      }
    }
    if ((!step || step === 2) && resp.step2) {
      const i1 = document.getElementById('inputWords2_1');
      const i2 = document.getElementById('inputWords2_2');
      if (i1 && resp.step2.inputWords2_1 !== undefined && resp.step2.inputWords2_1 !== '' && document.activeElement !== i1) {
        i1.value = resp.step2.inputWords2_1;
      }
      if (i2 && resp.step2.inputWords2_2 !== undefined && resp.step2.inputWords2_2 !== '' && document.activeElement !== i2) {
        i2.value = resp.step2.inputWords2_2;
      }
    }
    if ((!step || step === 3) && resp.step3) {
      const i3 = document.getElementById('inputWords3');
      if (i3 && resp.step3.inputWords3 !== undefined && resp.step3.inputWords3 !== '' && document.activeElement !== i3) {
        i3.value = resp.step3.inputWords3;
      }
    }
  } else if (group === 'numbers') {
    if ((!step || step === 1) && resp.step1) {
      for (let i = 1; i <= 6; i++) {
        const inp = document.getElementById(`numAns1_${i}`);
        const val = resp.step1[`numAns1_${i}`];
        if (inp && val !== undefined && val !== '' && document.activeElement !== inp) {
          inp.value = val;
        }
      }
    }
    if ((!step || step === 2) && resp.step2) {
      if (resp.step2.intruder !== undefined && resp.step2.intruder !== null) {
        selectNumberIntruder(resp.step2.intruder, false);
      }
    }
    if ((!step || step === 3) && resp.step3) {
      for (let i = 1; i <= 5; i++) {
        const inp = document.getElementById(`numPos${i}`);
        const val = resp.step3[`numPos${i}`];
        if (inp && val !== undefined && val !== '' && document.activeElement !== inp) {
          inp.value = val;
        }
      }
    }
  } else if (group === 'nature') {
    if ((!step || step === 1) && resp.step1) {
      ['stage_evap', 'stage_cond', 'stage_prec', 'stage_esco'].forEach(id => {
        const sel = document.getElementById(id);
        const val = resp.step1[id];
        if (sel && val !== undefined && val !== '' && document.activeElement !== sel) {
          sel.value = val;
        }
      });
    }
    if ((!step || step === 2) && resp.step2) {
      const i1 = document.getElementById('inputNat2_1');
      const i2 = document.getElementById('inputNat2_2');
      if (i1 && resp.step2.inputNat2_1 !== undefined && resp.step2.inputNat2_1 !== '' && document.activeElement !== i1) {
        i1.value = resp.step2.inputNat2_1;
      }
      if (i2 && resp.step2.inputNat2_2 !== undefined && resp.step2.inputNat2_2 !== '' && document.activeElement !== i2) {
        i2.value = resp.step2.inputNat2_2;
      }
    }
    if ((!step || step === 3) && resp.step3) {
      const i3 = document.getElementById('inputNature3');
      if (i3 && resp.step3.inputNature3 !== undefined && resp.step3.inputNature3 !== '' && document.activeElement !== i3) {
        i3.value = resp.step3.inputNature3;
      }
    }
  }
}

// ----------------------------------------------------
// VALIDAÇÃO DE PREENCHIMENTO OBRIGATÓRIO (MESMO QUE ERRADO)
// ----------------------------------------------------
function checkInputsFilled(group, step) {
  const missing = [];

  if (group === 'words') {
    if (step === 1) {
      const i1 = document.getElementById('inputWords1_1');
      const i2 = document.getElementById('inputWords1_2');
      if (!i1 || !i1.value.trim()) missing.push(i1);
      if (!i2 || !i2.value.trim()) missing.push(i2);
    } else if (step === 2) {
      const i1 = document.getElementById('inputWords2_1');
      const i2 = document.getElementById('inputWords2_2');
      if (!i1 || !i1.value.trim()) missing.push(i1);
      if (!i2 || !i2.value.trim()) missing.push(i2);
    }
  } else if (group === 'numbers') {
    if (step === 1) {
      for (let i = 1; i <= 6; i++) {
        const inp = document.getElementById(`numAns1_${i}`);
        if (!inp || inp.value.trim() === '') missing.push(inp);
      }
    } else if (step === 2) {
      const eliminated = document.querySelector('#tokensIntruderContainer button.eliminated');
      if (!eliminated) {
        const container = document.getElementById('tokensIntruderContainer');
        if (container) missing.push(container);
      }
    }
  } else if (group === 'nature') {
    if (step === 1) {
      ['stage_evap', 'stage_cond', 'stage_prec', 'stage_esco'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel || !sel.value) missing.push(sel);
      });
    } else if (step === 2) {
      const i1 = document.getElementById('inputNat2_1');
      const i2 = document.getElementById('inputNat2_2');
      if (!i1 || !i1.value.trim()) missing.push(i1);
      if (!i2 || !i2.value.trim()) missing.push(i2);
    }
  }

  return missing;
}

function highlightMissingInputs(inputs) {
  inputs.forEach((inp, idx) => {
    if (inp) {
      inp.classList.remove('input-attention-shake');
      void inp.offsetWidth; // trigger reflow
      inp.classList.add('input-attention-shake');
      setTimeout(() => inp.classList.remove('input-attention-shake'), 1400);
      if (idx === 0 && typeof inp.focus === 'function') {
        inp.focus();
      }
    }
  });
}

function rollupNext(group, fromStep) {
  initAudio();
  if (!gameState.enigmas[group]) {
    gameState.enigmas[group] = [false, false, false];
  }

  // Não deve avançar sem preencher todos os campos do enigma atual (mesmo que com resposta errada!)
  const missing = checkInputsFilled(group, fromStep);
  if (missing.length > 0) {
    playSound('error');
    highlightMissingInputs(missing);
    if (group === 'numbers' && fromStep === 2) {
      showToast('⚠️ Escolham o número que desejam eliminar antes de guardar e avançar!');
    } else if (group === 'nature' && fromStep === 1) {
      showToast('⚠️ Atribuam uma posição (1.º a 4.º) a todas as 4 etapas da água antes de guardar e avançar!');
    } else {
      showToast(`⚠️ Preencham todos os campos do Enigma ${fromStep} antes de guardar e avançar (mesmo que tenham dúvidas, coloquem uma hipótese para testar depois no disco)!`);
    }
    return;
  }

  // 1. Guardar/atualizar no JSON os dados sempre que avanço no enigma
  collectEnigmaInputs(group, fromStep);

  if (fromStep === 1) {
    if (!gameState.enigmas[group][0]) {
      gameState.enigmas[group][0] = true;
      playSound('unlock');
      showToast('💾 Respostas guardadas! Enigma 2 desbloqueado.');
    } else {
      playSound('click');
      showToast('💾 Respostas guardadas no ficheiro do jogo!');
    }
    currentRollupStep[group] = 2;
  } else if (fromStep === 2) {
    if (!gameState.enigmas[group][1]) {
      gameState.enigmas[group][1] = true;
      playSound('unlock');
      showToast('💾 Respostas guardadas! Enigma 3 desbloqueado.');
    } else {
      playSound('click');
      showToast('💾 Respostas guardadas no ficheiro do jogo!');
    }
    currentRollupStep[group] = 3;
  }

  // Gravar imediatamente no ficheiro central JSON
  saveCurrentGameState(true, true);

  // Restaurar dados do próximo passo se já existirem no JSON
  restoreEnigmaInputs(group, currentRollupStep[group]);

  updateRollupUI(group);
  scrollToActiveCard(group);
}

function rollupPrev(group, fromStep) {
  initAudio();
  if (fromStep > 1) {
    // 1. Guardar os dados do passo onde estava antes de recuar
    collectEnigmaInputs(group, fromStep);

    // 2. Mudar imediatamente o passo ativo para o anterior
    currentRollupStep[group] = fromStep - 1;
    playSound('click');

    // 3. Atualizar a interface do rollup no passo anterior
    updateRollupUI(group);

    // 4. Ao voltar ao enigma, carregar os dados do JSON se não vazios
    restoreEnigmaInputs(group, fromStep - 1);

    // 5. Rolar para o cartão ativo
    scrollToActiveCard(group);

    // 6. Persistir as respostas recolhidas
    saveCurrentGameState(true, false);
  }
}

function goToRollupStep(group, targetStep) {
  initAudio();
  const current = currentRollupStep[group];
  collectEnigmaInputs(group, current);
  saveCurrentGameState(true, false);

  const en = (gameState.enigmas && gameState.enigmas[group]) || [false, false, false];
  if (targetStep === 1) {
    currentRollupStep[group] = 1;
    playSound('click');
    restoreEnigmaInputs(group, 1);
    updateRollupUI(group);
    scrollToActiveCard(group);
  } else if (targetStep === 2) {
    if (en[0]) {
      currentRollupStep[group] = 2;
      playSound('click');
      restoreEnigmaInputs(group, 2);
      updateRollupUI(group);
      scrollToActiveCard(group);
    } else {
      const missing = checkInputsFilled(group, 1);
      if (missing.length > 0) {
        playSound('error');
        highlightMissingInputs(missing);
        showToast('🔒 Preencham primeiro os campos do Enigma 1 para desbloquear o Enigma 2!');
      } else {
        rollupNext(group, 1);
      }
    }
  } else if (targetStep === 3) {
    if (en[1]) {
      currentRollupStep[group] = 3;
      playSound('click');
      restoreEnigmaInputs(group, 3);
      updateRollupUI(group);
      scrollToActiveCard(group);
    } else {
      const missing = checkInputsFilled(group, 2);
      if (missing.length > 0) {
        playSound('error');
        highlightMissingInputs(missing);
        showToast('🔒 Preencham primeiro o Enigma 2 para desbloquear o Enigma 3!');
      } else {
        rollupNext(group, 2);
      }
    }
  }
}

function scrollToActiveCard(group) {
  const cap = getGroupCap(group);
  const stepper = document.getElementById(`stepper${cap}`);
  if (stepper) {
    stepper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function focusDiscSimulator(group) {
  initAudio();
  playSound('gear');
  const cap = getGroupCap(group);
  const container = document.getElementById(`tumbler${cap}`);
  const sim = container ? container.closest('.disk-simulator') : null;
  if (sim) {
    sim.classList.remove('disc-highlight-pulse');
    void sim.offsetWidth; // trigger reflow
    sim.classList.add('disc-highlight-pulse');
    sim.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  showToast('👉 Introduzam a vossa dedução nos anéis do Disco e cliquem em "Testar e Destrancar Disco"!');
}

function activateNextCard(group, stepNum) {
  rollupNext(group, stepNum - 1);
}

function restoreEnigmasUI() {
  updateRollupUI('words');
  updateRollupUI('numbers');
  updateRollupUI('nature');
}

// --- Build Cylinder Tumblers ---
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function buildTumbler(groupKey, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  const disc = gameState.discs[groupKey];
  const count = disc.target.length;

  for (let i = 0; i < count; i++) {
    const dialCol = document.createElement('div');
    dialCol.className = 'dial-ring';

    // Up button
    const btnUp = document.createElement('button');
    btnUp.className = 'dial-btn';
    btnUp.innerHTML = '▲';
    btnUp.onclick = () => rotateDial(groupKey, i, 1);

    // Viewport
    const viewPort = document.createElement('div');
    viewPort.className = 'dial-viewport';
    viewPort.id = `dial_${groupKey}_${i}`;
    viewPort.textContent = disc.current[i];

    // Down button
    const btnDown = document.createElement('button');
    btnDown.className = 'dial-btn';
    btnDown.innerHTML = '▼';
    btnDown.onclick = () => rotateDial(groupKey, i, -1);

    dialCol.appendChild(btnUp);
    dialCol.appendChild(viewPort);
    dialCol.appendChild(btnDown);

    container.appendChild(dialCol);
  }
}

function rotateDial(groupKey, dialIndex, direction) {
  playSound('gear');
  const disc = gameState.discs[groupKey];
  const isLetters = (typeof disc.target[0] === 'string');

  if (isLetters) {
    let currIdx = ALPHABET.indexOf(disc.current[dialIndex]);
    if (currIdx === -1) currIdx = 0;
    currIdx = (currIdx + direction + ALPHABET.length) % ALPHABET.length;
    disc.current[dialIndex] = ALPHABET[currIdx];
  } else {
    let currVal = disc.current[dialIndex];
    currVal = (currVal + direction + 10) % 10;
    disc.current[dialIndex] = currVal;
  }

  const dialElem = document.getElementById(`dial_${groupKey}_${dialIndex}`);
  if (dialElem) {
    dialElem.textContent = disc.current[dialIndex];
  }
  saveCurrentGameState(true);
}

// --- Test Disc Opening ---
function testDisc(groupKey) {
  initAudio();
  const disc = gameState.discs[groupKey];
  const isCorrect = disc.current.every((val, idx) => val === disc.target[idx]);

  if (isCorrect) {
    disc.unlocked = true;
    playSound('unlock');

    // UI Updates
    const pill = document.getElementById(`pill${groupKey.charAt(0).toUpperCase() + groupKey.slice(1)}Status`);
    if (pill) {
      pill.className = 'disk-status-pill unlocked';
      pill.innerHTML = '<span>🔓 Disco Destrancado!</span>';
    }

    const badge = document.getElementById(`badgeStatus${groupKey.charAt(0).toUpperCase() + groupKey.slice(1)}`);
    if (badge) {
      badge.className = 'team-status unlocked';
      badge.textContent = 'Destrancado ✓';
    }

    const scrollBox = document.getElementById(`scroll${groupKey.charAt(0).toUpperCase() + groupKey.slice(1)}`);
    if (scrollBox) {
      scrollBox.classList.remove('hidden');
    }

    // Update central vault table relic
    updateVaultRelic(groupKey);

    showToast(`✨ Parabéns! O Disco dos Guardiões (${groupKey.toUpperCase()}) foi destrancado com sucesso!`);
    saveCurrentGameState(true);
    updateMissionsHubUI();
  } else {
    playSound('error');
    openDiscErrorModal(
      `O disco resiste e não destrancou! A combinação ainda não está correta. Revejam com calma os vossos 3 enigmas para encontrar onde está o engano!`,
      groupKey
    );
  }
}

function updateVaultRelic(groupKey) {
  const isUnlocked = !!(gameState.discs[groupKey] && gameState.discs[groupKey].unlocked);

  if (groupKey === 'words') {
    const relic = document.getElementById('relicWords');
    const txt = document.getElementById('relicTextWords');
    if (relic) {
      relic.classList.toggle('active', isUnlocked);
      relic.classList.toggle('locked', !isUnlocked);
    }
    if (txt) {
      if (isUnlocked) {
        txt.innerHTML = '<strong>Regra Desbloqueada:</strong> Apenas elementos de Vida Serena e Luz sobem para 1 (Sol, Coruja, Broto, Gota); tempestade e rochas a 0.';
      } else {
        txt.innerHTML = '<span class="relic-locked-hint">🔒 Trancado no Disco das Palavras<br><small>Resolvam os 3 enigmas e abram o disco para libertar o pergaminho.</small></span>';
      }
    }
  } else if (groupKey === 'numbers') {
    const relic = document.getElementById('relicNumbers');
    const txt = document.getElementById('relicTextNumbers');
    if (relic) {
      relic.classList.toggle('active', isUnlocked);
      relic.classList.toggle('locked', !isUnlocked);
    }
    if (txt) {
      if (isUnlocked) {
        txt.innerHTML = '<strong>Regra Desbloqueada:</strong> Exatamente 4 alavancas erguidas (em 1). Estritamente as posições ÍMPARES (1, 3, 5, 7)!';
      } else {
        txt.innerHTML = '<span class="relic-locked-hint">🔒 Trancado no Disco dos Números<br><small>Resolvam os 3 enigmas e abram o disco para libertar o pergaminho.</small></span>';
      }
    }
  } else if (groupKey === 'nature') {
    const relic = document.getElementById('relicNature');
    const txt = document.getElementById('relicTextNature');
    if (relic) {
      relic.classList.toggle('active', isUnlocked);
      relic.classList.toggle('locked', !isUnlocked);
    }
    if (txt) {
      if (isUnlocked) {
        txt.innerHTML = '<strong>Mapa Desbloqueado:</strong> 1-Sol ☀️, 2-Tempestade 🌧️, 3-Coruja 🦉, 4-Rocha 🪨, 5-Broto 🌿, 6-Vento 🌪️, 7-Gota 💧, 8-Névoa 🌫️.';
      } else {
        txt.innerHTML = '<span class="relic-locked-hint">🔒 Trancado no Disco da Natureza<br><small>Resolvam os 3 enigmas e abram o disco para libertar o mapa.</small></span>';
      }
    }
  }
}

// --- Build The 8 Levers Mechanism ---
function buildLeversRack() {
  const rack = document.getElementById('leversRack');
  if (!rack) return;
  rack.innerHTML = '';

  gameState.leverData.forEach((item, index) => {
    const cell = document.createElement('div');
    cell.className = 'lever-cell';
    cell.id = `lever_cell_${index}`;

    // Symbol
    const sym = document.createElement('div');
    sym.className = 'lever-symbol';
    sym.textContent = item.sym;

    const symName = document.createElement('div');
    symName.className = 'lever-symbol-name';
    symName.textContent = item.name;

    // Track
    const track = document.createElement('div');
    track.className = 'lever-track';

    const handle = document.createElement('div');
    handle.className = 'lever-handle';
    track.appendChild(handle);

    // State Display (0 or 1)
    const stateDisplay = document.createElement('div');
    stateDisplay.className = 'lever-state-display';
    stateDisplay.id = `lever_state_${index}`;
    stateDisplay.textContent = '0';

    // Number Badge
    const numBadge = document.createElement('div');
    numBadge.className = 'lever-num-badge';
    numBadge.textContent = `N.º ${item.num}`;

    cell.appendChild(sym);
    cell.appendChild(symName);
    cell.appendChild(track);
    cell.appendChild(stateDisplay);
    cell.appendChild(numBadge);

    // Allow clicking anywhere on the cell or track to toggle
    cell.onclick = () => toggleLever(index);
    cell.style.cursor = 'pointer';

    rack.appendChild(cell);
  });
}

function toggleLever(index) {
  playSound('lever');
  gameState.levers[index] = gameState.levers[index] === 0 ? 1 : 0;
  
  const cell = document.getElementById(`lever_cell_${index}`);
  const stateDisp = document.getElementById(`lever_state_${index}`);
  
  if (gameState.levers[index] === 1) {
    cell.classList.add('active-1');
    stateDisp.textContent = '1';
  } else {
    cell.classList.remove('active-1');
    stateDisp.textContent = '0';
  }
  saveCurrentGameState(true);
}

function resetLevers() {
  playSound('gear');
  for (let i = 0; i < 8; i++) {
    gameState.levers[i] = 0;
    const cell = document.getElementById(`lever_cell_${i}`);
    const stateDisp = document.getElementById(`lever_state_${i}`);
    if (cell) cell.classList.remove('active-1');
    if (stateDisp) stateDisp.textContent = '0';
  }
  const feedback = document.getElementById('vaultFeedback');
  if (feedback) feedback.classList.add('hidden');
  saveCurrentGameState(true);
}

// --- Test Vault 8 Levers ---
function testVault() {
  initAudio();
  const feedback = document.getElementById('vaultFeedback');

  // Verificar se os 3 discos foram destrancados antes de abrir a Arca
  const allDiscsUnlocked = !!(gameState.discs.words?.unlocked && gameState.discs.numbers?.unlocked && gameState.discs.nature?.unlocked);
  if (!allDiscsUnlocked) {
    playSound('error');
    if (feedback) {
      feedback.classList.remove('hidden');
      feedback.classList.add('error');
      feedback.textContent = '🔒 A Arca resiste! Os pergaminhos dos Três Guardiões ainda não estão todos reunidos na mesa central. Cada equipa deve resolver os seus 3 enigmas e destrancar o respetivo disco ancestral!';
    }
    return;
  }
  
  const isCorrect = gameState.levers.every((val, idx) => val === gameState.targetLevers[idx]);

  if (isCorrect) {
    playSound('victory');
    if (feedback) {
      feedback.classList.remove('hidden', 'error');
      feedback.textContent = '✨ O mecanismo reconheceu a união dos Três Guardiões! A Arca está a abrir-se!';
    }
    const currentRec = gameArchive.jogos[currentGameId];
    if (currentRec) {
      currentRec.cofre.aberto = true;
      currentRec.estado = 'concluido';
      currentRec.data_fim = new Date().toISOString();
    }
    saveCurrentGameState(true);
    setTimeout(() => {
      openVictoryModal();
    }, 600);
  } else {
    playSound('error');
    if (feedback) {
      feedback.classList.remove('hidden');
      feedback.classList.add('error');
      
      // Educational hint without giving away the exact solution
      const activeCount = gameState.levers.filter(l => l === 1).length;
      if (activeCount !== 4) {
        feedback.textContent = `As alavancas resistem! A regra dos Números avisa: exatamente 4 alavancas têm de estar a 1 (erguidas), e atualmente têm ${activeCount}.`;
      } else {
        feedback.textContent = `As alavancas resistem! Consultem a regra das Palavras e os símbolos da Natureza: apenas os elementos de luz e vida podem estar erguidos!`;
      }
    }
  }
}

function openVictoryModal() {
  const modal = document.getElementById('victoryModal');
  if (modal) {
    modal.classList.remove('hidden');
    if (gameState.voiceEnabled) {
      speakText("Parabéns, valorosos exploradores! O maior tesouro da nossa escola nunca foi ouro nem joias preciosas. O verdadeiro poder esteve sempre nas vossas mãos: a união entre a beleza das Palavras, a precisão dos Números e o respeito pela Natureza! Sois agora, oficialmente, os Guardiões Perpétuos da vossa Escola!");
    }
  }
}

function closeVictoryModal() {
  const modal = document.getElementById('victoryModal');
  if (modal) modal.classList.add('hidden');
}

// --- Modal Popup Quadrado Central: Aviso do Disco Resiste ---
let currentDiscErrorGroup = null;

function openDiscErrorModal(message, groupKey) {
  currentDiscErrorGroup = groupKey || null;
  const modal = document.getElementById('discErrorModal');
  const msgEl = document.getElementById('discErrorMessage');
  if (msgEl && message) {
    const cleanMsg = message.replace(/^🔒\s*/, '');
    msgEl.textContent = cleanMsg;
  }
  if (modal) {
    modal.classList.remove('hidden');
  }
}

function closeDiscErrorModal(shouldScrollToEnigmas = false) {
  const modal = document.getElementById('discErrorModal');
  if (modal) {
    modal.classList.add('hidden');
  }
  if (shouldScrollToEnigmas && currentDiscErrorGroup) {
    scrollToActiveCard(currentDiscErrorGroup);
  }
}

window.openDiscErrorModal = openDiscErrorModal;
window.closeDiscErrorModal = closeDiscErrorModal;

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDiscErrorModal();
    closeVictoryModal();
  }
});

// --- Initialize Everything On Load ---
document.addEventListener('DOMContentLoaded', async () => {
  // Navigation tabs
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      switchTab(tab);
    });
  });

  // Story Navigation
  const prevBtn = document.getElementById('btnPrevScene');
  const nextBtn = document.getElementById('btnNextScene');
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      playSound('click');
      if (gameState.currentScene > 0) {
        updateScene(gameState.currentScene - 1);
      }
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      playSound('click');
      if (gameState.currentScene < storyScenes.length - 1) {
        updateScene(gameState.currentScene + 1);
      } else {
        switchTab('tab-vault');
      }
    });
  }

  // Voice & Sound toggles
  const soundBtn = document.getElementById('btnSoundToggle');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      gameState.soundEnabled = !gameState.soundEnabled;
      document.getElementById('soundIcon').textContent = gameState.soundEnabled ? '🔊' : '🔇';
      showToast(gameState.soundEnabled ? 'Sons Ativados' : 'Sons Silenciados');
    });
  }

  const voiceBtn = document.getElementById('btnVoiceToggle');
  if (voiceBtn) {
    voiceBtn.addEventListener('click', () => {
      gameState.voiceEnabled = !gameState.voiceEnabled;
      document.getElementById('voiceIcon').textContent = gameState.voiceEnabled ? '🗣️' : '🤫';
      showToast(gameState.voiceEnabled ? 'Narração por Voz Ativada' : 'Narração por Voz Silenciada');
      if (!gameState.voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    });
  }

  const speakBtn = document.getElementById('btnSpeakScene');
  if (speakBtn) {
    speakBtn.addEventListener('click', () => {
      if ('speechSynthesis' in window && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        speakBtn.innerHTML = '<span>▶ Ouvir Narração</span>';
      } else {
        speakText(storyScenes[gameState.currentScene].text);
      }
    });
  }

  // Automatic fullscreen attempt on first user interaction anywhere
  function triggerFullscreenOnce() {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      const rfs = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
      if (rfs) {
        rfs.call(el).catch(() => {});
      }
    }
    window.removeEventListener('click', triggerFullscreenOnce);
    window.removeEventListener('keydown', triggerFullscreenOnce);
  }
  window.addEventListener('click', triggerFullscreenOnce);
  window.addEventListener('keydown', triggerFullscreenOnce);

  // Build the 3 Cylinders
  buildTumbler('words', 'tumblerWords');
  buildTumbler('numbers', 'tumblerNumbers');
  buildTumbler('nature', 'tumblerNature');

  // Build the 8 Levers Rack
  buildLeversRack();

  // Load saved student assignments, enigmas, discs and answers from JSON / LocalStorage FIRST!
  await initGameArchive();

  // Initialize Scene according to saved state (without overwriting server data on startup/refresh)
  const initialScene = (typeof sharedGameState.cena_atual === 'number') ? sharedGameState.cena_atual : 0;
  updateScene(initialScene, false);

  // Inicializar estado visual dos 3 pergaminhos da mesa central do cofre
  updateVaultRelic('words');
  updateVaultRelic('numbers');
  updateVaultRelic('nature');

  // Restore last active tab if the student was inside a group mission
  try {
    const lastTab = sessionStorage.getItem('guardioes_last_tab');
    if (lastTab && document.getElementById(lastTab) && (lastTab === 'tab-words' || lastTab === 'tab-numbers' || lastTab === 'tab-nature' || lastTab === 'tab-vault')) {
      switchTab(lastTab);
    }
  } catch (e) {}
});
