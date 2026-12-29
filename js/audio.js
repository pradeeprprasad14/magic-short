/* Magic Sorting Garden - Procedural Web Audio Music, SFX & Robust Voice Integration */
(function (GG) {
  let ctx = null;
  let musicTimer = null;
  let melodyStep = 0;
  let lastSpokenText = '';
  let unlocked = false;
  let availableVoices = [];
  let cachedBestVoice = null;
  let voiceListeners = [];
  let stateListeners = [];
  let isSpeakingNow = false;
  let keepAliveTimer = null;
  let speakTimeout = null;
  let currentPriority = 'low';
  let lastItemSpokenAt = 0;

  const NOTES = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, _: 0
  };

  const MELODY = [
    'C5', 'E5', 'G5', 'E5',  'A5', 'G5', 'E5', '_',
    'F5', 'A5', 'G5', 'F5',  'E5', 'D5', 'C5', '_',
    'D5', 'F5', 'A5', 'F5',  'G5', 'E5', 'C5', '_',
    'F5', 'E5', 'D5', 'G5',  'C5', '_',  '_',  '_'
  ];

  const BASS = [
    'C4', '_',  'G4', '_',   'C4', '_',  'G4', '_',
    'F4', '_',  'C4', '_',   'C4', '_',  'G4', '_',
    'D4', '_',  'A4', '_',   'E4', '_',  'C4', '_',
    'F4', '_',  'G4', '_',   'C4', '_',  '_',  '_'
  ];

  function getActiveLangMeta() {
    return GG.I18n ? GG.I18n.getLangMeta() : { code: 'en', voiceLang: 'en-US' };
  }

  function scoreVoice(v, targetCode) {
    if (!v || !v.lang) return -1000;
    const lang = v.lang.toLowerCase();
    const tc = (targetCode || getActiveLangMeta().code).toLowerCase();
    if (!lang.startsWith(tc)) return -500;

    const name = (v.name || '').toLowerCase();
    let score = 0;

    if (/natural/.test(name)) score += 140;
    if (/neural|wavenet|multilingual/.test(name)) score += 115;
    if (/online/.test(name)) score += 70;
    if (/enhanced|premium|siri/.test(name)) score += 105;
    if (/google/.test(name)) score += 85;

    // Extra bonus for warm, cheerful child-friendly storyteller voices (Ana is Edge's real child neural voice!)
    if (/\bana\b/.test(name)) score += 65;
    if (/\b(aria|jenny|ava|emma|sonia|libby|clara|samantha|karen|moira|tessa|zoe|allison|serena|martha|victoria|fiona|nicky|swara|madhur|neerja|prabhat|elena|dalia|paulina|monica|elvira|denise|julie|amelie|audrey|vivienne)\b/.test(name)) {
      score += 50;
    }

    // Heavily deprioritize novelty/synth voices
    if (/espeak|festival|mbrola|compact|novelty|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|organ|pipe|princess|ralph|trinoids|whisper|zarvox|wobble/.test(name)) {
      score -= 220;
    }

    // Deprioritize flat legacy desktop SAPI5 voices ONLY when they are not neural/enhanced
    const isNeural = /natural|neural|wavenet|multilingual|enhanced|premium|siri/i.test(name);
    if (!isNeural && /\b(david|mark|zira|hazel|george|richard|james|ravi|heera|kalpana|pablo|paul|hortense|stefan|hedda|katja)\b/.test(name)) {
      score -= 85;
    }

    if (/desktop/.test(name) && !isNeural) score -= 45;
    if (/en-us|en-gb|en-au|en-ca|en-in|hi-in|es-es|es-mx|fr-fr|fr-ca/.test(lang)) score += 12;
    return score;
  }

  let allVoicesRaw = [];
  let isRefreshingVoices = false;
  let lastVoiceListSig = '';

  // Pure read helper — NEVER triggers refreshVoices(), so zero recursion is ever possible!
  function pickActiveVoice() {
    const s = getSettings();
    if (s.voiceName) {
      const exact = allVoicesRaw.find((v) => v.name === s.voiceName) || availableVoices.find((v) => v.name === s.voiceName);
      if (exact) return exact;
    }
    return cachedBestVoice || availableVoices[0] || null;
  }

  function refreshVoices(forceNotify) {
    if (isRefreshingVoices) return availableVoices;
    if (!('speechSynthesis' in window) || !window.speechSynthesis.getVoices) return [];
    isRefreshingVoices = true;
    let changed = false;
    try {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) allVoicesRaw = list.slice();
      const targetCode = getActiveLangMeta().code;

      const langMatches = allVoicesRaw
        .filter((v) => v.lang && v.lang.toLowerCase().startsWith(targetCode))
        .slice()
        .sort((a, b) => scoreVoice(b, targetCode) - scoreVoice(a, targetCode));

      // If browser exposes fewer than 2 voices for this language, keep fallback English/all voices selectable too
      availableVoices = langMatches.length >= 2
        ? langMatches
        : langMatches.concat(
            allVoicesRaw
              .filter((v) => !langMatches.includes(v))
              .sort((a, b) => scoreVoice(b, 'en') - scoreVoice(a, 'en'))
              .slice(0, 14)
          );

      cachedBestVoice = langMatches[0] || availableVoices[0] || allVoicesRaw[0] || null;

      const sig = `${targetCode}|` + availableVoices.map((v) => v.name).join('||');
      if (sig !== lastVoiceListSig) {
        lastVoiceListSig = sig;
        changed = true;
      }
    } finally {
      isRefreshingVoices = false;
    }

    if (changed || forceNotify) {
      const active = pickActiveVoice();
      voiceListeners.forEach((fn) => {
        try { fn(availableVoices, active); } catch (e) {}
      });
    }
    return availableVoices;
  }

  function initVoices() {
    if (!('speechSynthesis' in window)) return;
    refreshVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    } else if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
    setTimeout(refreshVoices, 250);
    setTimeout(refreshVoices, 900);
    setTimeout(refreshVoices, 2200);
  }

  function notifySpeaking(active) {
    isSpeakingNow = !!active;
    stateListeners.forEach((fn) => {
      try { fn(isSpeakingNow); } catch (e) {}
    });
  }

  function startKeepAlive() {
    stopKeepAlive();
  }

  function stopKeepAlive() {
    if (keepAliveTimer) {
      clearInterval(keepAliveTimer);
      keepAliveTimer = null;
    }
  }

  function getActiveVoice() {
    return pickActiveVoice();
  }

  function getVoiceLabel(v) {
    if (!v) return 'Browser Default';
    return v.name
      .replace(/^Microsoft\s+/i, '')
      .replace(/^Google\s+/i, 'Google ')
      .replace(/\s*-\s*English\s*\([^)]*\)/i, '')
      .replace(/\s*Online\s*\(Natural\)/i, ' ★ Natural')
      .trim();
  }

  function onVoicesReady(cb) {
    if (typeof cb === 'function') {
      voiceListeners.push(cb);
      if (availableVoices.length > 0) cb(availableVoices, getActiveVoice());
    }
  }

  function onSpeakingChange(cb) {
    if (typeof cb === 'function') stateListeners.push(cb);
  }

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureContext();
    refreshVoices();
    startMusicLoop();
    if (unlocked) return;
    unlocked = true;
    try {
      if ('speechSynthesis' in window) {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      }
    } catch (e) {}
  }

  // Try starting music immediately on page load (works automatically where browser permits autoplay),
  // and bind a global one-shot capture listener so ANY first touch/click/key anywhere starts it instantaneously!
  let autoUnlockBound = false;
  function tryAutoStart() {
    ensureContext();
    startMusicLoop();
    if (ctx && ctx.state === 'running') {
      unlocked = true;
      return;
    }
    if (autoUnlockBound) return;
    autoUnlockBound = true;
    const cleanup = () => {
      ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'].forEach((evt) => {
        window.removeEventListener(evt, onFirstGesture, true);
      });
    };
    const onFirstGesture = () => {
      unlock();
      if (ctx) {
        if (ctx.state === 'running') {
          cleanup();
        } else if (ctx.resume) {
          ctx.resume().then(() => {
            if (ctx.state === 'running') {
              unlocked = true;
              startMusicLoop();
              cleanup();
            }
          }).catch(() => {});
        }
      }
    };
    ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, onFirstGesture, { capture: true, passive: true });
    });
  }

  function getSettings() {
    return GG.Progress ? GG.Progress.getSettings() : { music: true, sfx: true, voice: true, soundMuted: false };
  }

  function isSfxOn() {
    const s = getSettings();
    return !s.soundMuted && s.sfx;
  }

  function isMusicOn() {
    const s = getSettings();
    return !s.soundMuted && s.music;
  }

  function isVoiceOn() {
    const s = getSettings();
    return !s.soundMuted && s.voice;
  }

  function playTone(freq, duration, type, volume, delay, pitchEnd) {
    if (!freq) return;
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (pitchEnd) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, pitchEnd), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume || 0.12, t0 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.04);
  }

  function startMusicLoop() {
    if (musicTimer) return;
    // Play the opening note immediately on start (no 340ms initial silence!)
    const playStep = () => {
      if (!isMusicOn() || !ctx || ctx.state !== 'running') return;
      const duck = isSpeakingNow ? 0.5 : 1.0;
      const m = NOTES[MELODY[melodyStep % MELODY.length]];
      const b = NOTES[BASS[melodyStep % BASS.length]];
      if (m) {
        playTone(m, 0.34, 'triangle', 0.03 * duck, 0);
        playTone(m * 2, 0.18, 'sine', 0.009 * duck, 0);
      }
      if (b) {
        playTone(b, 0.42, 'sine', 0.022 * duck, 0);
      }
      melodyStep = (melodyStep + 1) % MELODY.length;
    };
    playStep();
    musicTimer = setInterval(playStep, 340);
  }

  function stopMusicLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function sfxClick() { if (isSfxOn()) playTone(540, 0.09, 'sine', 0.1, 0, 740); }
  function sfxPickup() { if (isSfxOn()) playTone(420, 0.12, 'triangle', 0.11, 0, 660); }
  function sfxCorrect() {
    if (!isSfxOn()) return;
    playTone(523.25, 0.22, 'triangle', 0.14, 0);
    playTone(659.25, 0.24, 'triangle', 0.14, 0.08);
    playTone(783.99, 0.28, 'triangle', 0.15, 0.16);
    playTone(1046.5, 0.42, 'sine', 0.15, 0.24);
  }
  function sfxWrong() {
    if (!isSfxOn()) return;
    playTone(300, 0.18, 'sine', 0.1, 0, 235);
    playTone(230, 0.22, 'sine', 0.08, 0.14, 195);
  }
  function sfxHint() {
    if (!isSfxOn()) return;
    playTone(587.33, 0.16, 'sine', 0.1, 0);
    playTone(880, 0.22, 'sine', 0.11, 0.1);
  }
  function sfxLevelComplete() {
    if (!isSfxOn()) return;
    const seq = [523.25, 659.25, 783.99, 659.25, 1046.5, 1174.66, 1046.5];
    const delays = [0, 0.1, 0.2, 0.3, 0.42, 0.56, 0.72];
    seq.forEach((f, i) => {
      playTone(f, i === seq.length - 1 ? 0.65 : 0.22, 'triangle', 0.14, delays[i]);
      playTone(f * 2, 0.2, 'sine', 0.045, delays[i]);
    });
  }
  function sfxStarPop(index) {
    if (!isSfxOn()) return;
    const pitches = [659.25, 783.99, 1046.5];
    playTone(pitches[index % 3], 0.3, 'triangle', 0.13, 0, pitches[index % 3] * 1.03);
  }
  function sfxGrandFanfare() {
    if (!isSfxOn()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68, 0.88];
    notes.forEach((f, i) => playTone(f, i === notes.length - 1 ? 0.9 : 0.24, 'triangle', 0.15, times[i]));
  }

  function humanizeText(text) {
    return String(text || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      // Preserve natural punctuation pauses at commas, periods, question/exclamation marks, and em-dashes
      .replace(/\s*[—–]\s*/g, ', ')
      .replace(/\.{2,}/g, '. ')
      .replace(/([!?]){2,}/g, '$1')
      .replace(/\bvs\./gi, 'versus')
      .replace(/\bvs\b/gi, 'versus')
      .replace(/&/g, ' and ')
      .replace(/\bLet us\b/g, "Let's")
      .replace(/\blet us\b/g, "let's")
      .replace(/\bThat is\b/g, "That's")
      .replace(/\bthat is\b/g, "that's")
      .replace(/\bIt is\b/g, "It's")
      .replace(/\bit is\b/g, "it's")
      .replace(/\bYou are\b/g, "You're")
      .replace(/\byou are\b/g, "you're")
      .replace(/\bI am\b/g, "I'm")
      .replace(/\bDo not\b/g, "Don't")
      .replace(/\bdo not\b/g, "don't")
      .replace(/\bWe will\b/g, "We'll")
      .replace(/\bYou have\b/g, "You've")
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.!?])/g, '$1')
      .replace(/([,.!?])(?=[^\s,.!?])/g, '$1 ')
      .trim();
  }

  function getVoiceProsody(voice, isShortCallout) {
    const name = (voice && voice.name) ? voice.name.toLowerCase() : '';
    const isNeural = /natural|neural|wavenet|multilingual|enhanced|premium|siri/i.test(name);
    const isGoogle = /google/i.test(name);
    if (isNeural) {
      return isShortCallout ? { rate: 1.03, pitch: 1.03 } : { rate: 0.98, pitch: 1.02 };
    }
    if (isGoogle) {
      return isShortCallout ? { rate: 1.05, pitch: 1.06 } : { rate: 0.99, pitch: 1.05 };
    }
    // Slightly brisk & warmer pitch avoids sluggish, flat robotic cadence on legacy OS voices
    return isShortCallout ? { rate: 1.08, pitch: 1.08 } : { rate: 1.02, pitch: 1.06 };
  }

  function hasLocalClip(clipKey, langCode) {
    if (!clipKey || !window.GG_AUDIO_CLIPS) return false;
    const lc = langCode || getActiveLangMeta().code;
    return !!(window.GG_AUDIO_CLIPS[lc] && window.GG_AUDIO_CLIPS[lc][clipKey]);
  }

  let speakSessionId = 0;

  function speak(text, opts) {
    if (!text) return;
    const options = typeof opts === 'boolean' ? { force: opts } : (opts || {});
    const priority = options.priority || 'high';
    const saveAsLast = options.saveAsLast !== false;

    if (saveAsLast) lastSpokenText = text;
    if (!isVoiceOn() && !options.force) return;

    // Zero-404 hook: if an optional human-recorded MP3 pack is registered via window.GG_AUDIO_CLIPS, play it first!
    const targetMeta = getActiveLangMeta();
    if (options.clipKey && hasLocalClip(options.clipKey, targetMeta.code)) {
      if (playRealClip(options.clipKey, targetMeta.code)) return;
    }

    if (!('speechSynthesis' in window)) return;

    // Allow immediate cancellation only when actually speaking/pending so idle taps fire with zero delay
    if (priority === 'low' && isSpeakingNow && currentPriority === 'high') return;

    try {
      const synth = window.speechSynthesis;
      speakSessionId++;
      const mySession = speakSessionId;
      if (speakTimeout) {
        clearTimeout(speakTimeout);
        speakTimeout = null;
      }

      const wasActive = synth.speaking || synth.pending;
      if (wasActive) {
        synth.cancel();
      }
      stopKeepAlive();

      const spoken = humanizeText(text);
      if (!spoken) return;

      const doSpeak = () => {
        if (mySession !== speakSessionId) return;
        // Refresh cached voice silently only if still empty (never wipes UI!)
        if (!allVoicesRaw.length && synth.getVoices) {
          const fresh = synth.getVoices() || [];
          if (fresh.length) {
            allVoicesRaw = fresh.slice();
            refreshVoices(false);
          }
        }
        const voice = getActiveVoice();
        const prosody = getVoiceProsody(voice, false);
        currentPriority = priority;

        const utter = new SpeechSynthesisUtterance(spoken);
        // If user explicitly picked a voice, honor it unconditionally!
        const s = getSettings();
        if (voice && (s.voiceName || (voice.lang && voice.lang.toLowerCase().startsWith(targetMeta.code)))) {
          utter.voice = voice;
          utter.lang = voice.lang || targetMeta.voiceLang;
        } else {
          utter.lang = targetMeta.voiceLang;
        }
        utter.rate = prosody.rate;
        utter.pitch = prosody.pitch;
        utter.volume = 1.0;

        utter.onstart = () => {
          if (mySession !== speakSessionId) return;
          notifySpeaking(true);
        };
        utter.onend = () => {
          if (mySession !== speakSessionId) return;
          notifySpeaking(false);
          currentPriority = 'low';
        };
        utter.onerror = () => {
          if (mySession !== speakSessionId) return;
          notifySpeaking(false);
          currentPriority = 'low';
        };

        try {
          if (synth.paused) synth.resume();
          synth.speak(utter);
        } catch (e) {
          notifySpeaking(false);
        }
      };

      // Chrome/Edge silently drop utterances when speak() runs on the exact same tick as cancel()!
      // Fire synchronously when idle (instant level start!), wait only 45ms if cancelling active speech.
      if (wasActive) {
        speakTimeout = setTimeout(() => {
          speakTimeout = null;
          doSpeak();
        }, 45);
      } else {
        doSpeak();
      }
    } catch (e) {
      notifySpeaking(false);
    }
  }

  // Instant item callout on tap/grab: fires synchronously inside pointerdown with zero artificial delay!
  function speakItemName(itemName) {
    if (!itemName || !isVoiceOn()) return;
    const targetMeta = getActiveLangMeta();
    const slug = String(itemName).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    if (slug && hasLocalClip('item_' + slug, targetMeta.code)) {
      if (playRealClip('item_' + slug, targetMeta.code)) return;
    }
    if (!('speechSynthesis' in window)) return;
    const now = Date.now();
    if (now - lastItemSpokenAt < 160) return;
    lastItemSpokenAt = now;
    try {
      const synth = window.speechSynthesis;
      speakSessionId++;
      const mySession = speakSessionId;
      if (speakTimeout) {
        clearTimeout(speakTimeout);
        speakTimeout = null;
      }
      if (synth.speaking || synth.pending) synth.cancel();

      const voice = getActiveVoice();
      const prosody = getVoiceProsody(voice, true);
      const utter = new SpeechSynthesisUtterance(String(itemName).trim());
      if (voice && voice.lang && voice.lang.toLowerCase().startsWith(targetMeta.code)) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = targetMeta.voiceLang;
      }
      utter.rate = prosody.rate;
      utter.pitch = prosody.pitch;
      utter.volume = 1.0;
      currentPriority = 'normal';
      utter.onstart = () => { if (mySession === speakSessionId) notifySpeaking(true); };
      utter.onend = () => { if (mySession === speakSessionId) { notifySpeaking(false); currentPriority = 'low'; } };
      utter.onerror = () => { if (mySession === speakSessionId) { notifySpeaking(false); currentPriority = 'low'; } };
      if (synth.paused) synth.resume();
      synth.speak(utter);
    } catch (e) {}
  }

  function previewVoice(voiceName) {
    if (GG.Progress && voiceName !== undefined) {
      GG.Progress.updateSettings({ voiceName: voiceName || '' });
    }
    const msg = GG.I18n ? GG.I18n.t('voicePreview') : "Hey there I'm your Intellia 360 buddy ready to sort the garden with you!";
    speak(msg, { force: true, priority: 'high', saveAsLast: false });
  }

  function repeatLastSpeech() {
    if (lastSpokenText) speak(lastSpokenText, { force: true, priority: 'high', saveAsLast: false });
  }

  // Optional local real human / neural MP3 clip cache (audio/<lang>/<key>.mp3)
  const audioClipCache = {};
  let activeClipEl = null;

  function playRealClip(clipKey, langCode, onDone) {
    if (!clipKey || !isVoiceOn()) return false;
    const key = `${langCode || 'en'}/${clipKey}`;
    if (audioClipCache[key] === 'missing') return false;

    const src = `audio/${key}.mp3`;
    try {
      if (activeClipEl) {
        activeClipEl.pause();
        activeClipEl.currentTime = 0;
        activeClipEl = null;
      }
      const el = (audioClipCache[key] instanceof Audio) ? audioClipCache[key] : new Audio(src);
      el.volume = 1.0;
      el.onended = () => {
        if (activeClipEl === el) activeClipEl = null;
        notifySpeaking(false);
        if (onDone) onDone();
      };
      el.onerror = () => {
        audioClipCache[key] = 'missing';
        if (activeClipEl === el) activeClipEl = null;
      };
      audioClipCache[key] = el;
      activeClipEl = el;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => notifySpeaking(true)).catch(() => {
          audioClipCache[key] = 'missing';
          if (activeClipEl === el) activeClipEl = null;
        });
      }
      return true;
    } catch (e) {
      audioClipCache[key] = 'missing';
      return false;
    }
  }

  function isHumanNeuralVoice(v) {
    if (!v || !v.name) return false;
    return /natural|neural|wavenet|multilingual|enhanced|premium|siri/i.test(v.name);
  }

  function getVoiceQualityHint() {
    const v = getActiveVoice();
    if (!v) return 'No voice found in this browser. Open in Microsoft Edge for free ★ Natural human voices.';
    if (isHumanNeuralVoice(v)) return `★ Realistic neural voice active: ${getVoiceLabel(v)}`;
    if (/google/i.test(v.name)) return `Using Google voice (${getVoiceLabel(v)}). For the most human voice, open in Microsoft Edge and pick Ana ★ Natural.`;
    return `Basic robotic OS voice (${getVoiceLabel(v)}). Open in Microsoft Edge to unlock free ★ Natural human voices like Ana, Aria, Jenny & Swara!`;
  }

  function stopSpeech() {
    speakSessionId++;
    if (speakTimeout) {
      clearTimeout(speakTimeout);
      speakTimeout = null;
    }
    if (activeClipEl) {
      try { activeClipEl.pause(); activeClipEl.currentTime = 0; } catch (e) {}
      activeClipEl = null;
    }
    stopKeepAlive();
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) {}
    notifySpeaking(false);
    currentPriority = 'low';
  }

  function syncMute() {
    if (!isVoiceOn()) stopSpeech();
    if (isMusicOn() && unlocked) startMusicLoop();
  }

  initVoices();
  tryAutoStart();

  GG.Audio = {
    unlock,
    tryAutoStart,
    startMusicLoop,
    stopMusicLoop,
    sfxClick,
    sfxPickup,
    sfxCorrect,
    sfxWrong,
    sfxHint,
    sfxLevelComplete,
    sfxStarPop,
    sfxGrandFanfare,
    speak,
    speakItemName,
    previewVoice,
    repeatLastSpeech,
    stopSpeech,
    syncMute,
    getVoices: () => availableVoices,
    refreshVoices,
    getActiveVoice,
    getVoiceLabel,
    getVoiceQualityHint,
    isHumanNeuralVoice,
    playRealClip,
    onVoicesReady,
    onSpeakingChange,
    isSupported: () => ('speechSynthesis' in window)
  };
})(window.GardenGame = window.GardenGame || {});
