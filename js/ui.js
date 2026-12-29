/* Magic Sorting Garden - Menus, HUD, Rewards & Modals Controller */
(function (GG) {
  function $(id) { return document.getElementById(id); }

  function initUI(engine) {
    const els = {
      loading: $('loading-screen'),
      loadingBar: $('loading-bar-fill'),
      loadingStatus: $('loading-status'),
      curtain: $('transition-curtain'),
      curtainIcon: $('transition-icon'),
      curtainLabel: $('transition-label'),
      fxLayer: $('fx-layer'),

      mainMenu: $('main-menu'),
      menuTotalStars: $('menu-total-stars'),
      btnMenuLang: $('btn-menu-lang'),
      menuLangCode: $('menu-lang-code'),
      btnMenuSound: $('btn-menu-sound'),
      btnMenuSettings: $('btn-menu-settings'),
      btnPlay: $('btn-play'),
      btnPlayLabel: $('btn-play-label'),
      btnLevels: $('btn-levels'),
      btnRewards: $('btn-rewards'),
      menuGardenIcon: $('menu-garden-icon'),
      menuGardenName: $('menu-garden-name'),

      hud: $('hud'),
      btnHudHome: $('btn-hud-home'),
      btnHudLevels: $('btn-hud-levels'),
      btnHudHint: $('btn-hud-hint'),
      btnHudSound: $('btn-hud-sound'),
      btnHudRestart: $('btn-hud-restart'),
      hudLevelBadge: $('hud-level-badge'),
      hudLevelTitle: $('hud-level-title'),
      hudProgressFill: $('hud-progress-fill'),
      hudProgressText: $('hud-progress-text'),
      hudTotalStars: $('hud-total-stars'),
      bunnyBubble: $('bunny-bubble'),
      bunnyText: $('bunny-text'),
      btnBunnySpeak: $('btn-bunny-speak'),
      objectTag: $('object-tag'),
      objectTagEmoji: $('object-tag-emoji'),
      objectTagLabel: $('object-tag-label'),

      levelsScreen: $('levels-screen'),
      levelsGrid: $('levels-grid'),
      levelsTotalStars: $('levels-total-stars'),
      btnLevelsBack: $('btn-levels-back'),

      rewardsScreen: $('rewards-screen'),
      rewardsTotalStars: $('rewards-total-stars'),
      btnRewardsBack: $('btn-rewards-back'),
      statStars: $('stat-stars'),
      statLevels: $('stat-levels'),
      statBadges: $('stat-badges'),
      statCollectibles: $('stat-collectibles'),
      gardenGrowthBar: $('garden-growth-bar'),
      badgesGrid: $('badges-grid'),
      collectiblesGrid: $('collectibles-grid'),

      completeModal: $('complete-modal'),
      completeRibbon: $('complete-ribbon'),
      completeTitle: $('complete-title'),
      completeStars: $('complete-stars'),
      completeMsg: $('complete-msg'),
      completeRewardEmoji: $('complete-reward-emoji'),
      completeRewardName: $('complete-reward-name'),
      completeBadgeToast: $('complete-badge-toast'),
      completeGardenToast: $('complete-garden-toast'),
      btnCompleteReplay: $('btn-complete-replay'),
      btnCompleteNext: $('btn-complete-next'),
      btnCompleteLevels: $('btn-complete-levels'),

      grandModal: $('grand-modal'),
      grandStars: $('grand-stars'),
      grandBadges: $('grand-badges'),
      grandTreasures: $('grand-treasures'),
      btnGrandRewards: $('btn-grand-rewards'),
      btnGrandHome: $('btn-grand-home'),

      settingsModal: $('settings-modal'),
      btnSettingsClose: $('btn-settings-close'),
      btnSettingsDone: $('btn-settings-done'),
      btnResetProgress: $('btn-reset-progress'),
      optLanguage: $('opt-language'),
      optMusic: $('opt-music'),
      optSfx: $('opt-sfx'),
      optVoice: $('opt-voice'),
      optVoiceSelect: $('opt-voice-select'),
      btnTestVoice: $('btn-test-voice'),
      optLabels: $('opt-labels'),
      optShadows: $('opt-shadows'),

      confirmResetModal: $('confirm-reset-modal'),
      btnCancelReset: $('btn-cancel-reset'),
      btnConfirmReset: $('btn-confirm-reset')
    };

    let activeLevelId = 1;
    let bubbleTimer = null;

    function clickFx() {
      GG.Audio.unlock();
      GG.Audio.sfxClick();
    }

    function hideAllScreens() {
      els.mainMenu.classList.add('hidden');
      els.hud.classList.add('hidden');
      els.levelsScreen.classList.add('hidden');
      els.rewardsScreen.classList.add('hidden');
      els.completeModal.classList.add('hidden');
      els.grandModal.classList.add('hidden');
    }

    function refreshStarCounters() {
      const total = GG.Progress.getTotalStars();
      els.menuTotalStars.textContent = total;
      els.hudTotalStars.textContent = total;
      els.levelsTotalStars.textContent = total;
      els.rewardsTotalStars.textContent = total;

      const stage = GG.Progress.getGardenStage(total);
      els.menuGardenIcon.textContent = stage.icon;
      els.menuGardenName.textContent = stage.name;

      els.btnPlayLabel.textContent = GG.I18n ? GG.I18n.t('play') : 'PLAY';
    }

    function applyLanguage(speakGreeting) {
      if (!GG.I18n) return;
      const meta = GG.I18n.getLangMeta();
      document.documentElement.lang = meta.code;
      if (els.menuLangCode) els.menuLangCode.textContent = meta.short;
      if (els.optLanguage) els.optLanguage.value = meta.code;

      const subEl = document.querySelector('.menu-subtitle');
      if (subEl) subEl.textContent = GG.I18n.t('subtitle');
      const lvSpan = els.btnLevels.querySelector('span:last-child');
      if (lvSpan) lvSpan.textContent = GG.I18n.t('levels');
      const rwSpan = els.btnRewards.querySelector('span:last-child');
      if (rwSpan) rwSpan.textContent = GG.I18n.t('rewards');
      const tipEl = $('hud-tip');
      if (tipEl) tipEl.textContent = GG.I18n.t('hudTip');
      const lvTitle = els.levelsScreen.querySelector('.panel-title');
      if (lvTitle) lvTitle.textContent = GG.I18n.t('chooseLevel');
      const rwTitle = els.rewardsScreen.querySelector('.panel-title');
      if (rwTitle) rwTitle.textContent = GG.I18n.t('progressRewards');
      const stTitle = els.settingsModal.querySelector('.modal-title');
      if (stTitle) stTitle.textContent = `⚙️ ${GG.I18n.t('settings')}`;
      const lblLang = $('lbl-lang'); if (lblLang) lblLang.textContent = `🌐 ${GG.I18n.t('language')}`;
      const subLang = $('sub-lang'); if (subLang) subLang.textContent = GG.I18n.t('languageSub');
      const lblMusic = $('lbl-music'); if (lblMusic) lblMusic.textContent = `🎵 ${GG.I18n.t('music')}`;
      const subMusic = $('sub-music'); if (subMusic) subMusic.textContent = GG.I18n.t('musicSub');
      if (els.btnResetProgress) els.btnResetProgress.textContent = `🗑️ ${GG.I18n.t('resetProgress')}`;
      const btnDone = $('btn-settings-done'); if (btnDone) btnDone.textContent = GG.I18n.t('done');
      if (els.btnTestVoice) els.btnTestVoice.textContent = `▶ ${GG.I18n.t('hear')}`;
      if (els.btnCompleteReplay) els.btnCompleteReplay.textContent = `🔄 ${GG.I18n.t('replay')}`;
      if (els.btnCompleteLevels) els.btnCompleteLevels.textContent = `🗺️ ${GG.I18n.t('levels')}`;

      if (GG.Audio.refreshVoices) {
        GG.Audio.refreshVoices();
      } else {
        populateVoiceSelect();
      }
      refreshStarCounters();
      if (speakGreeting) {
        GG.Audio.unlock();
        GG.Audio.previewVoice('');
      }
    }

    function syncSoundButtons() {
      const muted = !!GG.Progress.getSettings().soundMuted;
      [els.btnMenuSound, els.btnHudSound].forEach((btn) => {
        btn.textContent = muted ? '🔇' : '🔊';
        btn.classList.toggle('muted', muted);
      });
    }

    function showBunnyMessage(text, modeClass, speakOpts, autoHideMs) {
      els.bunnyText.textContent = text;
      els.bunnyBubble.classList.remove('hidden', 'hint-mode', 'cheer-mode');
      if (modeClass) els.bunnyBubble.classList.add(modeClass);
      if (speakOpts) GG.Audio.speak(text, speakOpts);
      if (bubbleTimer) clearTimeout(bubbleTimer);
      if (autoHideMs) {
        bubbleTimer = setTimeout(() => {
          els.bunnyBubble.classList.add('hidden');
        }, autoHideMs);
      }
    }

    if (GG.Audio.onSpeakingChange) {
      GG.Audio.onSpeakingChange((speaking) => {
        els.bunnyBubble.classList.toggle('is-speaking', speaking);
        if (els.btnBunnySpeak) els.btnBunnySpeak.classList.toggle('speaking', speaking);
      });
    }

    function spawnFlyingStar(fromX, fromY) {
      const star = document.createElement('div');
      star.className = 'flying-star';
      star.textContent = '⭐';
      star.style.left = `${fromX}px`;
      star.style.top = `${fromY}px`;
      els.fxLayer.appendChild(star);

      const starRect = els.hudTotalStars.getBoundingClientRect();
      const targetRect = (starRect.width > 0 ? starRect : els.hudLevelBadge.getBoundingClientRect());
      requestAnimationFrame(() => {
        star.style.left = `${targetRect.left + targetRect.width / 2}px`;
        star.style.top = `${targetRect.top + targetRect.height / 2}px`;
        star.style.transform = 'translate(-50%, -50%) scale(0.55) rotate(180deg)';
        star.style.opacity = '0.2';
      });
      setTimeout(() => star.remove(), 780);
    }

    function spawnConfetti(count) {
      const colors = ['#ff5ca8', '#ffd426', '#45c96c', '#46b5ff', '#9b6dff', '#ff9a3c'];
      const n = count || 42;
      for (let i = 0; i < n; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.background = colors[i % colors.length];
        piece.style.left = `${10 + Math.random() * 80}vw`;
        piece.style.top = `${-10 + Math.random() * 20}vh`;
        piece.style.setProperty('--dx', `${(Math.random() - 0.5) * 260}px`);
        piece.style.setProperty('--dy', `${360 + Math.random() * 440}px`);
        piece.style.setProperty('--rot', `${360 + Math.random() * 540}deg`);
        piece.style.setProperty('--dur', `${1.6 + Math.random() * 1.4}s`);
        els.fxLayer.appendChild(piece);
        setTimeout(() => piece.remove(), 3100);
      }
    }

    function runTransition(icon, label, callback) {
      els.curtainIcon.textContent = icon;
      els.curtainLabel.textContent = label;
      els.curtain.classList.remove('hidden');
      requestAnimationFrame(() => els.curtain.classList.add('active'));
      setTimeout(() => {
        if (callback) callback();
        setTimeout(() => {
          els.curtain.classList.remove('active');
          setTimeout(() => els.curtain.classList.add('hidden'), 300);
        }, 280);
      }, 300);
    }

    function showMainMenu() {
      GG.Audio.stopSpeech();
      hideAllScreens();
      refreshStarCounters();
      syncSoundButtons();
      engine.enterMenu();
      els.mainMenu.classList.remove('hidden');
    }

    function startLevel(levelId) {
      const def = GG.getLevel(levelId);
      activeLevelId = def.id;
      const lvTitle = GG.I18n ? GG.I18n.levelTitle(def) : def.title;
      const lvWord = GG.I18n ? GG.I18n.t('level') : 'Level';
      const lvInst = GG.I18n ? GG.I18n.levelInstruction(def) : def.instruction;
      // Fire level instruction voice IMMEDIATELY on user click (zero 300ms transition delay!)
      GG.Audio.unlock();
      GG.Audio.speak(lvInst, { priority: 'high' });
      runTransition(def.icon, `${lvWord} ${def.id}: ${lvTitle}`, () => {
        hideAllScreens();
        refreshStarCounters();
        syncSoundButtons();
        els.hud.classList.remove('hidden');
        els.objectTag.classList.add('hidden');
        els.hudLevelBadge.textContent = `${lvWord} ${def.id}`;
        els.hudLevelTitle.textContent = lvTitle;
        els.hudProgressFill.style.width = '0%';
        els.hudProgressText.textContent = `0 / ${def.items.length}`;
        engine.loadLevel(def);
      });
    }

    function renderLevelsScreen() {
      hideAllScreens();
      refreshStarCounters();
      els.levelsGrid.innerHTML = '';
      els.levelsGrid.className = 'levels-map-wrap';

      // Ensure a single FIXED stationary illustrated rainbow garden background inside #levels-screen
      let bgLayer = $('map-fixed-bg');
      if (!bgLayer) {
        bgLayer = document.createElement('div');
        bgLayer.id = 'map-fixed-bg';
        bgLayer.className = 'map-fullbleed-bg';
        bgLayer.innerHTML = `
          <svg class="map-scenery-svg" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="gmSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1473e6"/>
                <stop offset="50%" stop-color="#2ca0f5"/>
                <stop offset="100%" stop-color="#6cc4ff"/>
              </linearGradient>
              <linearGradient id="gmRiver" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#0d7bd6"/>
                <stop offset="50%" stop-color="#22b2f5"/>
                <stop offset="100%" stop-color="#0e74c4"/>
              </linearGradient>
              <radialGradient id="gmSun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#ffe047" stop-opacity="0.95"/>
                <stop offset="48%" stop-color="#ffaa1a" stop-opacity="0.48"/>
                <stop offset="100%" stop-color="#ffaa1a" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="gmMeadow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#3bc44c"/>
                <stop offset="48%" stop-color="#25a33e"/>
                <stop offset="100%" stop-color="#17782e"/>
              </linearGradient>
            </defs>

            <!-- Fixed vibrant crystal-clear sky & golden sun -->
            <rect x="0" y="0" width="1000" height="520" fill="url(#gmSky)"/>
            <circle cx="500" cy="215" r="265" fill="url(#gmSun)"/>
            <g opacity="0.22" fill="#ffd94a">
              <polygon points="500,215 300,0 410,0"/>
              <polygon points="500,215 510,0 615,0"/>
              <polygon points="500,215 730,0 850,0"/>
              <polygon points="500,215 950,60 1000,190"/>
              <polygon points="500,215 70,0 190,0"/>
              <polygon points="500,215 0,90 0,235"/>
            </g>

            <!-- Rich painted alpine peaks -->
            <path d="M -20 490 Q 125 220 265 360 Q 360 455 435 490 Z" fill="#355e8a"/>
            <path d="M 106 294 Q 145 232 184 298 Q 160 318 143 302 Q 126 318 106 294 Z" fill="#c7e2ff"/>
            <path d="M 555 490 Q 730 195 875 340 Q 955 425 1020 490 Z" fill="#2c5178"/>
            <path d="M 692 276 Q 732 214 772 282 Q 748 302 730 288 Q 710 302 692 276 Z" fill="#c7e2ff"/>

            <!-- Electric-vivid jewel-toned rainbow arch -->
            <g fill="none" stroke-linecap="round" opacity="0.95">
              <path d="M 120 465 A 380 305 0 0 1 880 465" stroke="#ff2652" stroke-width="24"/>
              <path d="M 142 465 A 358 283 0 0 1 858 465" stroke="#ff7a00" stroke-width="22"/>
              <path d="M 164 465 A 336 261 0 0 1 836 465" stroke="#ffd400" stroke-width="22"/>
              <path d="M 186 465 A 314 239 0 0 1 814 465" stroke="#18d948" stroke-width="22"/>
              <path d="M 208 465 A 292 217 0 0 1 792 465" stroke="#0095ff" stroke-width="22"/>
              <path d="M 230 465 A 270 195 0 0 1 770 465" stroke="#8e3dff" stroke-width="22"/>
            </g>

            <!-- Layered vibrant emerald meadow hills -->
            <path d="M 0 465 Q 240 400 500 455 T 1000 435 L 1000 810 L 0 810 Z" fill="url(#gmMeadow)"/>
            <path d="M -20 555 Q 210 490 480 548 T 1020 520 L 1020 810 L -20 810 Z" fill="#52cc4a" opacity="0.34"/>
            <path d="M -20 655 Q 280 595 560 660 T 1020 625 L 1020 810 L -20 810 Z" fill="#14692b" opacity="0.34"/>

            <!-- Sparkling sapphire garden river -->
            <path d="M -40 695 C 260 640, 340 745, 620 715 S 880 765, 1040 735" fill="none" stroke="#87d8ff" stroke-width="64" stroke-linecap="round" opacity="0.48"/>
            <path d="M -40 695 C 260 640, 340 745, 620 715 S 880 765, 1040 735" fill="none" stroke="url(#gmRiver)" stroke-width="48" stroke-linecap="round"/>
            <path d="M 100 690 C 210 695, 310 725, 420 725 M 660 720 C 760 725, 860 745, 950 745" fill="none" stroke="#b8e8ff" stroke-width="5" stroke-linecap="round" opacity="0.7" stroke-dasharray="22 28"/>

            <!-- Lily pads peeking in the lower meadow corners -->
            <ellipse cx="115" cy="705" rx="22" ry="11" fill="#1d8f3b"/>
            <circle cx="115" cy="702" r="7" fill="#f2497e"/>
            <ellipse cx="890" cy="735" rx="24" ry="12" fill="#1d8f3b"/>
          </svg>
          <div class="map-cloud cloud-a">☁️</div>
          <div class="map-cloud cloud-b">☁️</div>
          <div class="map-sparkle sp-1">✨</div>
          <div class="map-sparkle sp-2">✨</div>
          <div class="map-sparkle sp-3">✨</div>
          <div class="map-sparkle sp-4">✨</div>
        `;
        els.levelsScreen.insertBefore(bgLayer, els.levelsGrid);
      }

      const mapInner = document.createElement('div');
      mapInner.className = 'garden-map';

      const nodeThemes = [
        'theme-coral', 'theme-sky', 'theme-mint', 'theme-gold', 'theme-violet',
        'theme-peach', 'theme-rose', 'theme-aqua'
      ];

      // Generously stretched bottom-to-top trail so every level disk has crisp open breathing room!
      const count = GG.LEVELS.length;
      const stepY = 228;
      const topPad = 210;
      const bottomPad = 160;
      const mapHeight = topPad + (count - 1) * stepY + bottomPad;
      mapInner.style.height = `${mapHeight}px`;

      const coords = GG.LEVELS.map((_, i) => {
        const wave = Math.sin((i / 2.15) * Math.PI * 1.1);
        const xPct = i === count - 1 ? 50 : (50 + wave * 32);
        const yPx = mapHeight - bottomPad - i * stepY;
        return { xPct, yPx };
      });

      // Decorative storybook accents stretched nicely along the full climbing trail
      const decoProps = [
        ['🏰', 22, 160, 56], ['🌈', 78, 175, 50], ['✨', 84, 385, 34],
        ['🌳', 10, 565, 48], ['🌸', 88, 765, 38], ['🦋', 16, 985, 32],
        ['🌻', 86, 1185, 40], ['🌳', 89, 1415, 50], ['🍄', 12, 1645, 34],
        ['🌷', 86, 1875, 38], ['🦋', 14, 2115, 32], ['🌼', 88, 2345, 36],
        ['🌳', 11, 2585, 48], ['🌷', 86, 2815, 38], ['🌻', 15, 3045, 40],
        ['🌳', 12, mapHeight - 150, 50], ['🌷', 88, mapHeight - 130, 38]
      ];
      decoProps.forEach(([icon, xPct, yPx, size]) => {
        if (yPx < 60 || yPx > mapHeight - 30) return;
        const d = document.createElement('div');
        d.className = 'map-deco';
        d.textContent = icon;
        d.style.left = `${xPct}%`;
        d.style.top = `${yPx}px`;
        d.style.fontSize = `${size}px`;
        mapInner.appendChild(d);
      });

      // Smooth SVG winding stepping-stone trail connecting all 15 islands
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'map-path-svg');
      svg.setAttribute('viewBox', `0 0 100 ${mapHeight}`);
      svg.setAttribute('preserveAspectRatio', 'none');

      const unlockedLv = GG.Progress.getData().unlockedLevel || 1;
      for (let i = 0; i < coords.length - 1; i++) {
        const a = coords[i];
        const b = coords[i + 1];
        const midY = (a.yPx + b.yPx) / 2;
        const dStr = `M ${a.xPct} ${a.yPx} C ${a.xPct} ${midY}, ${b.xPct} ${midY}, ${b.xPct} ${b.yPx}`;

        const pathBg = document.createElementNS(svgNS, 'path');
        pathBg.setAttribute('d', dStr);
        pathBg.setAttribute('class', 'map-trail-base');
        svg.appendChild(pathBg);

        if (i + 1 < unlockedLv) {
          const pathGold = document.createElementNS(svgNS, 'path');
          pathGold.setAttribute('d', dStr);
          pathGold.setAttribute('class', 'map-trail-lit');
          svg.appendChild(pathGold);
        }
      }
      mapInner.appendChild(svg);

      // Build round 3D floating island nodes along the winding trail!
      let currentNodeEl = null;
      const nextLv = GG.Progress.getNextPlayableLevel();

      GG.LEVELS.forEach((lv, idx) => {
        const unlocked = GG.Progress.isLevelUnlocked(lv.id);
        const rec = GG.Progress.getLevelRecord(lv.id);
        const isCurrent = unlocked && lv.id === nextLv && !rec.completed;
        const isFinal = lv.id === GG.LEVELS.length;
        const pos = coords[idx];

        const wrap = document.createElement('div');
        wrap.className = 'map-node-wrap' + (isFinal ? ' is-final' : '');
        wrap.style.left = `${pos.xPct}%`;
        wrap.style.top = `${pos.yPx}px`;

        let starsHtml = '';
        for (let s = 1; s <= 3; s++) {
          starsHtml += `<span class="node-star ${s <= rec.stars ? 'lit' : 'dim'}">⭐</span>`;
        }

        const lvTitle = GG.I18n ? GG.I18n.levelTitle(lv) : lv.title;
        const nodeBtn = document.createElement('button');
        nodeBtn.type = 'button';
        nodeBtn.className = 'map-island ' + nodeThemes[idx % nodeThemes.length] +
          (unlocked ? '' : ' locked') +
          (rec.completed ? ' completed' : '') +
          (isCurrent ? ' current' : '') +
          (isFinal ? ' finale-island' : '');

        nodeBtn.innerHTML = `
          <span class="island-num">${isFinal ? '👑' : lv.id}</span>
          <span class="island-icon">${unlocked ? lv.icon : '🔒'}</span>
        `;

        if (unlocked) {
          nodeBtn.addEventListener('click', () => {
            clickFx();
            startLevel(lv.id);
          });
        } else {
          nodeBtn.addEventListener('click', () => {
            clickFx();
            GG.Audio.sfxWrong();
          });
        }

        // Curved star arc above unlocked nodes
        if (unlocked) {
          const starArc = document.createElement('div');
          starArc.className = 'node-star-arc';
          starArc.innerHTML = starsHtml;
          wrap.appendChild(starArc);
        }

        // Floating mini Intellia 360 pin waving right beside the active level!
        if (isCurrent) {
          const pin = document.createElement('div');
          pin.className = 'mascot-map-pin';
          pin.setAttribute('aria-hidden', 'true');
          pin.innerHTML = `
            <svg viewBox="0 0 120 120" width="46" height="46">
              <circle cx="24" cy="30" r="20" fill="#0b234a" stroke="#ffc024" stroke-width="6"/>
              <circle cx="96" cy="30" r="20" fill="#0b234a" stroke="#ffc024" stroke-width="6"/>
              <circle cx="60" cy="64" r="44" fill="#0b234a"/>
              <path d="M24 54 Q60 12 96 54 Z" fill="#f8fafc"/>
              <ellipse cx="60" cy="68" rx="34" ry="30" fill="#f8fafc"/>
              <ellipse cx="46" cy="66" rx="8" ry="10" fill="#0b234a"/>
              <ellipse cx="74" cy="66" rx="8" ry="10" fill="#0b234a"/>
              <circle cx="48" cy="62" r="3" fill="#fff"/>
              <circle cx="76" cy="62" r="3" fill="#fff"/>
              <ellipse cx="60" cy="76" rx="5.5" ry="4" fill="#0b234a"/>
              <path d="M51 84 Q60 93 69 84" stroke="#5c1a24" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            </svg>
          `;
          wrap.appendChild(pin);
          currentNodeEl = wrap;
        }

        wrap.appendChild(nodeBtn);

        const labelRibbon = document.createElement('div');
        labelRibbon.className = 'island-ribbon' + (unlocked ? '' : ' locked');
        labelRibbon.textContent = lvTitle;
        wrap.appendChild(labelRibbon);

        mapInner.appendChild(wrap);
      });

      els.levelsGrid.appendChild(mapInner);
      els.levelsScreen.classList.remove('hidden');

      // Open directly at the player's current unlocked island (starting at the bottom for Level 1!)
      requestAnimationFrame(() => {
        try {
          if (currentNodeEl) {
            currentNodeEl.scrollIntoView({ behavior: 'auto', block: 'center' });
          } else {
            els.levelsGrid.scrollTop = els.levelsGrid.scrollHeight;
          }
        } catch (e) {}
      });
    }

    function renderRewardsScreen() {
      hideAllScreens();
      refreshStarCounters();
      const data = GG.Progress.getData();
      const totalStars = GG.Progress.getTotalStars();
      const completed = GG.Progress.getCompletedCount();
      const stage = GG.Progress.getGardenStage(totalStars);
      const pct = Math.round((totalStars / 45) * 100);

      els.statStars.textContent = `${totalStars} / 45`;
      els.statLevels.textContent = `${completed} / 15`;
      els.statBadges.textContent = `${data.badges.length} / ${GG.BADGES.length}`;
      els.statCollectibles.textContent = `${data.collectibles.length} / ${GG.LEVELS.length}`;

      // Circular SVG Progress Ring + Trophy Stage Hero
      const ringEl = $('trophy-ring-fill');
      const circumference = 2 * Math.PI * 50;
      if (ringEl) {
        ringEl.style.strokeDasharray = `${circumference}`;
        ringEl.style.strokeDashoffset = `${circumference * (1 - pct / 100)}`;
      }
      const stIcon = $('trophy-stage-icon');
      const stName = $('trophy-stage-name');
      const stPct = $('trophy-pct');
      if (stIcon) stIcon.textContent = stage.icon;
      if (stName) stName.textContent = stage.name;
      if (stPct) stPct.textContent = `${pct}%`;

      const spot = $('trophy-spotlight');
      const spotIcon = $('spotlight-icon');
      const spotText = $('spotlight-text');
      const showSpotlight = (icon, msg, earned) => {
        if (!spot || !spotIcon || !spotText) return;
        spotIcon.textContent = icon;
        spotText.textContent = msg;
        spot.classList.remove('hidden', 'earned', 'locked');
        spot.classList.add(earned ? 'earned' : 'locked');
        GG.Audio.unlock();
        if (earned) {
          GG.Audio.sfxStarPop(1);
          GG.Audio.speak(msg, { priority: 'normal', saveAsLast: false });
        } else {
          GG.Audio.sfxClick();
        }
      };

      // Glossy 3D Circular Coin Medallions!
      els.badgesGrid.innerHTML = '';
      GG.BADGES.forEach((b) => {
        const earned = GG.Progress.hasBadge(b.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `medal-coin ${earned ? 'earned' : 'locked'}`;
        btn.innerHTML = `
          <div class="medal-face">
            <span class="medal-emoji">${earned ? b.icon : '🔒'}</span>
          </div>
          <span class="medal-ribbon">${b.title}</span>
        `;
        btn.onclick = () => showSpotlight(earned ? b.icon : '🔒', earned ? `${b.title}! Earned!` : `${b.title}: ${b.desc}`, earned);
        els.badgesGrid.appendChild(btn);
      });

      // Glowing Glass Dome Treasure Shelf!
      els.collectiblesGrid.innerHTML = '';
      GG.LEVELS.forEach((lv) => {
        const col = lv.collectible;
        const earned = GG.Progress.hasCollectible(col.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `treasure-dome ${earned ? 'earned' : 'locked'}`;
        btn.innerHTML = `
          <div class="dome-glass">
            <span class="dome-emoji">${earned ? col.icon : '❓'}</span>
          </div>
          <div class="dome-plinth">${earned ? col.name : `Lv ${lv.id}`}</div>
        `;
        btn.onclick = () => showSpotlight(earned ? col.icon : '❓', earned ? `${col.name} from Level ${lv.id}!` : `Finish Level ${lv.id} to unlock!`, earned);
        els.collectiblesGrid.appendChild(btn);
      });

      // Bind simple tab switcher cleanly
      const tabBadges = $('tab-badges');
      const tabTreasures = $('tab-treasures');
      const panelBadges = $('panel-badges');
      const panelTreasures = $('panel-treasures');
      if (tabBadges && tabTreasures && panelBadges && panelTreasures) {
        const setTab = (showBadges) => {
          tabBadges.classList.toggle('active', showBadges);
          tabBadges.setAttribute('aria-selected', showBadges ? 'true' : 'false');
          tabTreasures.classList.toggle('active', !showBadges);
          tabTreasures.setAttribute('aria-selected', !showBadges ? 'true' : 'false');
          panelBadges.classList.toggle('hidden', !showBadges);
          panelTreasures.classList.toggle('hidden', showBadges);
          if (spot) spot.classList.add('hidden');
        };
        tabBadges.onclick = () => { clickFx(); setTab(true); };
        tabTreasures.onclick = () => { clickFx(); setTab(false); };
        setTab(true);
      }

      els.rewardsScreen.classList.remove('hidden');
    }

    function populateVoiceSelect() {
      if (!els.optVoiceSelect || !GG.Audio.getVoices) return;
      const voices = GG.Audio.getVoices();
      const s = GG.Progress.getSettings();
      const active = GG.Audio.getActiveVoice ? GG.Audio.getActiveVoice() : null;
      const autoLabel = active
        ? `Auto (${GG.Audio.getVoiceLabel(active)})`
        : 'Auto (Best Natural)';
      const desired = s.voiceName || '';
      els.optVoiceSelect.innerHTML = `<option value="">${autoLabel}</option>`;
      voices.slice(0, 36).forEach((v) => {
        const opt = document.createElement('option');
        opt.value = v.name;
        opt.textContent = GG.Audio.getVoiceLabel(v);
        if (desired === v.name) opt.selected = true;
        els.optVoiceSelect.appendChild(opt);
      });
      els.optVoiceSelect.value = desired;
      const hintEl = $('voice-quality-hint');
      if (hintEl && GG.Audio.getVoiceQualityHint) {
        hintEl.textContent = GG.Audio.getVoiceQualityHint();
      }
    }

    function openSettings() {
      const s = GG.Progress.getSettings();
      els.optMusic.checked = !!s.music;
      els.optSfx.checked = !!s.sfx;
      els.optVoice.checked = !!s.voice;
      els.optLabels.checked = !!s.labels;
      els.optShadows.checked = !!s.shadows;
      populateVoiceSelect();
      els.settingsModal.classList.remove('hidden');
    }

    if (GG.Audio.onVoicesReady) {
      GG.Audio.onVoicesReady(() => populateVoiceSelect());
    }

    function closeSettings() {
      els.settingsModal.classList.add('hidden');
    }

    function showLevelComplete(levelDef, mistakes) {
      const res = GG.Progress.completeLevel(levelDef.id, mistakes, GG.LEVELS.length, levelDef.collectible.id);
      engine.refreshGardenProgress();
      refreshStarCounters();
      GG.Audio.sfxLevelComplete();
      spawnConfetti(56);

      const lvTitle = GG.I18n ? GG.I18n.levelTitle(levelDef) : levelDef.title;
      const doneWord = GG.I18n ? GG.I18n.t('completeRibbon') : 'Complete!';
      els.completeRibbon.textContent = levelDef.id === 15 ? (GG.I18n ? GG.I18n.t('grandFinale') : 'Grand Finale Complete!') : `${GG.I18n ? GG.I18n.t('level') : 'Level'} ${levelDef.id} ${doneWord}`;
      els.completeTitle.textContent = lvTitle;

      const starSpans = els.completeStars.querySelectorAll('.big-star');
      starSpans.forEach((sp, i) => {
        sp.classList.remove('empty', 'pop');
        if (i < res.earnedStars) {
          setTimeout(() => {
            sp.classList.add('pop');
            GG.Audio.sfxStarPop(i);
          }, 180 + i * 240);
        } else {
          sp.classList.add('empty');
        }
      });

      const msgs = GG.I18n ? GG.I18n.t('completeMsgs') : [
        'Good try! Play again for even more stars!',
        'Super job! You sorted every item!',
        'PERFECT! Intellia 360 is doing happy hops!'
      ];
      els.completeMsg.textContent = msgs[res.earnedStars - 1];
      GG.Audio.speak(GG.I18n ? GG.I18n.t('completeSpeak') : `Hooray! Level ${levelDef.id} complete!`);

      els.completeRewardEmoji.textContent = levelDef.collectible.icon;
      els.completeRewardName.textContent = levelDef.collectible.name;

      if (res.newBadges.length > 0) {
        els.completeBadgeToast.classList.remove('hidden');
        els.completeBadgeToast.textContent = `🏅 New Badge: ${res.newBadges.map((b) => `${b.icon} ${b.title}`).join(', ')}`;
      } else {
        els.completeBadgeToast.classList.add('hidden');
      }

      if (res.gardenUpgraded) {
        els.completeGardenToast.classList.remove('hidden');
        els.completeGardenToast.textContent = `🌼 Garden Upgraded: ${res.gardenUpgraded.icon} ${res.gardenUpgraded.name}!`;
      } else {
        els.completeGardenToast.classList.add('hidden');
      }

      if (levelDef.id >= GG.LEVELS.length) {
        els.btnCompleteNext.textContent = '👑 Grand Finale';
      } else {
        els.btnCompleteNext.textContent = '▶ Next Level';
      }

      els.completeModal.classList.remove('hidden');
    }

    function showGrandFinale() {
      const data = GG.Progress.getData();
      els.completeModal.classList.add('hidden');
      els.grandStars.textContent = GG.Progress.getTotalStars();
      els.grandBadges.textContent = data.badges.length;
      els.grandTreasures.textContent = data.collectibles.length;
      els.grandModal.classList.remove('hidden');
      GG.Audio.sfxGrandFanfare();
      engine.celebrateBurst();
      spawnConfetti(90);
      GG.Audio.speak('Congratulations! You are the Grand Master Gardener! Your magical garden looks amazing!');
    }

    // Bind Controls
    els.btnPlay.addEventListener('click', () => {
      clickFx();
      runTransition('🗺️', GG.I18n ? GG.I18n.t('chooseLevel') : 'Choose a Level!', () => {
        renderLevelsScreen();
      });
    });
    els.btnLevels.addEventListener('click', () => { clickFx(); renderLevelsScreen(); });
    els.btnRewards.addEventListener('click', () => { clickFx(); renderRewardsScreen(); });
    els.btnMenuSettings.addEventListener('click', () => { clickFx(); openSettings(); });

    function toggleSound() {
      GG.Audio.unlock();
      const s = GG.Progress.getSettings();
      GG.Progress.updateSettings({ soundMuted: !s.soundMuted });
      GG.Audio.syncMute();
      syncSoundButtons();
      if (s.soundMuted) GG.Audio.sfxClick();
    }
    els.btnMenuSound.addEventListener('click', toggleSound);
    els.btnHudSound.addEventListener('click', toggleSound);

    els.btnHudHome.addEventListener('click', () => { clickFx(); showMainMenu(); });
    els.btnHudLevels.addEventListener('click', () => { clickFx(); renderLevelsScreen(); });
    els.btnHudRestart.addEventListener('click', () => { clickFx(); startLevel(activeLevelId); });
    els.btnHudHint.addEventListener('click', () => {
      clickFx();
      GG.Audio.sfxHint();
      engine.triggerHint();
    });
    els.btnBunnySpeak.addEventListener('click', () => {
      GG.Audio.unlock();
      GG.Audio.repeatLastSpeech();
    });

    els.btnLevelsBack.addEventListener('click', () => { clickFx(); showMainMenu(); });
    els.btnRewardsBack.addEventListener('click', () => { clickFx(); showMainMenu(); });

    els.btnCompleteReplay.addEventListener('click', () => {
      clickFx();
      els.completeModal.classList.add('hidden');
      startLevel(activeLevelId);
    });
    els.btnCompleteLevels.addEventListener('click', () => {
      clickFx();
      els.completeModal.classList.add('hidden');
      renderLevelsScreen();
    });
    els.btnCompleteNext.addEventListener('click', () => {
      clickFx();
      if (activeLevelId >= GG.LEVELS.length) {
        showGrandFinale();
      } else {
        els.completeModal.classList.add('hidden');
        startLevel(activeLevelId + 1);
      }
    });

    els.btnGrandRewards.addEventListener('click', () => {
      clickFx();
      els.grandModal.classList.add('hidden');
      renderRewardsScreen();
    });
    els.btnGrandHome.addEventListener('click', () => {
      clickFx();
      showMainMenu();
    });

    // Settings Toggles
    els.btnSettingsClose.addEventListener('click', () => { clickFx(); closeSettings(); });
    els.btnSettingsDone.addEventListener('click', () => { clickFx(); closeSettings(); });
    [
      [els.optMusic, 'music'],
      [els.optSfx, 'sfx'],
      [els.optVoice, 'voice'],
      [els.optLabels, 'labels'],
      [els.optShadows, 'shadows']
    ].forEach(([checkbox, key]) => {
      checkbox.addEventListener('change', () => {
        const patch = {};
        patch[key] = checkbox.checked;
        GG.Progress.updateSettings(patch);
        GG.Audio.syncMute();
        if (key === 'shadows') engine.applyGraphicsSettings();
        if (key === 'voice' && checkbox.checked) {
          GG.Audio.speak('Voice guide is on!', { force: true, priority: 'high', saveAsLast: false });
        }
        GG.Audio.sfxClick();
      });
    });

    if (els.btnMenuLang) {
      els.btnMenuLang.addEventListener('click', () => {
        clickFx();
        if (!GG.I18n) return;
        const list = GG.I18n.LANGUAGES;
        const idx = list.findIndex((l) => l.code === GG.I18n.getLang());
        const next = list[(idx + 1) % list.length];
        GG.I18n.setLang(next.code);
        GG.Progress.updateSettings({ voiceName: '' });
        applyLanguage(true);
      });
    }
    if (els.optLanguage) {
      els.optLanguage.addEventListener('change', () => {
        if (!GG.I18n) return;
        GG.I18n.setLang(els.optLanguage.value);
        GG.Progress.updateSettings({ voiceName: '' });
        applyLanguage(true);
      });
    }

    if (els.optVoiceSelect) {
      els.optVoiceSelect.addEventListener('change', () => {
        // Read the chosen voice FIRST before unlock()/refreshVoices() can re-render the dropdown!
        const chosen = els.optVoiceSelect.value;
        GG.Progress.updateSettings({ voiceName: chosen || '' });
        GG.Audio.unlock();
        GG.Audio.previewVoice(chosen);
        const hintEl = $('voice-quality-hint');
        if (hintEl && GG.Audio.getVoiceQualityHint) {
          hintEl.textContent = GG.Audio.getVoiceQualityHint();
        }
      });
    }
    if (els.btnTestVoice) {
      els.btnTestVoice.addEventListener('click', () => {
        const chosen = els.optVoiceSelect ? els.optVoiceSelect.value : GG.Progress.getSettings().voiceName;
        GG.Progress.updateSettings({ voiceName: chosen || '' });
        GG.Audio.unlock();
        GG.Audio.previewVoice(chosen);
        const hintEl = $('voice-quality-hint');
        if (hintEl && GG.Audio.getVoiceQualityHint) {
          hintEl.textContent = GG.Audio.getVoiceQualityHint();
        }
      });
    }

    els.btnResetProgress.addEventListener('click', () => {
      clickFx();
      els.confirmResetModal.classList.remove('hidden');
    });
    els.btnCancelReset.addEventListener('click', () => {
      clickFx();
      els.confirmResetModal.classList.add('hidden');
    });
    els.btnConfirmReset.addEventListener('click', () => {
      clickFx();
      GG.Progress.resetAll();
      els.confirmResetModal.classList.add('hidden');
      closeSettings();
      engine.refreshGardenProgress();
      showMainMenu();
    });

    return {
      els,
      showMainMenu,
      showBunnyMessage,
      showLevelComplete,
      spawnFlyingStar,
      setObjectTag(item) {
        if (!item || !GG.Progress.getSettings().labels) {
          els.objectTag.classList.add('hidden');
          return;
        }
        els.objectTagEmoji.textContent = item.emoji || '✨';
        els.objectTagLabel.textContent = GG.I18n ? GG.I18n.itemName(item) : item.name;
        els.objectTag.classList.remove('hidden');
      },
      updateHudProgress(done, total) {
        const pct = total > 0 ? (done / total) * 100 : 0;
        els.hudProgressFill.style.width = `${pct}%`;
        els.hudProgressText.textContent = `${done} / ${total}`;
      },
      finishLoading() {
        els.loadingBar.style.width = '100%';
        els.loadingStatus.textContent = 'Ready to play!';
        applyLanguage(false);
        setTimeout(() => {
          els.loading.classList.add('fade-out');
          setTimeout(() => els.loading.classList.add('hidden'), 460);
          showMainMenu();
        }, 380);
      }
    };
  }

  GG.initUI = initUI;
})(window.GardenGame = window.GardenGame || {});
