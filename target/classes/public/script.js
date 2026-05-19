const WHATSAPP_NUMBER = "5531999999999";
const whatsappMessages = {
  plano: "Olá! Quero receber meu plano de renda extra personalizado. Pode me ajudar?",
  duvida: "Olá! Tenho uma dúvida sobre o plano de renda extra.",
  assinatura: "Olá! Quero saber mais sobre a assinatura do Mais."
};

function buildWhatsAppLink(messageKey = "plano") {
  const message = whatsappMessages[messageKey] || whatsappMessages.plano;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

async function openWhatsApp(messageKey = "plano") {
  try {
    const response = await fetch(`/api/whatsapp-link?message=${encodeURIComponent(messageKey)}`);
    if (!response.ok) {
      throw new Error("Não foi possível buscar o link do WhatsApp.");
    }

    const data = await response.json();
    window.location.href = data.url || buildWhatsAppLink(messageKey);
  } catch (error) {
    window.location.href = buildWhatsAppLink(messageKey);
  }
}

function openLeadChat() {
  const chat = document.getElementById("lead-chat");
  const input = document.getElementById("lead-chat-input");

  if (!chat) {
    openWhatsApp("plano");
    return;
  }

  chat.classList.add("open");
  chat.setAttribute("aria-hidden", "false");
  setTimeout(() => input?.focus(), 80);
  window.dispatchEvent(new Event("lead-chat-open"));
}

(function setupHeaderScroll() {
  const header = document.querySelector(".site-header") || document.querySelector("header") || document.querySelector("nav");
  if (!header) return;

  let lastScrollY = window.scrollY;

  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY;
    const shouldHide = currentScrollY > lastScrollY && currentScrollY > 80;

    header.classList.toggle("header-hidden", shouldHide);
    document.body.classList.toggle("header-is-hidden", shouldHide);

    lastScrollY = Math.max(currentScrollY, 0);
  }, { passive: true });
})();

(function setupLeadAssistant() {
  const chat = document.getElementById("lead-chat");
  const trigger = document.getElementById("lead-chat-trigger");
  const close = document.getElementById("lead-chat-close");
  const form = document.getElementById("lead-chat-form");
  const input = document.getElementById("lead-chat-input");
  const messages = document.getElementById("lead-chat-messages");
  const submit = document.getElementById("lead-chat-submit");

  if (!chat || !trigger || !form || !input || !messages || !submit) return;

  const questions = [
    { key: "name", label: "Nome", text: "Para começar, qual é o seu nome?" },
    { key: "email", label: "E-mail", text: "Qual é o seu melhor e-mail?" },
    { key: "whatsapp", label: "WhatsApp", text: "Qual é o seu WhatsApp com DDD?" },
    { key: "profession", label: "Profissão", text: "Qual é sua profissão hoje?" },
    { key: "freeTime", label: "Tempo livre por dia", text: "Quanto tempo livre você tem por dia para construir essa renda extra?" },
    { key: "incomeGoal", label: "Meta mensal", text: "Quanto você deseja ganhar a mais por mês?" },
    { key: "triedBefore", label: "Tentativas anteriores", text: "Você já tentou alguma renda extra antes? Se sim, o que tentou?" },
    { key: "mainDifficulty", label: "Maior dificuldade", text: "Qual é sua maior dificuldade hoje para começar ou manter uma renda extra?" },
    { key: "preferredContact", label: "Preferência de contato", text: "Você prefere receber a resposta por e-mail ou WhatsApp?" }
  ];

  const answers = {};
  let currentQuestion = 0;
  let started = false;
  let finished = false;

  function addMessage(text, type = "assistant") {
    const message = document.createElement("div");
    message.className = `lead-chat-message ${type}`;
    message.textContent = text;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
  }

  function askCurrentQuestion() {
    const question = questions[currentQuestion];
    if (!question) {
      finishConversation();
      return;
    }

    addMessage(question.text);
    input.placeholder = question.label;
  }

  function startConversation() {
    if (started) return;
    started = true;
    addMessage("Olá! Eu sou a assistente do Mais.");
    addMessage("Vou coletar algumas informações rápidas para montar um plano de renda extra personalizado para você.");
    askCurrentQuestion();
  }

  function buildSummary() {
    return [
      `Nome: ${answers.name}`,
      `E-mail: ${answers.email}`,
      `WhatsApp: ${answers.whatsapp}`,
      `Profissão: ${answers.profession}`,
      `Tempo livre por dia: ${answers.freeTime}`,
      `Meta de renda extra: ${answers.incomeGoal}`,
      `Já tentou renda extra: ${answers.triedBefore}`,
      `Maior dificuldade: ${answers.mainDifficulty}`,
      `Preferência de contato: ${answers.preferredContact}`
    ].join("\n");
  }

  async function finishConversation() {
    if (finished) return;
    finished = true;
    input.disabled = true;
    submit.disabled = true;

    const summary = buildSummary();
    answers.summary = summary;
    addMessage(`Perfeito. Aqui está o resumo que vou enviar para análise:\n\n${summary}`);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers)
      });

      if (!response.ok) {
        throw new Error("Não foi possível salvar o lead.");
      }

      addMessage("Pronto, recebi suas informações. Vamos analisar seu perfil e retornar pelo canal escolhido.");
    } catch (error) {
      addMessage("Não consegui salvar suas informações agora. Tente novamente em alguns instantes.");
      input.disabled = false;
      submit.disabled = false;
      finished = false;
    }
  }

  window.addEventListener("lead-chat-open", startConversation);

  trigger.addEventListener("click", openLeadChat);

  close?.addEventListener("click", () => {
    chat.classList.remove("open");
    chat.setAttribute("aria-hidden", "true");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (finished) return;

    const value = input.value.trim();
    if (!value) {
      input.focus();
      return;
    }

    const question = questions[currentQuestion];
    answers[question.key] = value;
    addMessage(value, "user");
    input.value = "";
    currentQuestion += 1;
    askCurrentQuestion();
  });
})();
