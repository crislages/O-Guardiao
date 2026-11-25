/* ========================================================
   A ARCA DOS TRÊS GUARDIÕES DA ESCOLA — APPLICATION LOGIC
   ======================================================== */

// --- Global State ---
const gameState = {
  soundEnabled: false,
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
      target: ['P', 'O', 'E', 'M', 'A', 'S'],
      current: ['A', 'A', 'A', 'A', 'A', 'A'],
      unlocked: false
    },
    numbers: {
      target: [6, 1, 4, 2, 6],
      current: [0, 0, 0, 0, 0],
      unlocked: false
    },
    nature: {
      target: ['elefante', 'pinguim', 'tartaruga'],
      current: ['golfinho', 'golfinho', 'golfinho'],
      unlocked: false
    }
  },

  // 3-Digit Treasure Chest state (Ordem: Natureza=4, Números=1, Palavras=3)
  levers: [0, 0, 0],
  targetLevers: [4, 1, 3]
};

// --- Story Scenes Data (Cenas 1, 2 e 3 foram movidas para a janela de História Escrita) ---
const storyScenes = [
  {
    tag: "As Três Equipas da Turma",
    image: "assets/images/guardians_crests.PNG",
    text: "Para desvendar este mistério, a turma foi dividida em três equipas sagradas: os Guardiões das Palavras, mestres das letras e das rimas; os Guardiões dos Números, detetives dos cálculos e das regularidades; e os Guardiões da Natureza, protetores dos ciclos da terra. Lembrem-se da regra de ouro: ninguém no mundo consegue descobrir este segredo sozinho!"
  },
  {
    tag: "Escolham a Vossa Missão Sagrada",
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
    } else if (type === 'vaultOpen') {
      // 1) Crisp mechanical padlock latch clicks
      [0, 0.09].forEach((offset, i) => {
        const clickOsc = audioCtx.createOscillator();
        const clickGain = audioCtx.createGain();
        clickOsc.type = 'triangle';
        clickOsc.frequency.setValueAtTime(i === 0 ? 520 : 780, now + offset);
        clickOsc.frequency.exponentialRampToValueAtTime(180, now + offset + 0.06);
        clickGain.gain.setValueAtTime(0.28, now + offset);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.06);
        clickOsc.connect(clickGain);
        clickGain.connect(audioCtx.destination);
        clickOsc.start(now + offset);
        clickOsc.stop(now + offset + 0.07);
      });

      // 2) Magical rising treasure-chest fanfare & shimmer
      const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      chord.forEach((freq, idx) => {
        const startAt = now + 0.22 + idx * 0.11;
        const osc = audioCtx.createOscillator();
        const harmonic = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        harmonic.type = 'sine';
        osc.frequency.setValueAtTime(freq, startAt);
        harmonic.frequency.setValueAtTime(freq * 2, startAt);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, startAt + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + 1.15);
        osc.connect(gain);
        harmonic.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(startAt);
        harmonic.start(startAt);
        osc.stop(startAt + 1.2);
        harmonic.stop(startAt + 1.2);
      });
    } else if (type === 'error') {
      // Heavy mechanical lock-resist thud + gentle descending "uh-oh" tone
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, now);
      filter.connect(audioCtx.destination);

      // Two short muffled lock-rattle pulses
      [0, 0.14].forEach((offset, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        const startFreq = idx === 0 ? 195 : 145;
        const endFreq = idx === 0 ? 150 : 98;
        osc.frequency.setValueAtTime(startFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + offset + 0.13);

        const sub = audioCtx.createOscillator();
        sub.type = 'sawtooth';
        sub.frequency.setValueAtTime(startFreq * 0.5, now + offset);
        sub.frequency.exponentialRampToValueAtTime(endFreq * 0.5, now + offset + 0.13);

        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.26, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);

        osc.connect(gain);
        sub.connect(gain);
        gain.connect(filter);
        osc.start(now + offset);
        sub.start(now + offset);
        osc.stop(now + offset + 0.19);
        sub.stop(now + offset + 0.19);
      });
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
    text: "A terceira missão é dos Guardiões da Natureza! Vocês são os guardiões do recreio, os amigos da terra e os mestres do ciclo da vida. Sem respeito e união pela natureza, nenhuma fechadura se move! O vosso artefato é o Disco da Natureza com três animais."
  }
};

function resetAllListenButtons() {}

let saveDebounceTimer = null;
let isServerStateLoaded = false;
let serverSyncAvailable = false;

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
  let loadedFromServer = false;
  try {
    const res = await fetch(`/api/load-game?t=${Date.now()}`);
    if (res.ok) {
      const data = await res.json();
      if (data) {
        serverSyncAvailable = true;
        loadedFromServer = true;
        applySharedState(data);
      }
    }
  } catch (err) {
    console.warn("Servidor local indisponível, a usar armazenamento local:", err);
  }

  if (!loadedFromServer) {
    serverSyncAvailable = false;
    try {
      const local = localStorage.getItem('guardioes_shared_state');
      if (local) {
        applySharedState(JSON.parse(local));
      }
    } catch (e) {}
  }

  isServerStateLoaded = true;

  // Ativar sincronização contínua apenas se houver backend local (/api/load-game)
  if (serverSyncAvailable) {
    startSyncPolling();
  }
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
    const syncInput = (id, val) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el && val !== undefined) {
        el.value = val;
      }
    };
    syncInput('assignWords', data.alunos_atribuidos.palavras);
    syncInput('hubAssignWords', data.alunos_atribuidos.palavras);
    syncInput('assignNumbers', data.alunos_atribuidos.numeros);
    syncInput('hubAssignNumbers', data.alunos_atribuidos.numeros);
    syncInput('assignNature', data.alunos_atribuidos.natureza);
    syncInput('hubAssignNature', data.alunos_atribuidos.natureza);
  }

  // 2. Restaurar discos e segredos
  if (data.discos) {
    ['words', 'numbers', 'nature'].forEach(type => {
      const arr = data.discos[type];
      if (Array.isArray(arr)) {
        const targetLen = gameState.discs[type].target.length;
        if (type === 'nature') {
          const sliced = arr.slice(0, targetLen);
          while (sliced.length < targetLen) sliced.push('golfinho');
          gameState.discs.nature.current = sliced.map(v => ANIMAL_CARD_IDS.includes(v) ? v : 'golfinho');
        } else {
          gameState.discs[type].current = arr.slice(0, targetLen);
        }
        gameState.discs[type].current.forEach((val, i) => {
          const dial = document.getElementById(`dial_${type}_${i}`);
          if (dial) renderDialContent(type, dial, val);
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

  // 4. Restaurar dígitos do cadeado do Baú (3 dígitos)
  if (Array.isArray(data.alavancas_cofre)) {
    for (let idx = 0; idx < 3; idx++) {
      const val = parseInt(data.alavancas_cofre[idx], 10) || 0;
      gameState.levers[idx] = val;
      const disp = document.getElementById(`chest_dial_${idx}`);
      if (disp) disp.textContent = String(val);
    }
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

  // 7. Atualizar cartões do Hub e estado do Cofre Final
  updateMissionsHubUI();
  if (typeof updateVaultLockState === 'function') updateVaultLockState();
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
  const w = document.getElementById('hubAssignWords')?.value ?? document.getElementById('assignWords')?.value;
  const n = document.getElementById('hubAssignNumbers')?.value ?? document.getElementById('assignNumbers')?.value;
  const nat = document.getElementById('hubAssignNature')?.value ?? document.getElementById('assignNature')?.value;
  if (!sharedGameState.alunos_atribuidos) {
    sharedGameState.alunos_atribuidos = { palavras: '', numeros: '', natureza: '' };
  }
  if (w !== undefined) sharedGameState.alunos_atribuidos.palavras = w.trim();
  if (n !== undefined) sharedGameState.alunos_atribuidos.numeros = n.trim();
  if (nat !== undefined) sharedGameState.alunos_atribuidos.natureza = nat.trim();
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
  if (typeof updateVaultLockState === 'function') updateVaultLockState();

  // Persistir em localStorage
  try {
    localStorage.setItem('guardioes_shared_state', JSON.stringify(sharedGameState));
  } catch (e) {}

  // Sincronizar com o ficheiro central jogos_guardioes.json apenas quando o servidor Python estiver ativo
  if (syncServer && serverSyncAvailable) {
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

function saveAssignments(sourceEl, immediate = false) {
  if (sourceEl && sourceEl.id) {
    const pairMap = {
      assignWords: 'hubAssignWords',
      hubAssignWords: 'assignWords',
      assignNumbers: 'hubAssignNumbers',
      hubAssignNumbers: 'assignNumbers',
      assignNature: 'hubAssignNature',
      hubAssignNature: 'assignNature'
    };
    const twinId = pairMap[sourceEl.id];
    const twin = twinId ? document.getElementById(twinId) : null;
    if (twin) twin.value = sourceEl.value;
  }
  saveCurrentGameState(true, immediate);
  updateMissionsHubUI();
}

// Disponibilizar funções globais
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
  const syncVal = (primaryId, secondaryId) => {
    const p = document.getElementById(primaryId);
    const s = document.getElementById(secondaryId);
    if (p && s && document.activeElement !== p && p.value !== s.value) {
      p.value = s.value;
    }
  };
  syncVal('hubAssignWords', 'assignWords');
  syncVal('hubAssignNumbers', 'assignNumbers');
  syncVal('hubAssignNature', 'assignNature');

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

// --- Vault Access Lock (Trancado até os 3 grupos abrirem os discos / 3 enigmas) ---
function isVaultAccessUnlocked() {
  const allDiscsUnlocked = !!(
    gameState.discs.words?.unlocked &&
    gameState.discs.numbers?.unlocked &&
    gameState.discs.nature?.unlocked
  );
  if (allDiscsUnlocked) return true;
  return ['words', 'numbers', 'nature'].every(
    g => Array.isArray(gameState.enigmas[g]) && gameState.enigmas[g].length === 3 && gameState.enigmas[g].every(Boolean)
  );
}

function updateVaultLockState() {
  const unlocked = isVaultAccessUnlocked();
  const navVaultBtn = document.getElementById('btnNavVault');
  if (navVaultBtn) {
    navVaultBtn.classList.toggle('vault-locked', !unlocked);
    navVaultBtn.classList.toggle('vault-ready-pulse', unlocked && !gameState.vaultUnlocked);
    navVaultBtn.innerHTML = unlocked
      ? '<span class="nav-icon">🔐</span> O Cofre Final'
      : '<span class="nav-icon">🔒</span> O Cofre Final';
    navVaultBtn.title = unlocked
      ? 'Cofre Final Desbloqueado! Clica para abrir'
      : 'Trancado: os 3 grupos têm de descobrir os 3 enigmas primeiro';
  }

  const nextBtn = document.getElementById('btnNextScene');
  if (nextBtn && gameState.currentScene === 1) {
    nextBtn.classList.toggle('vault-locked', !unlocked);
    nextBtn.textContent = unlocked
      ? '🔐 Ir para o Cofre Final ›'
      : '🔒 Cofre Final Trancado';
  }

  const vaultContainer = document.querySelector('#tab-vault .vault-container');
  if (vaultContainer) {
    vaultContainer.classList.toggle('vault-mechanism-locked', !unlocked);
  }
}

// --- Tab Switching Navigation ---
function switchTab(tabId) {
  if (tabId === 'tab-vault' && !isVaultAccessUnlocked()) {
    playSound('error');
    const w = gameState.enigmas.words.filter(Boolean).length;
    const n = gameState.enigmas.numbers.filter(Boolean).length;
    const nat = gameState.enigmas.nature.filter(Boolean).length;
    showToast(`🔒 O Cofre Final está trancado! Faltam enigmas (Palavras ${w}/3, Números ${n}/3, Natureza ${nat}/3).`);
    return;
  }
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
    updateScene(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (tabId === 'tab-story') {
    startIntroExperience();
    return;
  }

  if (tabId === 'tab-vault') {
    updateVaultRelic('nature');
    updateVaultRelic('numbers');
    updateVaultRelic('words');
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

  if (idx === 0) {
    // Show Equipas da Turma (3 Flashcards presentation & assignment view)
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
  } else {
    // Show Missions Hub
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
  }

  const prevBtn = document.getElementById('btnPrevScene');
  const nextBtn = document.getElementById('btnNextScene');

  if (prevBtn) prevBtn.disabled = (idx === 0);
  if (nextBtn) {
    if (idx === 0) {
      nextBtn.classList.remove('vault-locked');
      nextBtn.textContent = "Continuar para as Missões ›";
    } else {
      updateVaultLockState();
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
    if (idx === 1) {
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
  const rawStep = currentRollupStep[group] || 1;
  const curStep = Math.max(1, Math.min(rawStep, cardIds.length));
  currentRollupStep[group] = curStep;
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

  if (group === 'words') {
    updateWordsMemoryBoxes();
  } else if (group === 'nature') {
    updateNatureGroupCards();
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
function toggleNumberShape(btn) {
  if (!btn) return;
  btn.classList.toggle('selected');
  saveCurrentGameState(true, false);
}
window.toggleNumberShape = toggleNumberShape;

function saveScrollDiscovery(groupKey, immediate = false, sourceVal = null) {
  const cap = getGroupCap(groupKey);
  const vaultInp = document.getElementById(`vaultAns${cap}`);
  const val = sourceVal !== null ? String(sourceVal).trim() : (vaultInp ? vaultInp.value.trim() : '');
  if (vaultInp && sourceVal !== null && document.activeElement !== vaultInp) {
    vaultInp.value = val;
  }
  if (!sharedGameState.respostas_enigmas) {
    sharedGameState.respostas_enigmas = {
      words: { step1: {}, step2: {}, step3: {} },
      numbers: { step1: {}, step2: {}, step3: {} },
      nature: { step1: {}, step2: {}, step3: {} }
    };
  }
  if (!sharedGameState.respostas_enigmas[groupKey]) {
    sharedGameState.respostas_enigmas[groupKey] = { step1: {}, step2: {}, step3: {} };
  }
  sharedGameState.respostas_enigmas[groupKey].scrollDigit = val;
  if (sourceVal === null) updateVaultRelic(groupKey);
  saveCurrentGameState(true, immediate);
}
window.saveScrollDiscovery = saveScrollDiscovery;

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
  const cap = getGroupCap(group);
  const scrollInp = document.getElementById(`vaultAns${cap}`) || document.getElementById(`scrollAns${cap}`);
  if (scrollInp) {
    grpData.scrollDigit = scrollInp.value.trim();
  }

  if (group === 'words') {
    if (!step || step === 1) {
      if (!grpData.step1) grpData.step1 = {};
      const marked = [];
      document.querySelectorAll('#wordsPoemQuote .clickable-poem-word.marked').forEach(sp => {
        marked.push(sp.dataset.wordIdx);
      });
      grpData.step1.markedWords = marked;
    }
    if (!step || step === 2) {
      if (!grpData.step2) grpData.step2 = {};
      grpData.step2.usedWords = Array.from(usedMemoryWords);
      document.querySelectorAll('#crosswordGridWords input.cw-input:not(.given)').forEach(inp => {
        if (inp.id && inp.value.trim() !== '') {
          grpData.step2[inp.id] = inp.value.trim().toUpperCase();
        }
      });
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
      const inp = document.getElementById('numAns1_1');
      if (inp && inp.value.trim() !== '') {
        if (!grpData.step1) grpData.step1 = {};
        grpData.step1.numAns1_1 = inp.value.trim();
      }
    }
    if (!step || step === 2) {
      if (!grpData.step2) grpData.step2 = {};
      const inp = document.getElementById('numAns2_sum');
      if (inp && inp.value.trim() !== '') {
        grpData.step2.numAns2_sum = inp.value.trim();
      }
      const selectedShapes = [];
      document.querySelectorAll('#numShapesBoard .shape-piece-btn').forEach((btn, idx) => {
        if (btn.classList.contains('selected')) selectedShapes.push(idx);
      });
      grpData.step2.selectedShapes = selectedShapes;
    }
    if (!step || step === 3) {
      if (!grpData.step3) grpData.step3 = {};
      for (let i = 4; i <= 5; i++) {
        const inp = document.getElementById(`numPos${i}`);
        if (inp && inp.value.trim() !== '') {
          grpData.step3[`numPos${i}`] = inp.value.trim();
        }
      }
    }
  } else if (group === 'nature') {
    if (!step || step === 1) {
      if (!grpData.step1) grpData.step1 = {};
      for (let i = 1; i <= 4; i++) {
        const el = document.getElementById(`natGroup${i}`);
        if (el && el.value.trim() !== '') {
          grpData.step1[`natGroup${i}`] = el.value.trim();
        }
      }
      const animalGroups = { group1: [], group2: [], group3: [], group4: [] };
      for (let i = 1; i <= 4; i++) {
        document.querySelectorAll(`#natDropItems${i} .animal-card-item`).forEach(card => {
          if (card.dataset.animalId) animalGroups[`group${i}`].push(card.dataset.animalId);
        });
      }
      grpData.step1.animalGroups = animalGroups;
    }
    if (!step || step === 2) {
      if (!grpData.step2) grpData.step2 = {};
      grpData.step2.excludedGroups = Array.from(excludedNatureGroups);
    }
    if (!step || step === 3) {
      if (!grpData.step3) grpData.step3 = {};
      grpData.step3.selectedAnimals = [...selectedNatureEnigma3];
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

  const cap = getGroupCap(group);
  const scrollInp = document.getElementById(`scrollAns${cap}`);
  if (scrollInp && resp.scrollDigit !== undefined && resp.scrollDigit !== '' && document.activeElement !== scrollInp) {
    scrollInp.value = resp.scrollDigit;
  }

  const setIfIdle = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== '' && document.activeElement !== el) {
      el.value = val;
    }
  };

  if (group === 'words') {
    if ((!step || step === 1) && resp.step1 && Array.isArray(resp.step1.markedWords)) {
      initClickablePoemWords();
      const setMarked = new Set(resp.step1.markedWords.map(String));
      document.querySelectorAll('#wordsPoemQuote .clickable-poem-word').forEach(sp => {
        sp.classList.toggle('marked', setMarked.has(sp.dataset.wordIdx));
      });
    }
    if ((!step || step === 2) && resp.step2) {
      if (Array.isArray(resp.step2.usedWords)) {
        usedMemoryWords.clear();
        resp.step2.usedWords.forEach(w => usedMemoryWords.add(String(w)));
      }
      Object.keys(resp.step2).forEach(id => {
        if (id !== 'usedWords') setIfIdle(id, resp.step2[id]);
      });
    }
    if ((!step || step === 3) && resp.step3) {
      setIfIdle('inputWords3', resp.step3.inputWords3);
    }
    updateWordsMemoryBoxes();
  } else if (group === 'numbers') {
    if ((!step || step === 1) && resp.step1) {
      setIfIdle('numAns1_1', resp.step1.numAns1_1);
    }
    if ((!step || step === 2) && resp.step2) {
      setIfIdle('numAns2_sum', resp.step2.numAns2_sum);
      if (Array.isArray(resp.step2.selectedShapes)) {
        const setSel = new Set(resp.step2.selectedShapes);
        document.querySelectorAll('#numShapesBoard .shape-piece-btn').forEach((btn, idx) => {
          btn.classList.toggle('selected', setSel.has(idx));
        });
      }
    }
    if ((!step || step === 3) && resp.step3) {
      setIfIdle('numPos4', resp.step3.numPos4);
      setIfIdle('numPos5', resp.step3.numPos5);
    }
  } else if (group === 'nature') {
    if ((!step || step === 1) && resp.step1) {
      for (let i = 1; i <= 4; i++) setIfIdle(`natGroup${i}`, resp.step1[`natGroup${i}`]);
      if (resp.step1.animalGroups) {
        restoreAnimalGroups(resp.step1.animalGroups);
      }
    }
    if ((!step || step === 2) && resp.step2) {
      if (Array.isArray(resp.step2.excludedGroups)) {
        excludedNatureGroups.clear();
        resp.step2.excludedGroups.forEach(g => excludedNatureGroups.add(String(g)));
      }
    }
    updateNatureGroupCards();
    if ((!step || step === 3) && resp.step3) {
      if (Array.isArray(resp.step3.selectedAnimals)) {
        selectedNatureEnigma3 = [
          resp.step3.selectedAnimals[0] || null,
          resp.step3.selectedAnimals[1] || null,
          resp.step3.selectedAnimals[2] || null
        ];
        renderNatureAnimalSlots();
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
      const markedCount = document.querySelectorAll('#wordsPoemQuote .clickable-poem-word.marked').length;
      if (markedCount === 0) {
        const q = document.getElementById('wordsPoemQuote');
        if (q) missing.push(q);
      }
    } else if (step === 2) {
      document.querySelectorAll('#crosswordGridWords input.cw-input:not(.given)').forEach(inp => {
        if (!inp.value.trim()) missing.push(inp);
      });
    }
  } else if (group === 'numbers') {
    if (step === 1) {
      const inp = document.getElementById('numAns1_1');
      if (!inp || inp.value.trim() === '') missing.push(inp);
    } else if (step === 2) {
      const inp = document.getElementById('numAns2_sum');
      if (!inp || inp.value.trim() === '') missing.push(inp);
    }
  } else if (group === 'nature') {
    if (step === 1) {
      for (let i = 1; i <= 4; i++) {
        const inp = document.getElementById(`natGroup${i}`);
        if (!inp || !inp.value.trim()) missing.push(inp);
      }
    } else if (step === 2) {
      if (excludedNatureGroups.size === 0) {
        const container = document.getElementById('natEnigma2Groups');
        if (container) missing.push(container);
      }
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
    if (group === 'words' && fromStep === 1) {
      showToast('⚠️ Assinalem pelo menos uma palavra no texto antes de guardar e avançar!');
    } else if (group === 'words' && fromStep === 2) {
      showToast('⚠️ Preencham toda a grelha do Enigma 2 antes de guardar e avançar!');
    } else if (group === 'numbers' && fromStep === 2) {
      showToast('⚠️ Escrevam a soma das peças no Enigma 2 antes de guardar e avançar!');
    } else if (group === 'nature' && fromStep === 1) {
      showToast('⚠️ Preencham os nomes dos grupos no Enigma 1 antes de guardar e avançar!');
    } else if (group === 'nature' && fromStep === 2) {
      showToast('⚠️ Cliquem no cartão do grupo que querem riscar/deixar de fora antes de avançar!');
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

// --- Interactive Crossword Grid (Palavras: P O E M A S in column 8) ---
function initClickablePoemWords() {
  const quoteEl = document.getElementById('wordsPoemQuote');
  if (!quoteEl || quoteEl.dataset.initialized) return;
  const rawText = quoteEl.textContent.trim();
  const tokens = rawText.split(/(\s+)/);
  quoteEl.innerHTML = '';
  let wordIdx = 0;
  tokens.forEach(tok => {
    if (/^\s+$/.test(tok)) {
      quoteEl.appendChild(document.createTextNode(tok));
    } else if (tok) {
      const span = document.createElement('span');
      span.className = 'clickable-poem-word';
      span.dataset.wordIdx = String(wordIdx++);
      span.textContent = tok;
      span.onclick = () => {
        span.classList.toggle('marked');
      };
      quoteEl.appendChild(span);
    }
  });
  quoteEl.dataset.initialized = 'true';
}

const usedMemoryWords = new Set();

function updateWordsMemoryBoxes() {
  const mem1 = document.getElementById('wordsMemoryStep1');
  if (mem1) {
    const marked = Array.from(document.querySelectorAll('#wordsPoemQuote .clickable-poem-word.marked'))
      .map(el => ({
        idx: el.dataset.wordIdx,
        text: el.textContent.replace(/[.,“”"]/g, '').trim()
      }))
      .filter(item => item.text);
    if (marked.length > 0) {
      mem1.innerHTML = `<span class="step-memory-title">📌 Palavras assinaladas no Enigma 1 <small style="font-weight:400; color:#94a3b8;">(clica para riscar as já usadas)</small>:</span><div class="memory-chips"></div>`;
      const chipsWrap = mem1.querySelector('.memory-chips');
      marked.forEach(item => {
        const chip = document.createElement('span');
        chip.className = 'memory-chip';
        if (usedMemoryWords.has(item.idx)) chip.classList.add('used');
        chip.textContent = item.text;
        chip.onclick = () => {
          const isUsed = chip.classList.toggle('used');
          if (isUsed) usedMemoryWords.add(item.idx);
          else usedMemoryWords.delete(item.idx);
          saveCurrentGameState(true, false);
        };
        chipsWrap.appendChild(chip);
      });
    } else {
      mem1.innerHTML = `<span class="step-memory-title">📌 Palavras assinaladas no Enigma 1:</span><small style="color:#94a3b8;">Nenhuma palavra assinalada ainda.</small>`;
    }
  }

  const mem2 = document.getElementById('wordsMemoryStep2');
  const grid = document.getElementById('crosswordGridWords');
  if (mem2 && grid) {
    const roGrid = document.createElement('div');
    roGrid.className = 'cw-readonly-grid';
    grid.querySelectorAll('.cw-grid-row').forEach(row => {
      const roRow = document.createElement('div');
      roRow.className = 'cw-grid-row';
      Array.from(row.children).forEach(cell => {
        if (cell.classList.contains('cw-spacer')) {
          const sp = document.createElement('span');
          sp.className = 'cw-readonly-spacer';
          roRow.appendChild(sp);
        } else {
          const span = document.createElement('span');
          span.className = 'cw-readonly-cell';
          if (cell.classList.contains('highlight-window')) span.classList.add('highlight-window');
          span.textContent = (cell.value || '').toUpperCase();
          roRow.appendChild(span);
        }
      });
      roGrid.appendChild(roRow);
    });
    mem2.innerHTML = '<span class="step-memory-title">📌 Grelha preenchida no Enigma 2 (coluna destacada a dourado):</span>';
    mem2.appendChild(roGrid);
  }
}

function buildWordsCrossword() {
  initClickablePoemWords();
  const container = document.getElementById('crosswordGridWords');
  if (!container) return;
  container.innerHTML = '';

  // 6 rows aligned so col 8 forms P-O-E-M-A-S vertically
  const rows = [
    { start: 8, len: 5, given: { 11: 'M' } },                       // 1 - POEMA (M)
    { start: 5, len: 6, given: { 5: 'E', 10: 'A' } },               // 2 - ESCOLA (E, A)
    { start: 7, len: 10, given: { 9: 'S', 12: 'B', 16: 'A' } },     // 3 - DESCOBERTA (S, B, A)
    { start: 7, len: 6, given: { 10: 'G' } },                       // 4 - AMIGOS (G)
    { start: 8, len: 7, given: { 11: 'N' } },                       // 5 - ATENÇÃO (primeiro A na col 8; N)
    { start: 6, len: 9, given: { 7: 'I', 13: 'A' } }                // 6 - HISTÓRIAS (primeiro S na col 8; primeiro I na col 7, A na col 13)
  ];
  const TOTAL_COLS = 17;
  const WINDOW_COL = 8;

  rows.forEach((rowCfg, rIdx) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'cw-grid-row';
    for (let c = 0; c < TOTAL_COLS; c++) {
      if (c < rowCfg.start || c >= rowCfg.start + rowCfg.len) {
        const sp = document.createElement('span');
        sp.className = 'cw-spacer';
        rowEl.appendChild(sp);
      } else {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.maxLength = 1;
        inp.autocomplete = 'off';
        inp.id = `cw_${rIdx}_${c}`;
        inp.className = 'cw-input';
        if (c === WINDOW_COL) inp.classList.add('highlight-window');
        if (rowCfg.given[c]) {
          inp.value = rowCfg.given[c];
          inp.readOnly = true;
          inp.classList.add('given');
        } else {
          inp.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase();
            if (e.target.value.length === 1) {
              // Move focus to next editable cell in same row
              for (let nc = c + 1; nc < rowCfg.start + rowCfg.len; nc++) {
                const next = document.getElementById(`cw_${rIdx}_${nc}`);
                if (next && !next.readOnly) {
                  next.focus();
                  break;
                }
              }
            }
          });
          inp.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && !e.target.value) {
              for (let pc = c - 1; pc >= rowCfg.start; pc--) {
                const prev = document.getElementById(`cw_${rIdx}_${pc}`);
                if (prev && !prev.readOnly) {
                  prev.focus();
                  break;
                }
              }
            }
          });
        }
        rowEl.appendChild(inp);
      }
    }
    container.appendChild(rowEl);
  });
}

// --- Animal Cards Drag & Drop (Natureza Enigma 1) ---
const ANIMAL_CARD_IDS = [
  'golfinho', 'galinha', 'cavalo_marinho', 'polvo',
  'baleia', 'pinguim', 'peixe_voador', 'sapo',
  'cavalo', 'avestruz', 'tubarao', 'tartaruga',
  'elefante', 'flamingo', 'enguia', 'borboleta',
  'morcego', 'pelicano', 'raia', 'aranha'
];
let selectedAnimalCardId = null;

const excludedNatureGroups = new Set();
let selectedNatureEnigma3 = [null, null, null];

function renderNatureAnimalSlots() {
  for (let i = 0; i < 3; i++) {
    const prev = document.getElementById(`natSlotPreview${i}`);
    if (!prev) continue;
    const id = selectedNatureEnigma3[i];
    if (id && ANIMAL_CARD_IDS.includes(id)) {
      prev.innerHTML = `<img src="assets/cartoes/animais/${id}.png" alt="${id}">`;
    } else {
      prev.textContent = '?';
    }
  }
  document.querySelectorAll('#natureMemoryStep2 .nat-pick-thumb').forEach(btn => {
    btn.classList.toggle('picked', selectedNatureEnigma3.includes(btn.dataset.animalId));
  });
}

function selectNatureAnimalForEnigma3(id) {
  const existingIdx = selectedNatureEnigma3.indexOf(id);
  if (existingIdx !== -1) {
    selectedNatureEnigma3[existingIdx] = null;
  } else {
    const emptyIdx = selectedNatureEnigma3.indexOf(null);
    if (emptyIdx !== -1) {
      selectedNatureEnigma3[emptyIdx] = id;
    } else {
      selectedNatureEnigma3[2] = id;
    }
  }
  renderNatureAnimalSlots();
  saveCurrentGameState(true, false);
}

function clearNatureAnimalSlot(idx) {
  selectedNatureEnigma3[idx] = null;
  renderNatureAnimalSlots();
  saveCurrentGameState(true, false);
}
window.clearNatureAnimalSlot = clearNatureAnimalSlot;

function updateNatureGroupCards() {
  const groupsData = [1, 2, 3, 4].map(i => {
    const name = (document.getElementById(`natGroup${i}`)?.value || '').trim() || `Grupo ${i}`;
    const animals = Array.from(document.querySelectorAll(`#natDropItems${i} .animal-card-item`))
      .map(c => c.dataset.animalId)
      .filter(Boolean);
    return { key: `group${i}`, name, animals };
  });

  const container = document.getElementById('natEnigma2Groups');
  if (container) {
    container.innerHTML = '';
    groupsData.forEach(g => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'nat-group-choice-card';
      const isExcl = excludedNatureGroups.has(g.key);
      if (isExcl) card.classList.add('eliminated-group');

      const title = document.createElement('div');
      title.className = 'choice-title';
      title.innerHTML = `<span>${g.name}</span><small>${isExcl ? '✖ Riscado' : `${g.animals.length} cartões`}</small>`;
      card.appendChild(title);

      const thumbs = document.createElement('div');
      thumbs.className = 'choice-thumbs';
      g.animals.forEach(id => {
        const img = document.createElement('img');
        img.src = `assets/cartoes/animais/${id}.png`;
        img.alt = id;
        thumbs.appendChild(img);
      });
      card.appendChild(thumbs);

      card.onclick = () => {
        if (excludedNatureGroups.has(g.key)) excludedNatureGroups.delete(g.key);
        else excludedNatureGroups.add(g.key);
        updateNatureGroupCards();
        saveCurrentGameState(true, false);
      };
      container.appendChild(card);
    });
  }

  const mem3 = document.getElementById('natureMemoryStep2');
  if (mem3) {
    const remaining = groupsData.filter(g => !excludedNatureGroups.has(g.key));
    mem3.innerHTML = '<span class="step-memory-title">📌 Grupos restantes (clica na imagem de um animal para o selecionar por ordem):</span>';
    const grid = document.createElement('div');
    grid.className = 'nat-groups-select-grid';
    remaining.forEach(g => {
      const box = document.createElement('div');
      box.className = 'nat-group-choice-card';
      box.style.cursor = 'default';
      const title = document.createElement('div');
      title.className = 'choice-title';
      title.innerHTML = `<span>${g.name}</span><small>${g.animals.length} cartões</small>`;
      box.appendChild(title);
      const thumbs = document.createElement('div');
      thumbs.className = 'choice-thumbs';
      g.animals.forEach(id => {
        const pickBtn = document.createElement('button');
        pickBtn.type = 'button';
        pickBtn.className = 'nat-pick-thumb';
        pickBtn.dataset.animalId = id;
        if (selectedNatureEnigma3.includes(id)) pickBtn.classList.add('picked');
        const img = document.createElement('img');
        img.src = `assets/cartoes/animais/${id}.png`;
        img.alt = id;
        pickBtn.appendChild(img);
        pickBtn.onclick = () => selectNatureAnimalForEnigma3(id);
        thumbs.appendChild(pickBtn);
      });
      box.appendChild(thumbs);
      grid.appendChild(box);
    });
    mem3.appendChild(grid);
    renderNatureAnimalSlots();
  }
}

function moveAnimalCardTo(animalId, targetGroup) {
  const card = document.querySelector(`.animal-card-item[data-animal-id="${animalId}"]`);
  if (!card) return;
  let dest = null;
  if (targetGroup === 'pool') {
    dest = document.getElementById('animalDeckPool');
  } else {
    const num = targetGroup.replace('group', '');
    dest = document.getElementById(`natDropItems${num}`);
  }
  if (dest) {
    dest.appendChild(card);
    card.classList.remove('selected-card');
    selectedAnimalCardId = null;
  }
}

function restoreAnimalGroups(animalGroups) {
  const pool = document.getElementById('animalDeckPool');
  if (!pool) return;
  document.querySelectorAll('.animal-card-item').forEach(c => pool.appendChild(c));
  ['group1', 'group2', 'group3', 'group4'].forEach(gKey => {
    const ids = animalGroups[gKey];
    if (Array.isArray(ids)) {
      ids.forEach(id => moveAnimalCardTo(id, gKey));
    }
  });
}

function buildAnimalSortingCards() {
  const pool = document.getElementById('animalDeckPool');
  if (!pool) return;
  pool.innerHTML = '';

  ANIMAL_CARD_IDS.forEach(id => {
    const card = document.createElement('div');
    card.className = 'animal-card-item';
    card.draggable = true;
    card.dataset.animalId = id;
    card.title = id.replace('_', ' ');

    const img = document.createElement('img');
    img.src = `assets/cartoes/animais/${id}.png`;
    img.alt = id.replace('_', ' ');
    card.appendChild(img);

    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', id);
      selectedAnimalCardId = id;
    });

    card.addEventListener('click', (e) => {
      e.stopPropagation();
      if (selectedAnimalCardId === id) {
        card.classList.remove('selected-card');
        selectedAnimalCardId = null;
      } else {
        document.querySelectorAll('.animal-card-item.selected-card').forEach(c => c.classList.remove('selected-card'));
        card.classList.add('selected-card');
        selectedAnimalCardId = id;
      }
    });

    pool.appendChild(card);
  });

  const zones = [pool, ...[1, 2, 3, 4].map(n => document.getElementById(`natDropZone${n}`))];
  zones.forEach(zone => {
    if (!zone) return;
    zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('drag-over');
    });
    zone.addEventListener('dragleave', () => {
      zone.classList.remove('drag-over');
    });
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain') || selectedAnimalCardId;
      if (id && zone.dataset.group) {
        moveAnimalCardTo(id, zone.dataset.group);
        saveCurrentGameState(true, false);
      }
    });
    zone.addEventListener('click', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (selectedAnimalCardId && zone.dataset.group) {
        moveAnimalCardTo(selectedAnimalCardId, zone.dataset.group);
        saveCurrentGameState(true, false);
      }
    });
  });
}

// --- Build Cylinder Tumblers ---
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function renderDialContent(groupKey, dialElem, val) {
  if (!dialElem) return;
  if (groupKey === 'nature') {
    const safeId = ANIMAL_CARD_IDS.includes(val) ? val : ANIMAL_CARD_IDS[0];
    dialElem.innerHTML = `<img src="assets/cartoes/animais/${safeId}.png" alt="${safeId}" class="dial-animal-img">`;
  } else {
    dialElem.textContent = val;
  }
}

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
    renderDialContent(groupKey, viewPort, disc.current[i]);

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

  if (groupKey === 'nature') {
    let currIdx = ANIMAL_CARD_IDS.indexOf(disc.current[dialIndex]);
    if (currIdx === -1) currIdx = 0;
    currIdx = (currIdx + direction + ANIMAL_CARD_IDS.length) % ANIMAL_CARD_IDS.length;
    disc.current[dialIndex] = ANIMAL_CARD_IDS[currIdx];
  } else if (typeof disc.target[0] === 'string') {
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
  renderDialContent(groupKey, dialElem, disc.current[dialIndex]);
  saveCurrentGameState(true);
}

function playMysticalVaultUnlockSound() {
  initAudio();
  if (!audioCtx) return;
  try {
    const now = audioCtx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 1.1);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 1.15);
    });
  } catch (e) {}
}

function openVaultReadyModal() {
  const modal = document.getElementById('vaultReadyModal');
  if (modal) modal.classList.remove('hidden');
}

function closeVaultReadyModal() {
  const modal = document.getElementById('vaultReadyModal');
  if (modal) modal.classList.add('hidden');
}
window.openVaultReadyModal = openVaultReadyModal;
window.closeVaultReadyModal = closeVaultReadyModal;

// --- Test Disc Opening ---
function testDisc(groupKey) {
  initAudio();
  const disc = gameState.discs[groupKey];
  const isCorrect = disc.target.every((val, idx) => disc.current[idx] === val);

  if (isCorrect) {
    const wasAllUnlocked = !!(gameState.discs.words?.unlocked && gameState.discs.numbers?.unlocked && gameState.discs.nature?.unlocked);
    disc.unlocked = true;
    if (gameState.enigmas[groupKey]) {
      gameState.enigmas[groupKey] = [true, true, true];
    }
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

    // Update central vault table relic & lock state
    updateVaultRelic(groupKey);
    updateVaultLockState();

    showToast(`✨ Parabéns! O Disco dos Guardiões (${groupKey.toUpperCase()}) foi destrancado com sucesso!`);
    saveCurrentGameState(true);
    updateMissionsHubUI();

    const nowAllUnlocked = !!(gameState.discs.words?.unlocked && gameState.discs.numbers?.unlocked && gameState.discs.nature?.unlocked);
    if (nowAllUnlocked && !wasAllUnlocked) {
      playMysticalVaultUnlockSound();
      setTimeout(() => {
        openVaultReadyModal();
      }, 650);
    }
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
    const val = sharedGameState?.respostas_enigmas?.words?.scrollDigit || '';
    if (relic) {
      relic.classList.toggle('active', isUnlocked);
      relic.classList.toggle('locked', !isUnlocked);
    }
    if (txt) {
      if (isUnlocked) {
        txt.innerHTML = `<div style="font-size:0.86rem;">📌 <strong>Resumo:</strong> Palavra do cilindro ➔ <strong>POEMAS</strong></div>
          <div class="parchment-riddle-text">Recuperem a palavra <strong>POEMAS</strong> e tirem as vogais. <strong>Quantas letras ficaram?</strong></div>
          <div class="parchment-edit-row">
            <label for="vaultAnsWords">Descoberta:</label>
            <input type="number" id="vaultAnsWords" class="parchment-digit-input" min="0" max="9" placeholder="?" value="${val}" oninput="saveScrollDiscovery('words', false, this.value)" onchange="saveScrollDiscovery('words', true, this.value)">
          </div>`;
      } else {
        txt.innerHTML = '<span class="relic-locked-hint">🔒 Trancado no Disco das Palavras<br><small>Resolvam os 3 enigmas e abram o disco para libertar o pergaminho.</small></span>';
      }
    }
  } else if (groupKey === 'numbers') {
    const relic = document.getElementById('relicNumbers');
    const txt = document.getElementById('relicTextNumbers');
    const val = sharedGameState?.respostas_enigmas?.numbers?.scrollDigit || '';
    if (relic) {
      relic.classList.toggle('active', isUnlocked);
      relic.classList.toggle('locked', !isUnlocked);
    }
    if (txt) {
      if (isUnlocked) {
        txt.innerHTML = `<div class="parchment-riddle-text">Comecem com <strong>1, 2, 3, 4 e 5</strong>. Eliminem os pares e os maiores que 2. <strong>Que algarismo restou?</strong></div>
          <div class="parchment-edit-row">
            <label for="vaultAnsNumbers">Descoberta:</label>
            <input type="number" id="vaultAnsNumbers" class="parchment-digit-input" min="0" max="9" placeholder="?" value="${val}" oninput="saveScrollDiscovery('numbers', false, this.value)" onchange="saveScrollDiscovery('numbers', true, this.value)">
          </div>`;
      } else {
        txt.innerHTML = '<span class="relic-locked-hint">🔒 Trancado no Disco dos Números<br><small>Resolvam os 3 enigmas e abram o disco para libertar o pergaminho.</small></span>';
      }
    }
  } else if (groupKey === 'nature') {
    const relic = document.getElementById('relicNature');
    const txt = document.getElementById('relicTextNature');
    const val = sharedGameState?.respostas_enigmas?.nature?.scrollDigit || '';
    const birdGroup = [1, 2, 3, 4]
      .map(i => ({
        name: (document.getElementById(`natGroup${i}`)?.value || '').trim(),
        animals: Array.from(document.querySelectorAll(`#natDropItems${i} .animal-card-item`)).map(c => c.dataset.animalId)
      }))
      .find(g => g.animals.includes('pinguim') || g.animals.includes('galinha')) || { name: 'Aves', animals: ['galinha', 'pinguim', 'avestruz', 'flamingo', 'pelicano'] };
    const thumbsHtml = birdGroup.animals
      .map(id => `<img src="assets/cartoes/animais/${id}.png" alt="${id}" style="width:28px;height:36px;object-fit:cover;border-radius:4px;border:1px solid #8c5a2b;">`)
      .join('');
    if (relic) {
      relic.classList.toggle('active', isUnlocked);
      relic.classList.toggle('locked', !isUnlocked);
    }
    if (txt) {
      if (isUnlocked) {
        txt.innerHTML = `<div style="font-size:0.86rem;">📌 <strong>Resumo (${birdGroup.name || 'Aves'}):</strong><div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-top:4px;">${thumbsHtml}</div></div>
          <div class="parchment-riddle-text">Recuperem o grupo das aves e excluam a ave que nada debaixo de água. <strong>Quantas aves ficam?</strong></div>
          <div class="parchment-edit-row">
            <label for="vaultAnsNature">Descoberta:</label>
            <input type="number" id="vaultAnsNature" class="parchment-digit-input" min="0" max="9" placeholder="?" value="${val}" oninput="saveScrollDiscovery('nature', false, this.value)" onchange="saveScrollDiscovery('nature', true, this.value)">
          </div>`;
      } else {
        txt.innerHTML = '<span class="relic-locked-hint">🔒 Trancado no Disco da Natureza<br><small>Resolvam os 3 enigmas e abram o disco para libertar o pergaminho.</small></span>';
      }
    }
  }
}

// --- Build The 3-Digit Chest Lock ---
function buildLeversRack() {
  const container = document.getElementById('chestDials');
  if (!container) return;
  container.innerHTML = '';

  if (!Array.isArray(gameState.levers) || gameState.levers.length !== 3) {
    gameState.levers = [0, 0, 0];
  }

  for (let i = 0; i < 3; i++) {
    const col = document.createElement('div');
    col.className = 'chest-dial-col';

    const btnUp = document.createElement('button');
    btnUp.type = 'button';
    btnUp.className = 'chest-dial-btn';
    btnUp.textContent = '▲';
    btnUp.onclick = () => toggleLever(i, 1);

    const val = document.createElement('div');
    val.className = 'chest-dial-val';
    val.id = `chest_dial_${i}`;
    val.textContent = gameState.levers[i];

    const btnDown = document.createElement('button');
    btnDown.type = 'button';
    btnDown.className = 'chest-dial-btn';
    btnDown.textContent = '▼';
    btnDown.onclick = () => toggleLever(i, -1);

    col.appendChild(btnUp);
    col.appendChild(val);
    col.appendChild(btnDown);
    container.appendChild(col);
  }
}

function toggleLever(index, direction = 1) {
  if (!isVaultAccessUnlocked()) {
    playSound('error');
    showToast('🔒 O Cofre Final está trancado até os três grupos descobrirem os 3 enigmas!');
    return;
  }
  playSound('gear');
  gameState.levers[index] = ((gameState.levers[index] || 0) + direction + 10) % 10;

  const disp = document.getElementById(`chest_dial_${index}`);
  if (disp) disp.textContent = gameState.levers[index];
  saveCurrentGameState(true);
}

function resetLevers() {
  if (!isVaultAccessUnlocked()) {
    playSound('error');
    showToast('🔒 O Cofre Final está trancado até os três grupos descobrirem os 3 enigmas!');
    return;
  }
  playSound('gear');
  gameState.levers = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const disp = document.getElementById(`chest_dial_${i}`);
    if (disp) disp.textContent = '0';
  }
  const feedback = document.getElementById('vaultFeedback');
  if (feedback) feedback.classList.add('hidden');
  saveCurrentGameState(true);
}

// --- Test Vault 3-Digit Chest ---
function testVault() {
  initAudio();
  const feedback = document.getElementById('vaultFeedback');

  const allDiscsUnlocked = !!(gameState.discs.words?.unlocked && gameState.discs.numbers?.unlocked && gameState.discs.nature?.unlocked);
  if (!allDiscsUnlocked) {
    playSound('error');
    if (feedback) {
      feedback.classList.remove('hidden');
      feedback.classList.add('error');
      feedback.textContent = '🔒 A Arca resiste! Os três discos dos Guardiões ainda não estão todos destrancados!';
    }
    return;
  }

  const isCorrect = gameState.levers.every((val, idx) => val === gameState.targetLevers[idx]);

  if (isCorrect) {
    gameState.vaultUnlocked = true;
    playSound('vaultOpen');
    const chestEl = document.getElementById('treasureChestReal');
    if (chestEl) {
      chestEl.classList.remove('chest-opening');
      void chestEl.offsetWidth;
      chestEl.classList.add('chest-opening');
    }
    if (feedback) {
      feedback.classList.remove('hidden', 'error');
      feedback.textContent = '✨ O cadeado de 3 dígitos abriu! A Arca da Escola está a abrir-se...';
    }
    saveCurrentGameState(true);
    setTimeout(() => {
      playSound('victory');
      openVictoryModal();
    }, 2000);
  } else {
    playSound('error');
    if (feedback) {
      feedback.classList.add('hidden');
      feedback.classList.remove('error');
    }
    openDiscErrorModal(
      'O cadeado resiste! Verifiquem as pistas dos três grupos para alinhar os 3 dígitos corretos.',
      null,
      {
        title: 'O Cadeado Resiste!',
        buttonText: '🔍 Rever os Pergaminhos',
        isVault: true
      }
    );
  }
}

function openVictoryModal() {
  const modal = document.getElementById('victoryModal');
  if (modal) {
    modal.classList.remove('hidden');
  }
}

function closeVictoryModal() {
  const modal = document.getElementById('victoryModal');
  if (modal) modal.classList.add('hidden');
}

// --- Modal Popup Quadrado Central: Aviso do Disco Resiste ---
let currentDiscErrorGroup = null;
let currentDiscErrorIsVault = false;

function openDiscErrorModal(message, groupKey, options = {}) {
  currentDiscErrorGroup = groupKey || null;
  currentDiscErrorIsVault = !!options.isVault;
  const modal = document.getElementById('discErrorModal');
  const titleEl = document.getElementById('discErrorTitle');
  const msgEl = document.getElementById('discErrorMessage');
  const btnEl = document.getElementById('discErrorBtn');
  if (titleEl) {
    titleEl.textContent = options.title || 'O Disco Resiste!';
  }
  if (btnEl) {
    btnEl.textContent = options.buttonText || '🔍 Rever os Enigmas';
  }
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
  if (shouldScrollToEnigmas) {
    if (currentDiscErrorIsVault) {
      const relics = document.querySelector('.central-table-relics');
      if (relics) relics.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (currentDiscErrorGroup) {
      scrollToActiveCard(currentDiscErrorGroup);
    }
  }
}

window.openDiscErrorModal = openDiscErrorModal;
window.closeDiscErrorModal = closeDiscErrorModal;

// --- Intro Screen, Fullscreen Video & Written Story Modal ---
let isFinishingVideo = false;

function startIntroExperience() {
  isFinishingVideo = false;
  const introOverlay = document.getElementById('introOverlay');
  const videoOverlay = document.getElementById('videoOverlay');
  const introVideo = document.getElementById('introVideo');

  if (introOverlay) {
    introOverlay.classList.add('hidden');
    introOverlay.style.display = 'none';
  }
  if (videoOverlay) {
    videoOverlay.classList.remove('hidden');
    videoOverlay.style.display = 'flex';
  }

  // Enter browser fullscreen on user click gesture
  try {
    const fsTarget = document.documentElement;
    if (!document.fullscreenElement && fsTarget.requestFullscreen) {
      fsTarget.requestFullscreen().catch(() => {});
    }
  } catch (e) {}

  if (introVideo) {
    try {
      if (introVideo.readyState > 0) {
        introVideo.currentTime = 0;
      }
    } catch (e) {}
    const playPromise = introVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        showToast('Clica no botão ▶ do vídeo para iniciar a reprodução.');
      });
    }
  }
}

function finishIntroVideo() {
  if (isFinishingVideo) return;
  isFinishingVideo = true;

  const videoOverlay = document.getElementById('videoOverlay');
  const introVideo = document.getElementById('introVideo');

  if (introVideo) {
    introVideo.pause();
    if (document.fullscreenElement === introVideo && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }
  if (videoOverlay) {
    videoOverlay.classList.add('hidden');
    videoOverlay.style.display = 'none';
  }

  try {
    sessionStorage.setItem('guardioes_intro_seen', 'true');
  } catch (e) {}

  switchTab('tab-missions');
  showToast('Bem-vindos à Escola dos Guardiões!');
}

function openWrittenStoryModal() {
  const modal = document.getElementById('writtenStoryModal');
  const introVideo = document.getElementById('introVideo');
  if (introVideo && !introVideo.paused) {
    introVideo.pause();
  }
  if (modal) modal.classList.remove('hidden');
}

function closeWrittenStoryModal() {
  const modal = document.getElementById('writtenStoryModal');
  if (modal) modal.classList.add('hidden');
}

function openFlyerModal() {
  const modal = document.getElementById('flyerModal');
  if (modal) modal.classList.remove('hidden');
}

function closeFlyerModal() {
  const modal = document.getElementById('flyerModal');
  if (modal) modal.classList.add('hidden');
}

function toggleVideoSize() {
  const video = document.getElementById('introVideo');
  const btn = document.getElementById('btnToggleVideoSize');
  if (!video) return;
  const isCompact = video.classList.toggle('compact');
  if (btn) {
    btn.innerHTML = isCompact
      ? '<span>🔎 Aumentar Vídeo</span>'
      : '<span>🔍 Reduzir Vídeo</span>';
  }
}

window.startIntroExperience = startIntroExperience;
window.finishIntroVideo = finishIntroVideo;
window.openWrittenStoryModal = openWrittenStoryModal;
window.closeWrittenStoryModal = closeWrittenStoryModal;
window.openFlyerModal = openFlyerModal;
window.closeFlyerModal = closeFlyerModal;
window.toggleVideoSize = toggleVideoSize;

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDiscErrorModal();
    closeVictoryModal();
    closeWrittenStoryModal();
    closeFlyerModal();
    closeVaultReadyModal();
  }
});

// --- Initialize Everything On Load ---
document.addEventListener('DOMContentLoaded', async () => {
  // Intro video end listener
  const introVideo = document.getElementById('introVideo');
  if (introVideo) {
    introVideo.addEventListener('ended', finishIntroVideo);
  }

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

  // Build the Words Interactive Crossword Grid & Animal Cards Drag-and-Drop
  buildWordsCrossword();
  buildAnimalSortingCards();

  // Build the 3 Cylinders
  buildTumbler('words', 'tumblerWords');
  buildTumbler('numbers', 'tumblerNumbers');
  buildTumbler('nature', 'tumblerNature');

  // Build the 8 Levers Rack
  buildLeversRack();

  // Load saved student assignments, enigmas, discs and answers from JSON / LocalStorage FIRST!
  await initGameArchive();

  // Initialize Scene according to saved state (clamped to current storyScenes length)
  const rawInitialScene = (typeof sharedGameState.cena_atual === 'number') ? sharedGameState.cena_atual : 0;
  const initialScene = Math.max(0, Math.min(rawInitialScene, storyScenes.length - 1));
  updateScene(initialScene, false);

  // Inicializar estado visual dos 3 pergaminhos da mesa central do cofre e bloqueio do cofre
  updateVaultRelic('words');
  updateVaultRelic('numbers');
  updateVaultRelic('nature');
  updateVaultLockState();

  // Restore last active tab if the student was inside a group mission
  try {
    const lastTab = sessionStorage.getItem('guardioes_last_tab');
    if (lastTab && document.getElementById(lastTab) && (lastTab === 'tab-words' || lastTab === 'tab-numbers' || lastTab === 'tab-nature' || (lastTab === 'tab-vault' && isVaultAccessUnlocked()))) {
      switchTab(lastTab);
    }
  } catch (e) {}
});
