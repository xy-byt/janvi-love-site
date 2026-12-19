(() => {
  "use strict";

  const STORAGE_KEY = "janvi_love_site_v1";

  const DEFAULT_CONFIG = {
    recipient: "Janvi",
    sender: "Someone who smiles because of you",
    question: "Janvi, will you go on a cute date with me & let me make you smile?",
    letter:
      "I don't know how you do it, but somehow a normal day feels ten times brighter the moment you show up or send a message. I love the way you laugh, the little details you notice, and how easy it feels just being around you. Even if this website is a little cheesy, every single word is real.",
  };

  const TEASE_LINES = [
    "Nice try, {name} — that button is super shy! 🏃‍♀️",
    "Whoa, missed again! Maybe tap the pink one? 😉",
    "Plot twist: the 'No' button signed a contract to run away 📜",
    "Still chasing it, {name}? That's adorable 🙈",
    "Error 404: 'No' option unavailable for someone this cute ✨",
    "Okay at this point even the pixels are rooting for YES 💖",
  ];

  const SCAN_STAGES = [
    { pct: 24, text: "Measuring smile brightness..." },
    { pct: 58, text: "Counting butterfly moments..." },
    { pct: 86, text: "Checking inside-joke chemistry..." },
    { pct: 99, text: "Hold on... reading is off the charts!" },
  ];

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const elements = {
    recipientNodes: $$("[data-recipient]"),
    heroSender: $("#heroSender"),
    letterSender: $("#letterSender"),
    meterSender: $("#meterSender"),
    confessionQuestion: $("#confessionQuestion"),
    letterBody: $("#letterBody"),
    teaseStatus: $("#teaseStatus"),
    dodgeBadge: $("#dodgeCounterBadge"),
    buttonArena: $("#buttonArena"),
    yesBtn: $("#yesBtn"),
    noBtn: $("#noBtn"),
    confessionBox: $("#confessionBox"),
    celebrationBox: $("#celebrationBox"),
    dateChips: $$(".date-chip"),
    selectedDateLabel: $("#selectedDateLabel"),
    replayConfessionBtn: $("#replayConfessionBtn"),
    envelopeCard: $("#envelopeCard"),
    toggleEnvelopeBtn: $("#toggleEnvelopeBtn"),
    editLetterShortcut: $("#editLetterShortcut"),
    flipCards: $$(".flip-card"),
    flipAllBtn: $("#flipAllBtn"),
    quizItems: $$(".quiz-item"),
    scanLoveBtn: $("#scanLoveBtn"),
    meterPercent: $("#meterPercent"),
    meterFill: $("#meterFill"),
    meterTrack: $("#meterTrack"),
    meterVerdict: $("#meterVerdict"),
    openCustomizeBtn: $("#openCustomizeBtn"),
    customizeModal: $("#customizeModal"),
    closeModalBtn: $("#closeModalBtn"),
    customizeForm: $("#customizeForm"),
    inputRecipient: $("#inputRecipient"),
    inputSender: $("#inputSender"),
    inputQuestion: $("#inputQuestion"),
    inputLetter: $("#inputLetter"),
    copyShareLinkBtn: $("#copyShareLinkBtn"),
    resetDefaultsBtn: $("#resetDefaultsBtn"),
    toast: $("#toast"),
    confettiLayer: $("#confettiLayer"),
    heartsCanvas: $("#heartsCanvas"),
  };

  let state = loadConfig();
  let dodgeCount = 0;
  let toastTimer = null;
  let isScanning = false;

  function loadConfig() {
    let saved = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {
      saved = {};
    }

    const params = new URLSearchParams(window.location.search);
    const fromParams = {};
    if (params.get("to")) fromParams.recipient = params.get("to").slice(0, 30);
    if (params.get("from")) fromParams.sender = params.get("from").slice(0, 45);
    if (params.get("q")) fromParams.question = params.get("q").slice(0, 120);
    if (params.get("note")) fromParams.letter = params.get("note").slice(0, 500);

    return {
      ...DEFAULT_CONFIG,
      ...saved,
      ...fromParams,
    };
  }

  function saveConfig(next) {
    state = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors in private contexts
    }
    applyConfig();
  }

  function applyConfig() {
    const cleanName = state.recipient.trim() || DEFAULT_CONFIG.recipient;
    const cleanSender = state.sender.trim() || DEFAULT_CONFIG.sender;

    elements.recipientNodes.forEach((node) => {
      node.textContent = cleanName;
    });

    elements.heroSender.textContent = cleanSender;
    elements.letterSender.textContent = cleanSender;
    elements.meterSender.textContent =
      cleanSender === DEFAULT_CONFIG.sender ? "me" : cleanSender;
    elements.confessionQuestion.textContent = state.question;
    elements.letterBody.textContent = state.letter;

    document.title = `www.janvi.com — Just for ${cleanName} 💖`;

    elements.inputRecipient.value = cleanName;
    elements.inputSender.value = cleanSender;
    elements.inputQuestion.value = state.question;
    elements.inputLetter.value = state.letter;
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      elements.toast.classList.remove("show");
    }, 2600);
  }

  // Runaway "No" button logic
  function dodgeNoButton(event) {
    if (event) {
      event.preventDefault();
    }

    const arena = elements.buttonArena;
    const noBtn = elements.noBtn;
    const yesBtn = elements.yesBtn;

    const currentLeft = noBtn.offsetLeft;
    const currentTop = noBtn.offsetTop;

    // Switch to absolute positioning before measuring yesBtn so flex reflow settles first
    noBtn.classList.add("is-dodging");

    const pad = 10;
    const gap = 8;
    const arenaW = arena.clientWidth;
    const arenaH = arena.clientHeight;
    const noW = noBtn.offsetWidth;
    const noH = noBtn.offsetHeight;

    const maxX = Math.max(pad, arenaW - noW - pad);
    const maxY = Math.max(pad, arenaH - noH - pad);

    const arenaRect = arena.getBoundingClientRect();
    const yesRect = yesBtn.getBoundingClientRect();
    const yesRel = {
      left: yesRect.left - arenaRect.left - gap,
      right: yesRect.right - arenaRect.left + gap,
      top: yesRect.top - arenaRect.top - gap,
      bottom: yesRect.bottom - arenaRect.top + gap,
    };

    const validCandidates = [];
    for (let i = 0; i < 60; i++) {
      const candX = pad + Math.random() * Math.max(1, maxX - pad);
      const candY = pad + Math.random() * Math.max(1, maxY - pad);

      const overlapsYes =
        candX < yesRel.right &&
        candX + noW > yesRel.left &&
        candY < yesRel.bottom &&
        candY + noH > yesRel.top;

      if (!overlapsYes) {
        const dist = Math.hypot(candX - currentLeft, candY - currentTop);
        validCandidates.push({ x: candX, y: candY, dist });
      }
    }

    // Also include deterministic edge anchors so even narrow screens always have clean spots
    const anchors = [
      { x: pad, y: pad },
      { x: maxX, y: pad },
      { x: (pad + maxX) / 2, y: pad },
      { x: pad, y: maxY },
      { x: maxX, y: maxY },
      { x: (pad + maxX) / 2, y: maxY },
    ];
    anchors.forEach((pt) => {
      const overlapsYes =
        pt.x < yesRel.right &&
        pt.x + noW > yesRel.left &&
        pt.y < yesRel.bottom &&
        pt.y + noH > yesRel.top;
      if (!overlapsYes) {
        validCandidates.push({
          x: pt.x,
          y: pt.y,
          dist: Math.hypot(pt.x - currentLeft, pt.y - currentTop),
        });
      }
    });

    const farCandidates = validCandidates.filter((c) => c.dist > 48);
    const pool = farCandidates.length > 0 ? farCandidates : validCandidates;

    let chosenX = pad;
    let chosenY = maxY;
    if (pool.length > 0) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      chosenX = pick.x;
      chosenY = pick.y;
    }

    noBtn.style.left = `${Math.round(chosenX)}px`;
    noBtn.style.top = `${Math.round(chosenY)}px`;

    dodgeCount += 1;
    const line = TEASE_LINES[(dodgeCount - 1) % TEASE_LINES.length].replace(
      "{name}",
      state.recipient || "Janvi"
    );
    elements.teaseStatus.textContent = line;

    elements.dodgeBadge.classList.remove("hidden");
    elements.dodgeBadge.textContent = `'No' dodged ${dodgeCount} ${
      dodgeCount === 1 ? "time" : "times"
    } 👀`;

    const yesScale = 1 + Math.min(dodgeCount, 6) * 0.035;
    yesBtn.style.transform = `scale(${yesScale.toFixed(3)})`;
  }

  function launchConfetti(count = 42) {
    const icons = ["💖", "💕", "✨", "🌸", "💘", "🥳", "🌷"];
    const layer = elements.confettiLayer;

    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.textContent = icons[i % icons.length];
      piece.style.left = `${Math.random() * 96}%`;
      piece.style.setProperty("--dur", `${2 + Math.random() * 1.4}s`);
      piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 140}px`);
      piece.style.setProperty("--rot", `${(Math.random() - 0.5) * 520}deg`);
      piece.style.animationDelay = `${Math.random() * 0.35}s`;
      layer.appendChild(piece);

      setTimeout(() => {
        piece.remove();
      }, 3800);
    }
  }

  function handleYesClick() {
    elements.confessionBox.classList.add("hidden");
    elements.celebrationBox.classList.remove("hidden");
    launchConfetti(48);
    showToast(`Yay! ${state.recipient} picked Yes! 💖`);
  }

  function resetConfession() {
    dodgeCount = 0;
    elements.noBtn.classList.remove("is-dodging");
    elements.noBtn.style.left = "";
    elements.noBtn.style.top = "";
    elements.yesBtn.style.transform = "";
    elements.dodgeBadge.classList.add("hidden");
    elements.teaseStatus.textContent =
      "(Psst... choose wisely, one of these buttons is super shy 👀)";
    elements.celebrationBox.classList.add("hidden");
    elements.confessionBox.classList.remove("hidden");
  }

  function setupConfession() {
    elements.noBtn.addEventListener("mouseenter", dodgeNoButton);
    elements.noBtn.addEventListener("touchstart", dodgeNoButton, {
      passive: false,
    });
    elements.noBtn.addEventListener("click", dodgeNoButton);

    elements.yesBtn.addEventListener("click", handleYesClick);
    elements.replayConfessionBtn.addEventListener("click", resetConfession);

    elements.dateChips.forEach((chip, idx) => {
      if (idx === 0) chip.classList.add("active");
      chip.addEventListener("click", () => {
        elements.dateChips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        elements.selectedDateLabel.textContent = chip.dataset.date;
        launchConfetti(14);
      });
    });
  }

  // Envelope
  function setEnvelopeOpen(open) {
    elements.envelopeCard.classList.toggle("open", open);
    elements.envelopeCard.setAttribute("aria-expanded", String(open));
    elements.toggleEnvelopeBtn.textContent = open
      ? "Seal Envelope 💌"
      : "Open Letter 💌";
  }

  function setupEnvelope() {
    const toggle = () => {
      const next = !elements.envelopeCard.classList.contains("open");
      setEnvelopeOpen(next);
      if (next) launchConfetti(16);
    };

    elements.envelopeCard.addEventListener("click", toggle);
    elements.envelopeCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
    elements.toggleEnvelopeBtn.addEventListener("click", toggle);
    elements.editLetterShortcut.addEventListener("click", openModal);
  }

  // Flip cards
  function setupFlipCards() {
    const updateAllBtnText = () => {
      const allFlipped = elements.flipCards.every((c) =>
        c.classList.contains("flipped")
      );
      elements.flipAllBtn.textContent = allFlipped
        ? "Hide All Cards ↺"
        : "Reveal All Cards ✨";
    };

    elements.flipCards.forEach((card) => {
      card.addEventListener("click", () => {
        const next = !card.classList.contains("flipped");
        card.classList.toggle("flipped", next);
        card.setAttribute("aria-pressed", String(next));
        updateAllBtnText();
      });
    });

    elements.flipAllBtn.addEventListener("click", () => {
      const allFlipped = elements.flipCards.every((c) =>
        c.classList.contains("flipped")
      );
      const target = !allFlipped;
      elements.flipCards.forEach((card) => {
        card.classList.toggle("flipped", target);
        card.setAttribute("aria-pressed", String(target));
      });
      updateAllBtnText();
      if (target) launchConfetti(18);
    });
  }

  // Quiz & Love Meter
  function setupQuizAndMeter() {
    elements.quizItems.forEach((item) => {
      const buttons = item.querySelectorAll(".quiz-btn");
      const feedback = item.querySelector(".quiz-feedback");

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          buttons.forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          feedback.textContent = btn.dataset.reply || "Cute choice! 💖";
        });
      });
    });

    elements.scanLoveBtn.addEventListener("click", () => {
      if (isScanning) return;
      isScanning = true;
      elements.scanLoveBtn.disabled = true;
      elements.scanLoveBtn.textContent = "Scanning Vibes... 💘";

      elements.meterFill.style.width = "0%";
      elements.meterPercent.textContent = "0%";

      SCAN_STAGES.forEach((stage, index) => {
        setTimeout(() => {
          elements.meterFill.style.width = `${stage.pct}%`;
          elements.meterPercent.textContent = `${stage.pct}%`;
          elements.meterTrack.setAttribute("aria-valuenow", String(stage.pct));
          elements.meterVerdict.textContent = stage.text;
        }, (index + 1) * 480);
      });

      setTimeout(() => {
        elements.meterFill.style.width = "100%";
        elements.meterPercent.textContent = "1000% 💖";
        elements.meterTrack.setAttribute("aria-valuenow", "100");
        elements.meterVerdict.textContent = `Official Result: ${state.recipient} & you = Pure Magic & Unlimited Smiles! ✨`;
        elements.scanLoveBtn.disabled = false;
        elements.scanLoveBtn.textContent = "Scan Again 💘";
        isScanning = false;
        launchConfetti(32);
      }, (SCAN_STAGES.length + 1) * 520);
    });
  }

  // Modal & Personalization
  function openModal() {
    elements.customizeModal.classList.remove("hidden");
    elements.inputRecipient.focus();
  }

  function closeModal() {
    elements.customizeModal.classList.add("hidden");
  }

  function setupModal() {
    elements.openCustomizeBtn.addEventListener("click", openModal);
    elements.closeModalBtn.addEventListener("click", closeModal);
    elements.customizeModal.addEventListener("click", (e) => {
      if (e.target === elements.customizeModal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        !elements.customizeModal.classList.contains("hidden")
      ) {
        closeModal();
      }
    });

    elements.customizeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      saveConfig({
        recipient: elements.inputRecipient.value.trim() || DEFAULT_CONFIG.recipient,
        sender: elements.inputSender.value.trim() || DEFAULT_CONFIG.sender,
        question: elements.inputQuestion.value.trim() || DEFAULT_CONFIG.question,
        letter: elements.inputLetter.value.trim() || DEFAULT_CONFIG.letter,
      });
      closeModal();
      showToast("Saved! Personalized just right 💖");
    });

    elements.resetDefaultsBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      saveConfig({ ...DEFAULT_CONFIG });
      showToast("Reset to default Janvi edition ✨");
    });

    elements.copyShareLinkBtn.addEventListener("click", async () => {
      const params = new URLSearchParams({
        to: elements.inputRecipient.value.trim() || DEFAULT_CONFIG.recipient,
        from: elements.inputSender.value.trim() || DEFAULT_CONFIG.sender,
        q: elements.inputQuestion.value.trim() || DEFAULT_CONFIG.question,
        note: elements.inputLetter.value.trim() || DEFAULT_CONFIG.letter,
      });
      const base = window.location.href.split("?")[0];
      const shareUrl = `${base}?${params.toString()}`;

      try {
        window.history.replaceState(null, "", shareUrl);
      } catch (_) {}

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(shareUrl);
          showToast("Share link copied to clipboard! 🔗💖");
        } else {
          showToast("URL updated — copy from your browser bar! 🔗");
        }
      } catch (_) {
        showToast("Saved! Copy the browser URL to share 🔗");
      }
    });
  }

  // Ambient floating hearts canvas
  function setupHeartsCanvas() {
    const canvas = elements.heartsCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return;

    let width = 0;
    let height = 0;
    const hearts = [];
    const colors = [
      "rgba(255, 92, 141, 0.24)",
      "rgba(255, 133, 175, 0.22)",
      "rgba(166, 118, 255, 0.20)",
    ];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function spawnHeart(startAtBottom = false) {
      return {
        x: Math.random() * width,
        y: startAtBottom ? height + 20 : Math.random() * height,
        size: 8 + Math.random() * 11,
        speedY: 0.35 + Math.random() * 0.65,
        swayAmp: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
    }

    function drawHeart(x, y, s, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.6, -s * 1.15, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.6, -s * 1.15, s, -s * 0.35, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    }

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 20; i++) {
      hearts.push(spawnHeart(false));
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < hearts.length; i++) {
        const h = hearts[i];
        h.y -= h.speedY;
        h.phase += 0.02;
        h.x += Math.sin(h.phase) * h.swayAmp;
        drawHeart(h.x, h.y, h.size, h.color);
        if (h.y < -30) {
          hearts[i] = spawnHeart(true);
        }
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // Initialize everything
  applyConfig();
  setupConfession();
  setupEnvelope();
  setupFlipCards();
  setupQuizAndMeter();
  setupModal();
  setupHeartsCanvas();
})();
