/* =====================================================================
   CONFIGURATION
   Tout ce qui est personnalisable se trouve ici — rien d'autre dans
   le fichier n'a besoin d'être modifié.
===================================================================== */
const CONFIG = {
  // Signature de la personne qui envoie le questionnaire.
  // Fixe : ce n'est PAS demandé au destinataire, seulement modifiable ici.
  senderName: "Provin",

  // Adresse email où les réponses complétées doivent arriver.
  recipientEmail: "provingarneth@gmail.com",

  // Texte affiché sous le titre, sur l'écran d'accueil (après la saisie du prénom).
  introText:
    "Quelques questions, écrites pour toi, une par une. Prends le temps qu'il te faut — il n'y a rien à réussir ici, juste à répondre avec sincérité.",

  // Message final, affiché après la dernière question.
  // {recipient} et {sender} sont remplacés automatiquement. Les retours à la ligne sont conservés.
  finalMessage:
    "{recipient}, merci d'avoir pris le temps de répondre à ces quelques questions.\n\nCertaines de tes réponses méritaient sans doute d'être entendues plutôt que simplement lues — mais en attendant, je suis content(e) de les avoir, telles quelles.",
};

/* =====================================================================
   QUESTIONS
   Modifie librement les textes ci-dessous : ajoute, retire ou change
   une question sans toucher au reste du fichier.
   L'étiquette au-dessus de chaque question (« Pour commencer », etc.)
   est calculée automatiquement selon la position dans la liste —
   voir SECTION_LABELS un peu plus bas si tu veux les renommer.
===================================================================== */
const QUESTIONS = [
  "Quel petit détail du quotidien te fait sourire, sans que personne ne le remarque ?",
  "Si tu devais décrire ta journée idéale en une seule phrase, ce serait laquelle ?",
  "Quelle chanson te met immédiatement de bonne humeur, quoi qu'il arrive ?",
  "Quel souvenir avec moi te fait sourire, encore aujourd'hui, quand tu y repenses ?",
  "Qu'est-ce qui, selon toi, nous rend complices — même dans les silences ?",
  "Quel a été le moment où tu t'es senti(e) le plus simplement toi-même avec moi ?",
  "Qu'est-ce que tu apprécies le plus dans ce qu'on partage, même dans les petites choses ?",
  "Quelle qualité chez moi te touche, sans que je m'en rende toujours compte ?",
  "Y a-t-il une chose que tu n'as jamais vraiment osé me dire, et que tu aimerais poser ici ?",
  "Si notre histoire était un livre, comment aimerais-tu que le prochain chapitre commence ?",
];

// À quelle question (index, en partant de 0) commence chaque section.
// Modifie ces seuils si tu ajoutes ou retires des questions.
const SECTION_LABELS = [
  { from: 0, label: "Pour commencer" },
  { from: 3, label: "Souvenirs & complicité" },
  { from: 6, label: "Plus près du cœur" },
  { from: 9, label: "Pour finir" },
];

function sectionLabelFor(index) {
  let current = SECTION_LABELS[0].label;
  for (const section of SECTION_LABELS) {
    if (index >= section.from) current = section.label;
  }
  return current;
}

/* =====================================================================
   STATE
===================================================================== */
const state = {
  recipientName: "",
  index: 0,
  answers: new Array(QUESTIONS.length).fill(""),
};

/* =====================================================================
   DOM REFERENCES
===================================================================== */
const el = {
  screens: {
    name: document.getElementById("screen-name"),
    intro: document.getElementById("screen-intro"),
    quiz: document.getElementById("screen-quiz"),
    final: document.getElementById("screen-final"),
  },

  nameForm: document.getElementById("name-form"),
  nameInput: document.getElementById("name-input"),
  nameHint: document.getElementById("name-hint"),

  introRecipient: document.getElementById("intro-recipient"),
  introSender: document.getElementById("intro-sender"),
  btnStart: document.getElementById("btn-start"),

  btnBack: document.getElementById("btn-back"),
  btnNext: document.getElementById("btn-next"),
  btnNextLabel: document.getElementById("btn-next-label"),
  qCurrent: document.getElementById("q-current"),
  qTotal: document.getElementById("q-total"),
  progressFill: document.getElementById("progress-fill"),
  qSectionLabel: document.getElementById("q-section-label"),
  qText: document.getElementById("q-text"),
  qAnswer: document.getElementById("q-answer"),
  qHint: document.getElementById("q-hint"),
  quizCard: document.getElementById("quiz-card"),

  finalText: document.getElementById("final-text"),
  finalSender: document.getElementById("final-sender"),
  btnRestart: document.getElementById("btn-restart"),
  btnShare: document.getElementById("btn-share"),
  btnSendEmail: document.getElementById("btn-send-email"),
  btnCopyAnswers: document.getElementById("btn-copy-answers"),
  finalParticles: document.getElementById("final-particles"),
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =====================================================================
   INIT / STATIC CONFIG
===================================================================== */
function applyStaticConfig() {
  el.introSender.textContent = CONFIG.senderName;
  el.finalSender.textContent = CONFIG.senderName;
  el.qTotal.textContent = QUESTIONS.length;
}

/* =====================================================================
   SCREEN TRANSITIONS
===================================================================== */
function showScreen(name) {
  Object.entries(el.screens).forEach(([key, node]) => {
    if (key === name) {
      node.dataset.state = "active";
    } else if (node.dataset.state === "active") {
      node.dataset.state = "leaving";
      window.setTimeout(() => {
        if (node.dataset.state === "leaving") node.dataset.state = "hidden";
      }, prefersReducedMotion ? 0 : 420);
    } else {
      node.dataset.state = "hidden";
    }
  });
}

/* =====================================================================
   NAME SCREEN
===================================================================== */
function showNameHint(message) {
  el.nameHint.textContent = message;
  el.nameHint.classList.add("is-visible");
}
function hideNameHint() {
  el.nameHint.classList.remove("is-visible");
}

function submitName(event) {
  event.preventDefault();
  const value = el.nameInput.value.trim();
  if (!value) {
    showNameHint("Juste ton prénom suffit \u2014 même en une lettre.");
    el.nameInput.focus();
    return;
  }
  state.recipientName = value;
  el.introRecipient.textContent = value;
  document.title = `Pour ${value}`;
  showScreen("intro");
}

/* =====================================================================
   QUIZ RENDERING
===================================================================== */
function renderQuestion() {
  const total = QUESTIONS.length;

  el.qCurrent.textContent = state.index + 1;
  el.progressFill.style.width = `${((state.index + 1) / total) * 100}%`;
  el.btnBack.disabled = state.index === 0;
  el.btnNextLabel.textContent = state.index === total - 1 ? "Terminer" : "Continuer";

  // re-déclenche l'animation d'entrée de la carte
  el.quizCard.style.animation = "none";
  void el.quizCard.offsetHeight; // force le reflow
  el.quizCard.style.animation = "";

  el.qSectionLabel.textContent = sectionLabelFor(state.index);
  el.qText.textContent = QUESTIONS[state.index];
  el.qAnswer.value = state.answers[state.index] || "";
  hideHint();

  window.requestAnimationFrame(() => el.qAnswer.focus({ preventScroll: true }));
}

function showHint(message) {
  el.qHint.textContent = message;
  el.qHint.classList.add("is-visible");
}
function hideHint() {
  el.qHint.classList.remove("is-visible");
}

/* =====================================================================
   NAVIGATION
===================================================================== */
function goNext() {
  const value = el.qAnswer.value.trim();
  if (!value) {
    showHint("Une petite réponse suffit — même quelques mots.");
    el.qAnswer.focus();
    return;
  }
  state.answers[state.index] = value;

  if (state.index < QUESTIONS.length - 1) {
    state.index += 1;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function goBack() {
  if (state.index === 0) return;
  state.answers[state.index] = el.qAnswer.value.trim();
  state.index -= 1;
  renderQuestion();
}

function startQuiz() {
  state.index = 0;
  showScreen("quiz");
  renderQuestion();
}

function finishQuiz() {
  const recipient = state.recipientName || "toi";
  el.finalText.textContent = CONFIG.finalMessage
    .replace("{recipient}", recipient)
    .replace("{sender}", CONFIG.senderName);
  spawnParticles();
  showScreen("final");
}

function restartQuiz() {
  state.index = 0;
  state.answers = new Array(QUESTIONS.length).fill("");
  // le prénom saisi est conservé : pas besoin de le retaper.
  showScreen(state.recipientName ? "intro" : "name");
}

/* =====================================================================
   FINAL PARTICLES (subtiles, chaudes — pas des confettis)
===================================================================== */
function spawnParticles() {
  el.finalParticles.innerHTML = "";
  if (prefersReducedMotion) return;
  const count = 16;
  for (let i = 0; i < count; i += 1) {
    const p = document.createElement("span");
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDelay = `${Math.random() * 6}s`;
    p.style.animationDuration = `${5.5 + Math.random() * 3}s`;
    p.style.opacity = String(0.4 + Math.random() * 0.5);
    el.finalParticles.appendChild(p);
  }
}

/* =====================================================================
   ENVOI DES RÉPONSES PAR EMAIL
   Aucune donnée ne transite par un serveur : on ouvre simplement
   l'application mail de la personne, avec le message déjà rédigé.
   C'est elle qui décide, en dernier lieu, d'appuyer sur "Envoyer".
===================================================================== */
function buildAnswersEmailBody() {
  const recipient = state.recipientName || "Quelqu'un";
  const lines = [`Réponses de ${recipient}, pour ${CONFIG.senderName} :`, ""];
  QUESTIONS.forEach((question, i) => {
    lines.push(`${i + 1}. ${question}`);
    lines.push(state.answers[i] || "(pas de réponse)");
    lines.push("");
  });
  return lines.join("\n");
}

function sendAnswersByEmail() {
  const recipient = state.recipientName || "Quelqu'un";
  const subject = `Mes réponses — ${recipient} pour ${CONFIG.senderName}`;
  const body = buildAnswersEmailBody();
  const mailtoUrl =
    `mailto:${encodeURIComponent(CONFIG.recipientEmail)}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;
  window.location.href = mailtoUrl;
}

// Roue de secours : si l'appli mail ne s'ouvre pas (fréquent dans les
// navigateurs intégrés d'Instagram, Messenger, TikTok...), la personne
// peut copier ses réponses et les envoyer par un autre moyen.
async function copyAnswersToClipboard() {
  const text =
    `Pour : ${CONFIG.recipientEmail}\n\n` + buildAnswersEmailBody();
  const original = el.btnCopyAnswers.textContent;
  try {
    await navigator.clipboard.writeText(text);
    el.btnCopyAnswers.textContent = "Copié ✓ — colle-le dans un message";
  } catch (err) {
    window.prompt("Copie ce texte et envoie-le manuellement :", text);
  }
  window.setTimeout(() => {
    el.btnCopyAnswers.textContent = original;
  }, 2600);
}

/* =====================================================================
   SHARE
===================================================================== */
async function shareLink() {
  const url = window.location.href;
  const shareData = {
    title: document.title,
    text: "J'ai une petite chose pour toi.",
    url,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (err) {
      // l'utilisateur a annulé — rien à faire
    }
    return;
  }

  try {
    await navigator.clipboard.writeText(url);
    const original = el.btnShare.innerHTML;
    el.btnShare.innerHTML = "<span>Lien copié ✓</span>";
    window.setTimeout(() => {
      el.btnShare.innerHTML = original;
    }, 1800);
  } catch (err) {
    window.prompt("Copie ce lien :", url);
  }
}

/* =====================================================================
   EVENTS
===================================================================== */
el.nameForm.addEventListener("submit", submitName);
el.nameInput.addEventListener("input", hideNameHint);

el.btnStart.addEventListener("click", startQuiz);
el.btnNext.addEventListener("click", goNext);
el.btnBack.addEventListener("click", goBack);
el.btnRestart.addEventListener("click", restartQuiz);
el.btnShare.addEventListener("click", shareLink);
el.btnSendEmail.addEventListener("click", sendAnswersByEmail);
el.btnCopyAnswers.addEventListener("click", copyAnswersToClipboard);

el.qAnswer.addEventListener("input", hideHint);

el.qAnswer.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    goNext();
  }
});

document.addEventListener("keydown", (e) => {
  if (el.screens.quiz.dataset.state !== "active") return;
  if (e.key === "ArrowLeft" && document.activeElement !== el.qAnswer) goBack();
});

/* =====================================================================
   BOOT
===================================================================== */
applyStaticConfig();
window.requestAnimationFrame(() => el.nameInput.focus({ preventScroll: true }));
