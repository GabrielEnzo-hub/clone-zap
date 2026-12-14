console.log("🚀 CLONEZAP: VERSÃO MOBILE GESTURES (PWA App Completo)");

const SVG_MIC = `<svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M11.999 14.942c2.001 0 3.531-1.53 3.531-3.531V4.35c0-2.001-1.53-3.531-3.531-3.531S8.469 2.349 8.469 4.35v7.061c0 2.001 1.53 3.531 3.53 3.531zm6.238-3.53c0 3.531-2.942 6.002-6.237 6.002s-6.237-2.471-6.237-6.002H3.761c0 4.001 3.178 7.297 7.061 7.885v3.884h2.354v-3.884c3.884-.588 7.061-3.884 7.061-7.885h-2.002z"></path></svg>`;
const SVG_SEND = `<svg viewBox="0 0 24 24" width="26" height="26"><path fill="currentColor" d="M1.101 21.757L23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z"></path></svg>`;
const SVG_SINGLE_TICK = `<svg viewBox="0 0 16 15" width="16" height="15"><path fill="currentColor" d="M10.91 3.316l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"></path></svg>`;
const SVG_DOUBLE_TICK = `<svg viewBox="0 0 16 15" width="16" height="15"><path fill="currentColor" d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.318.318 0 0 0 .036.408l1.51 1.369c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"></path><path fill="currentColor" d="M9.663 3.116l-.478-.372a.365.365 0 0 0-.51.063L3.319 9.679a.32.32 0 0 1-.484.033L.645 7.569a.366.366 0 0 0-.515.006L.2 8.008a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"></path></svg>`;

let chatsData = {};
let myProfile = {};
let activeChatId = "chat_maria";
let currentSidebarFilter = "all";
let replyingToMsg = null;
let editingMsgId = null;
let forwardingMsgId = null;
let statusList = [];
let callsHistory = [];
let activeMobileTab = "chats";
let confirmCallback = null;

/* FEEDBACK TÁTIL (VIBRAÇÃO NATIVA) E TOASTS */
function vibrar(padrao = 12) {
  try {
    if (navigator.vibrate) navigator.vibrate(padrao);
  } catch (e) {}
}

function mostrarAviso(titulo, mensagem) {
  showNotification(titulo, mensagem, null, true);
}

function abrirDialogoConfirmacao(titulo, texto, textoOk = "Confirmar") {
  return new Promise((resolve) => {
    const modal = document.getElementById('custom-confirm-modal');
    const titleEl = document.getElementById('confirm-modal-title');
    const textEl = document.getElementById('confirm-modal-text');
    const okBtn = document.getElementById('btn-confirm-ok');
    if (!modal) {
      resolve(window.confirm(texto));
      return;
    }
    titleEl.textContent = titulo;
    textEl.textContent = texto;
    okBtn.textContent = textoOk;
    confirmCallback = resolve;
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 10);
  });
}

function fecharDialogoConfirmacao(resultado) {
  const modal = document.getElementById('custom-confirm-modal');
  if (modal) {
    modal.classList.remove('show');
    setTimeout(() => { modal.style.display = 'none'; }, 220);
  }
  if (confirmCallback) {
    const cb = confirmCallback;
    confirmCallback = null;
    cb(resultado);
  }
}

/* SPLASH SCREEN E VISUAL VIEWPORT (TECLADO VIRTUAL MOBILE) */
window.addEventListener('load', () => {
  const splash = document.getElementById('app-splash');
  if (splash) {
    setTimeout(() => {
      splash.classList.add('hide');
      setTimeout(() => splash.remove(), 400);
    }, 450);
  }
});

if (window.visualViewport) {
  const ajustarViewportTeclado = () => {
    const appContainer = document.getElementById('app-container');
    if (!appContainer) return;
    if (window.innerWidth <= 768) {
      appContainer.style.height = `${window.visualViewport.height}px`;
      if (chatWindow && document.activeElement === document.getElementById('message-input')) {
        setTimeout(() => { chatWindow.scrollTop = chatWindow.scrollHeight; }, 50);
      }
    } else {
      appContainer.style.height = '100%';
    }
  };
  window.visualViewport.addEventListener('resize', ajustarViewportTeclado);
}

/* CARREGAMENTO E PERSISTÊNCIA */
function carregarDados() {
  const dadosSalvos = localStorage.getItem('whatsapp_clone_data_v25');
  if (dadosSalvos) {
    const dataObj = JSON.parse(dadosSalvos);
    chatsData = dataObj.chats || {};
    myProfile = dataObj.profile || { name: "Administrador", bio: "Disponível", avatar: null, theme: "dark", autoReply: true };
    statusList = dataObj.stories || obterStatusPadrao();
    callsHistory = dataObj.calls || obterChamadasPadrao();
  } else {
    chatsData = {
      "chat_maria": {
        name: "Maria Silva",
        phone: "+55 11 98765-4321",
        recado: "Focada nos projetos 🚀",
        avatar: "M",
        color: "#00a884",
        archived: false,
        pinned: true,
        unread: 0,
        online: true,
        messages: [
          { id: Date.now() - 60000, text: "Olá! Tudo bem? Deslize esta mensagem para a direita para responder ou segure nela para reagir!", time: "14:02", type: "received", isImage: false, isVideo: false, isAudio: false, deleted: false, audioDuration: 0, starred: true }
        ]
      },
      "chat_joao": {
        name: "João Pedro",
        phone: "+55 21 91234-5678",
        recado: "No trabalho 💻",
        avatar: "J",
        color: "#53bdeb",
        archived: false,
        pinned: false,
        unread: 1,
        online: true,
        messages: [
          { id: Date.now() - 30000, text: "Testando os gestos de celular no app! Ficou top demais 🔥", time: "09:30", type: "received", isImage: false, isVideo: false, isAudio: false, deleted: false, audioDuration: 0 }
        ]
      },
      "chat_grupo": {
        name: "Devs Brasil 💻🇧🇷",
        phone: "+55 11 90000-1111",
        recado: "Grupo oficial de tecnologia e programação",
        avatar: "D",
        color: "#7f66ff",
        archived: false,
        pinned: false,
        unread: 0,
        online: true,
        messages: [
          { id: Date.now() - 15000, text: "Bem-vindos ao grupo! Experimentem deslizar a borda esquerda para voltar ou segurar no microfone para gravar.", time: "11:15", type: "received", isImage: false, isVideo: false, isAudio: false, deleted: false, audioDuration: 0 }
        ]
      }
    };
    myProfile = { name: "Administrador", bio: "Disponível", avatar: null, theme: "dark", autoReply: true };
    statusList = obterStatusPadrao();
    callsHistory = obterChamadasPadrao();
    salvarDados();
  }

  if (myProfile.autoReply === undefined) myProfile.autoReply = true;
  if (myProfile.systemNotif === undefined) myProfile.systemNotif = true;
  const toggleAuto = document.getElementById('toggle-auto-reply');
  if (toggleAuto) toggleAuto.checked = !!myProfile.autoReply;
  const toggleSysNotif = document.getElementById('toggle-system-notif');
  if (toggleSysNotif) toggleSysNotif.checked = myProfile.systemNotif !== false;

  if (!statusList || statusList.length === 0 || !Array.isArray(statusList[0].items)) {
    statusList = obterStatusPadrao();
  }
  if (!Array.isArray(callsHistory)) {
    callsHistory = obterChamadasPadrao();
  }
  salvarDados();
  mudarTema(myProfile.theme || 'dark');
  atualizarStatusPermissaoNotif();
}

function obterStatusPadrao() {
  return [
    {
      ownerId: "chat_maria",
      user: "Maria Silva",
      avatar: "M",
      color: "#00a884",
      seen: false,
      items: [
        { id: 101, time: "Hoje às 13:45", bg: "linear-gradient(135deg, #00a884, #005c4b)", text: "Dia produtivo por aqui! Focada nos novos projetos 🚀✨", isImage: false },
        { id: 102, time: "Hoje às 14:20", bg: "linear-gradient(135deg, #0f3d3e, #111b21)", text: "Segure na tela para pausar o status ou deslize para baixo para fechar! 📱", isImage: false }
      ]
    },
    {
      ownerId: "chat_joao",
      user: "João Pedro",
      avatar: "J",
      color: "#53bdeb",
      seen: false,
      items: [
        { id: 201, time: "Hoje às 10:30", bg: "linear-gradient(135deg, #5157AE, #1d2247)", text: "Bom dia! Café tomado e código rodando ☕💻", isImage: false },
        { id: 202, time: "Hoje às 11:05", bg: "linear-gradient(135deg, #D3396D, #3b1022)", text: "Alguém aí para testar as chamadas de voz e reações? 🔥🎧", isImage: false }
      ]
    },
    {
      ownerId: "chat_grupo",
      user: "Devs Brasil 💻🇧🇷",
      avatar: "D",
      color: "#7f66ff",
      seen: false,
      items: [
        { id: 301, time: "Hoje às 09:15", bg: "linear-gradient(135deg, #7f66ff, #282a36)", text: "Novo update mobile com gestos completos liberado! 🚀🇧🇷", isImage: false }
      ]
    }
  ];
}

function obterChamadasPadrao() {
  return [
    { id: 1, chatId: "chat_maria", name: "Maria Silva", avatar: "M", color: "#00a884", type: "video", direction: "incoming", time: "Hoje, 14:10", duration: "04:22" },
    { id: 2, chatId: "chat_joao", name: "João Pedro", avatar: "J", color: "#53bdeb", type: "voice", direction: "outgoing", time: "Ontem, 19:45", duration: "01:15" }
  ];
}

function salvarDados() {
  localStorage.setItem('whatsapp_clone_data_v25', JSON.stringify({
    chats: chatsData,
    profile: myProfile,
    stories: statusList,
    calls: callsHistory
  }));
}

function alternarAutoReply(val) {
  myProfile.autoReply = val;
  salvarDados();
}

function alternarNotifSistema(val) {
  myProfile.systemNotif = val;
  salvarDados();
  if (val) solicitarPermissaoNotificacao(false);
}

function atualizarStatusPermissaoNotif() {
  const statusEl = document.getElementById('notif-permission-status');
  if (!statusEl) return;
  if (!("Notification" in window)) {
    statusEl.textContent = "Status: navegador sem suporte";
    return;
  }
  if (Notification.permission === "granted") {
    statusEl.textContent = "Status: Ativadas ✔";
    statusEl.style.color = "var(--primary-color)";
  } else if (Notification.permission === "denied") {
    statusEl.textContent = "Status: Bloqueadas nas configs";
    statusEl.style.color = "#f15c6d";
  } else {
    statusEl.textContent = "Status: Aguardando permissão";
    statusEl.style.color = "var(--text-secondary)";
  }
}

async function solicitarPermissaoNotificacao(mostrarFeedback = true) {
  if (!("Notification" in window)) {
    if (mostrarFeedback) mostrarAviso("Notificações", "Este navegador não suporta notificações do sistema.");
    return false;
  }
  if (Notification.permission === "granted") {
    atualizarStatusPermissaoNotif();
    if (mostrarFeedback) mostrarAviso("Notificações ✔", "As notificações na barra do sistema já estão ativas!");
    return true;
  }
  if (Notification.permission === "denied") {
    atualizarStatusPermissaoNotif();
    if (mostrarFeedback) mostrarAviso("Permissão bloqueada", "Libere as notificações nas configurações do site no seu navegador/celular.");
    return false;
  }
  try {
    const res = await Notification.requestPermission();
    atualizarStatusPermissaoNotif();
    if (res === "granted" && mostrarFeedback) {
      mostrarAviso("Notificações ativadas ✔", "Agora as mensagens aparecerão também na barra do sistema!");
    }
    return res === "granted";
  } catch (e) {
    return false;
  }
}

async function testarNotificacaoForaDoApp() {
  const ok = await solicitarPermissaoNotificacao(false);
  if (!ok) {
    mostrarAviso("Permissão necessária", "Autorize as notificações para receber na barra do celular/PC.");
    return;
  }
  myProfile.systemNotif = true;
  const toggleSysNotif = document.getElementById('toggle-system-notif');
  if (toggleSysNotif) toggleSysNotif.checked = true;
  salvarDados();

  const targetId = chatsData["chat_maria"] ? "chat_maria" : Object.keys(chatsData)[0];
  const contato = chatsData[targetId];
  const msgTeste = "Nova mensagem recebida fora do app! Toque para abrir a conversa 🔔";

  mostrarAviso("Teste agendado (5s)", "Minimize o app ou troque de tela — chegará na barra de notificações!");

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready.then((reg) => {
      if (reg.active) {
        reg.active.postMessage({
          type: 'SCHEDULE_NOTIFICATION',
          delayMs: 5000,
          title: contato.name,
          body: msgTeste,
          chatId: targetId
        });
      }
    }).catch(() => {});
  }

  setTimeout(() => {
    contato.archived = false;
    contato.messages.push({
      id: Date.now(),
      text: msgTeste,
      time: formatarHora(),
      type: 'received',
      isImage: false,
      isVideo: false,
      isAudio: false,
      deleted: false,
      audioDuration: 0
    });
    if (activeChatId !== targetId || document.hidden) {
      contato.unread = (contato.unread || 0) + 1;
    }
    salvarDados();
    if (activeChatId === targetId) abrirConversa(activeChatId);
    else atualizarSidebar();
  }, 5000);
}

function abrirModalTema() {
  const m = document.getElementById("theme-modal");
  m.style.display = "flex";
  setTimeout(() => m.classList.add("show"), 10);
}
function fecharModalTema() {
  const m = document.getElementById("theme-modal");
  m.classList.remove("show");
  setTimeout(() => m.style.display = "none", 250);
}
function mudarTema(themeName) {
  document.body.className = `theme-${themeName}`;
  myProfile.theme = themeName;
  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    const themeColors = { dark: '#202c33', light: '#f0f2f5', dracula: '#282a36', hacker: '#000000' };
    metaTheme.setAttribute('content', themeColors[themeName] || '#202c33');
  }
  salvarDados();
}

const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;
function playSound(type) {
  try {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    if (type === 'sent') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.32, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'ring') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.setValueAtTime(480, audioCtx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.8);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.55, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.45);
    }
    osc.connect(gain);
    gain.connect(audioCtx.destination);
  } catch (e) {}
}

function atualizarMeuPerfilUI() {
  document.getElementById('my-name-display').textContent = myProfile.name;
  document.getElementById('my-bio-display').textContent = myProfile.bio;
  const avatarHTML = myProfile.avatar ? `<img src="${myProfile.avatar}" style="width:100%; height:100%; object-fit:cover;">` : `Eu`;
  document.getElementById('sidebar-my-avatar').innerHTML = avatarHTML;
  document.getElementById('my-profile-avatar').innerHTML = avatarHTML;
}

function iniciarEdicao(field) {
  document.getElementById(`my-${field}-display`).style.display = 'none';
  document.getElementById(`btn-edit-${field}`).style.display = 'none';
  const input = document.getElementById(`my-${field}-input`);
  const btnSave = document.getElementById(`btn-save-${field}`);
  input.style.display = 'block';
  btnSave.style.display = 'block';
  input.value = myProfile[field];
  input.focus();
}

function salvarEdicao(field) {
  const input = document.getElementById(`my-${field}-input`);
  myProfile[field] = input.value.trim() || (field === 'name' ? 'Sem Nome' : 'Disponível');
  salvarDados();
  atualizarMeuPerfilUI();
  input.style.display = 'none';
  document.getElementById(`btn-save-${field}`).style.display = 'none';
  document.getElementById(`my-${field}-display`).style.display = 'block';
  document.getElementById(`btn-edit-${field}`).style.display = 'block';
}

document.getElementById('my-name-input').addEventListener('keypress', (e) => { if (e.key === 'Enter') salvarEdicao('name'); });
document.getElementById('my-bio-input').addEventListener('keypress', (e) => { if (e.key === 'Enter') salvarEdicao('bio'); });
document.getElementById('my-avatar-input').addEventListener('change', function (e) {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2.5 * 1024 * 1024) { mostrarAviso("Arquivo grande", "Tamanho máximo de 2.5 MB."); return; }
  const reader = new FileReader();
  reader.onload = function (evt) {
    myProfile.avatar = evt.target.result;
    salvarDados();
    atualizarMeuPerfilUI();
    abrirConversa(activeChatId);
  };
  reader.readAsDataURL(file);
  this.value = '';
});

function visualizarMinhaFoto(e) {
  e.stopPropagation();
  if (myProfile.avatar) abrirModalMedia(myProfile.avatar, 'image');
  else mostrarAviso('Perfil', 'Você ainda não adicionou uma foto de perfil.');
}

/* NAVEGAÇÃO MOBILE INFERIOR (BOTTOM BAR) E FAB */
function atualizarIndicadoresNavegacao() {
  let totalNaoLidas = 0;
  for (const id in chatsData) {
    if (!chatsData[id].archived && chatsData[id].unread > 0) {
      totalNaoLidas += chatsData[id].unread;
    }
  }
  const badge = document.getElementById('nav-unread-dot');
  if (badge) {
    if (totalNaoLidas > 0) {
      badge.textContent = totalNaoLidas > 99 ? '99+' : totalNaoLidas;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }

  const temStatusNovo = statusList.some(g => g.ownerId !== 'me' && !g.seen && g.items && g.items.length > 0);
  const statusDot = document.getElementById('nav-status-dot');
  if (statusDot) {
    statusDot.style.display = temStatusNovo ? 'block' : 'none';
  }

  if ('setAppBadge' in navigator) {
    try {
      if (totalNaoLidas > 0) navigator.setAppBadge(totalNaoLidas);
      else navigator.clearAppBadge();
    } catch (e) {}
  }
}

function sincronizarAbaAtivaUI(tab) {
  activeMobileTab = tab;
  document.querySelectorAll('.bottom-nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.tab === tab);
  });
  const fab = document.getElementById('mobile-fab');
  if (!fab) return;
  if (tab === 'chats') {
    fab.innerHTML = '💬';
    fab.style.display = 'flex';
    fab.title = 'Nova conversa';
  } else if (tab === 'status') {
    fab.innerHTML = '📷';
    fab.style.display = 'flex';
    fab.title = 'Novo status';
  } else if (tab === 'calls') {
    fab.innerHTML = '📞';
    fab.style.display = 'flex';
    fab.title = 'Ligar para contato';
  } else {
    fab.style.display = 'none';
  }
}

function selecionarAbaMobile(tab) {
  vibrar(8);
  sincronizarAbaAtivaUI(tab);

  if (myProfileDrawer) myProfileDrawer.classList.remove('open');
  if (statusDrawer) statusDrawer.classList.remove('open');
  if (callsDrawer) callsDrawer.classList.remove('open');
  if (archivedDrawer) archivedDrawer.classList.remove('open');
  if (starredDrawer) starredDrawer.classList.remove('open');

  if (tab === 'status') abrirGavetaStatus(false);
  else if (tab === 'calls') abrirGavetaChamadas(false);
  else if (tab === 'profile') abrirMeuPerfil(false);
}

function acaoFabMobile() {
  vibrar(10);
  if (activeMobileTab === 'status') {
    abrirModalCriarStatus();
  } else if (activeMobileTab === 'calls') {
    iniciarChamada('voice');
  } else {
    abrirModalNovoContato();
  }
}

/* FILTROS E BUSCA NA SIDEBAR */
function mudarFiltroSidebar(filtro, btnEl) {
  vibrar(8);
  currentSidebarFilter = filtro;
  document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  atualizarSidebar();
}

function limparBuscaSidebar() {
  const input = document.getElementById('sidebar-search-input');
  if (input) input.value = '';
  atualizarSidebar();
}

function resumoMensagemTexto(msg) {
  if (!msg) return "Nenhuma mensagem...";
  if (msg.isImage) return "📷 Imagem";
  if (msg.isVideo) return "🎥 Vídeo";
  if (msg.isAudio) return "🎤 Mensagem de voz";
  if (msg.isDoc) return `📄 ${msg.fileName || 'Documento'}`;
  if (msg.isLocation) return "📍 Localização atual";
  return msg.text;
}

function gerarHTMLItemChat(chatId, chat, isListaArquivada) {
  const msgsVisiveis = chat.messages.filter(m => !m.deleted);
  let ultimaMensagem = "Nenhuma mensagem...";
  let ultimoHorario = "";
  let lastTick = "";

  if (chat.isTyping) {
    ultimaMensagem = `<span style="color: var(--primary-color); font-weight: 500;">digitando...</span>`;
  } else if (msgsVisiveis.length > 0) {
    const lastMsg = msgsVisiveis[msgsVisiveis.length - 1];
    ultimoHorario = lastMsg.time || "";
    if (lastMsg.type === 'sent') {
      lastTick = lastMsg.status === 'read'
        ? `<span style="color:var(--secondary-color)">${SVG_DOUBLE_TICK}</span> `
        : `<span style="color:var(--text-secondary)">${SVG_DOUBLE_TICK}</span> `;
    }
    ultimaMensagem = resumoMensagemTexto(lastMsg);
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'chat-item-swipe-wrap';

  const bgLeft = document.createElement('div');
  bgLeft.className = 'chat-swipe-bg left-action';
  bgLeft.textContent = (chat.unread || 0) > 0 ? '📩 Marcar lida' : '🟢 Não lida';

  const bgRight = document.createElement('div');
  bgRight.className = 'chat-swipe-bg right-action';
  bgRight.textContent = isListaArquivada ? '📤 Desarquivar' : '📦 Arquivar';

  const divItem = document.createElement('div');
  divItem.classList.add('chat-item');
  if (chatId === activeChatId) divItem.classList.add('active');

  const unreadCount = chat.unread || 0;
  const isPinned = !!chat.pinned;
  const badgesHTML = `
    <div class="chat-item-badges">
      ${isPinned ? `<span class="pin-badge" title="Fixada">📌</span>` : ''}
      ${unreadCount > 0 ? `<span class="unread-badge">${unreadCount}</span>` : ''}
      <button class="sidebar-item-btn" onclick="event.stopPropagation(); alternarArquivamento('${chatId}')" title="${isListaArquivada ? 'Desarquivar conversa' : 'Arquivar conversa'}">${isListaArquivada ? '📤' : '📦'}</button>
      <button class="sidebar-item-btn" onclick="event.stopPropagation(); toggleMenu(event, 'sidebar-menu-${chatId}')" title="Mais opções">▼</button>
    </div>
  `;

  const menuHTML = `
    <div id="sidebar-menu-${chatId}" class="msg-dropdown" style="right: 15px; top: 48px;">
      <div class="msg-dropdown-item" onclick="event.stopPropagation(); alternarArquivamento('${chatId}')">${isListaArquivada ? '📤 Desarquivar conversa' : '📦 Arquivar conversa'}</div>
      <div class="msg-dropdown-item" onclick="event.stopPropagation(); alternarFixarConversa('${chatId}')">${isPinned ? '📌 Desafixar conversa' : '📌 Fixar conversa'}</div>
      <div class="msg-dropdown-item" onclick="event.stopPropagation(); alternarNaoLida('${chatId}')">${unreadCount > 0 ? '📩 Marcar como lida' : '🟢 Marcar como não lida'}</div>
      <div class="msg-dropdown-item" style="color: #f15c6d;" onclick="event.stopPropagation(); excluirConversa('${chatId}')">🗑️ Excluir conversa</div>
    </div>
  `;

  let fotoContato = chat.avatar;
  if (chat.avatar && chat.avatar.length > 5) {
    fotoContato = `<img src="${chat.avatar}" style="width:100%; height:100%; object-fit:cover;">`;
  }

  divItem.innerHTML = `
    <div class="avatar" style="background-color: ${chat.color}">${fotoContato}</div>
    <div class="chat-item-info">
      <div class="chat-item-top">
        <span class="chat-item-name">${chat.name}</span>
        <span class="chat-item-time ${unreadCount > 0 ? 'unread' : ''}">${ultimoHorario}</span>
      </div>
      <div class="chat-item-bottom">
        <span class="chat-item-last-msg">${lastTick}${ultimaMensagem}</span>
        ${badgesHTML}
      </div>
    </div>
    ${menuHTML}
  `;

  /* GESTOS DE SWIPE NA LISTA DE CONVERSAS (ESQUERDA = ARQUIVAR, DIREITA = NÃO LIDA) */
  let startX = 0, startY = 0, currentDX = 0, axisLocked = null, vibratedThreshold = false;
  let wasSwiped = false;

  divItem.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    currentDX = 0;
    axisLocked = null;
    vibratedThreshold = false;
    wasSwiped = false;
    divItem.style.transition = 'none';
  }, { passive: true });

  divItem.addEventListener('touchmove', (e) => {
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;

    if (!axisLocked && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      axisLocked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (axisLocked !== 'x') return;

    wasSwiped = true;
    currentDX = Math.max(-110, Math.min(110, dx));
    divItem.style.transform = `translateX(${currentDX}px)`;

    if (currentDX < -12) {
      bgRight.style.opacity = Math.min(1, Math.abs(currentDX) / 65);
      bgLeft.style.opacity = 0;
    } else if (currentDX > 12) {
      bgLeft.style.opacity = Math.min(1, currentDX / 65);
      bgRight.style.opacity = 0;
    }

    if (Math.abs(currentDX) >= 70 && !vibratedThreshold) {
      vibrar(15);
      vibratedThreshold = true;
    }
  }, { passive: true });

  divItem.addEventListener('touchend', () => {
    divItem.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
    divItem.style.transform = 'translateX(0)';
    bgLeft.style.opacity = 0;
    bgRight.style.opacity = 0;

    if (currentDX <= -70) {
      alternarArquivamento(chatId);
    } else if (currentDX >= 70) {
      alternarNaoLida(chatId);
    }
    axisLocked = null;
  });

  divItem.onclick = () => {
    if (wasSwiped) { wasSwiped = false; return; }
    vibrar(6);
    sairModoSelecao();
    chatsData[chatId].unread = 0;
    salvarDados();
    if (isListaArquivada) fecharArquivadas();
    abrirConversa(chatId);
    if (window.innerWidth <= 768) {
      document.getElementById('sidebar-wrapper').classList.add('hide-mobile');
      history.pushState({ view: 'chat', chatId }, '');
    }
  };

  wrapper.appendChild(bgLeft);
  wrapper.appendChild(bgRight);
  wrapper.appendChild(divItem);
  return wrapper;
}

function atualizarSidebar() {
  const sidebarList = document.getElementById('sidebar-list');
  const archivedList = document.getElementById('archived-list');
  const btnShowArchived = document.getElementById('btn-show-archived');
  const archivedCountText = document.getElementById('archived-count');
  const searchInput = document.getElementById('sidebar-search-input');
  const btnClearSearch = document.getElementById('btn-clear-search');

  const termoBusca = searchInput ? searchInput.value.trim().toLowerCase() : '';
  if (btnClearSearch) btnClearSearch.style.display = termoBusca ? 'block' : 'none';

  sidebarList.innerHTML = '';
  archivedList.innerHTML = '';
  let countArchived = 0;

  const idsOrdenados = Object.keys(chatsData).sort((a, b) => {
    const pinA = chatsData[a].pinned ? 1 : 0;
    const pinB = chatsData[b].pinned ? 1 : 0;
    if (pinA !== pinB) return pinB - pinA;
    const msgsA = chatsData[a].messages.filter(m => !m.deleted);
    const msgsB = chatsData[b].messages.filter(m => !m.deleted);
    const lastIdA = msgsA.length ? msgsA[msgsA.length - 1].id : 0;
    const lastIdB = msgsB.length ? msgsB[msgsB.length - 1].id : 0;
    return lastIdB - lastIdA;
  });

  for (const chatId of idsOrdenados) {
    const chat = chatsData[chatId];
    if (chat.archived) {
      countArchived++;
      archivedList.appendChild(gerarHTMLItemChat(chatId, chat, true));
      continue;
    }

    if (currentSidebarFilter === 'unread' && (!chat.unread || chat.unread <= 0)) continue;
    if (currentSidebarFilter === 'pinned' && !chat.pinned) continue;

    if (termoBusca) {
      const matchNome = chat.name.toLowerCase().includes(termoBusca);
      const matchMsg = chat.messages.some(m => !m.deleted && !m.isImage && !m.isVideo && !m.isAudio && m.text.toLowerCase().includes(termoBusca));
      if (!matchNome && !matchMsg) continue;
    }

    sidebarList.appendChild(gerarHTMLItemChat(chatId, chat, false));
  }

  if (countArchived === 0) {
    archivedList.innerHTML = `<div style="padding: 40px 20px; text-align: center; color: var(--text-secondary);">Nenhuma conversa arquivada.<br><br>Deslize qualquer conversa para a esquerda <b>←</b> ou toque em <b>📦</b> para arquivar.</div>`;
    btnShowArchived.style.display = 'none';
  } else {
    btnShowArchived.style.display = 'flex';
    archivedCountText.textContent = countArchived;
  }

  atualizarIndicadoresNavegacao();
}

function alternarArquivamento(chatId) {
  fecharMenus();
  if (!chatsData[chatId]) return;
  chatsData[chatId].archived = !chatsData[chatId].archived;
  if (chatsData[chatId].archived) {
    chatsData[chatId].pinned = false;
  }
  salvarDados();
  atualizarSidebar();
  mostrarAviso(chatsData[chatId].archived ? "Conversa arquivada" : "Conversa desarquivada", chatsData[chatId].name);
}

function alternarFixarConversa(chatId) {
  fecharMenus();
  chatsData[chatId].pinned = !chatsData[chatId].pinned;
  salvarDados();
  atualizarSidebar();
}

function alternarNaoLida(chatId) {
  fecharMenus();
  chatsData[chatId].unread = chatsData[chatId].unread > 0 ? 0 : 1;
  salvarDados();
  atualizarSidebar();
}

async function excluirConversa(chatId) {
  fecharMenus();
  if (Object.keys(chatsData).length <= 1) {
    mostrarAviso("Atenção", "Mantenha pelo menos uma conversa ativa.");
    return;
  }
  const ok = await abrirDialogoConfirmacao("Excluir conversa", `Deseja apagar a conversa com ${chatsData[chatId].name}?`, "Excluir");
  if (!ok) return;
  delete chatsData[chatId];
  if (activeChatId === chatId) {
    activeChatId = Object.keys(chatsData)[0];
  }
  salvarDados();
  abrirConversa(activeChatId);
}

/* CRIAR NOVO CONTATO / CONVERSA */
function abrirModalNovoContato() {
  const modal = document.getElementById('new-contact-modal');
  if (!modal) return;
  document.getElementById('new-contact-name').value = '';
  document.getElementById('new-contact-phone').value = '';
  document.getElementById('new-contact-bio').value = '';
  modal.style.display = 'flex';
  setTimeout(() => modal.classList.add('show'), 10);
  document.getElementById('new-contact-name').focus();
}

function fecharModalNovoContato() {
  const modal = document.getElementById('new-contact-modal');
  if (!modal) return;
  modal.classList.remove('show');
  setTimeout(() => modal.style.display = 'none', 250);
}

function salvarNovoContato() {
  const nome = document.getElementById('new-contact-name').value.trim();
  const fone = document.getElementById('new-contact-phone').value.trim() || '+55 11 98888-0000';
  const bio = document.getElementById('new-contact-bio').value.trim() || 'Disponível no CloneZap';
  if (!nome) {
    mostrarAviso('Campo obrigatório', 'Digite o nome do contato!');
    return;
  }
  const cores = ['#00a884', '#53bdeb', '#7f66ff', '#e542a3', '#f57c00', '#029d5b'];
  const corAleatoria = cores[Math.floor(Math.random() * cores.length)];
  const novoId = 'chat_' + Date.now();
  chatsData[novoId] = {
    name: nome,
    phone: fone,
    recado: bio,
    avatar: nome.charAt(0).toUpperCase(),
    color: corAleatoria,
    archived: false,
    pinned: false,
    unread: 0,
    online: true,
    messages: []
  };
  salvarDados();
  fecharModalNovoContato();
  abrirConversa(novoId);
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar-wrapper').classList.add('hide-mobile');
    history.pushState({ view: 'chat', chatId: novoId }, '');
  }
}

/* RENDERIZAÇÃO DO CHAT + GESTOS DE MENSAGEM (SWIPE TO REPLY + LONG PRESS) */
const chatWindow = document.getElementById('chat-window');
function formatarSegundosParaTempo(seg) {
  if (isNaN(seg) || !isFinite(seg)) return "00:00";
  const m = Math.floor(seg / 60).toString().padStart(2, '0');
  const s = Math.floor(seg % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function abrirConversa(chatId, highlightMsgId = null) {
  if (!chatsData[chatId]) chatId = Object.keys(chatsData)[0];
  activeChatId = chatId;
  const chat = chatsData[chatId];
  chat.unread = 0;

  document.getElementById('header-name').textContent = chat.name;

  const btnMobile = document.getElementById('btn-back-mobile');
  if (window.innerWidth <= 768 && btnMobile) btnMobile.style.display = 'block';

  const headerAvatar = document.getElementById('header-avatar');
  if (chat.avatar && chat.avatar.length > 5) {
    headerAvatar.innerHTML = `<img src="${chat.avatar}" style="width:100%; height:100%; object-fit:cover;">`;
    headerAvatar.style.backgroundColor = 'transparent';
  } else {
    headerAvatar.innerHTML = chat.avatar;
    headerAvatar.style.backgroundColor = chat.color;
  }

  const statusElement = document.getElementById('header-status');
  if (statusElement) {
    statusElement.style.display = 'block';
    if (chat.isTyping) {
      statusElement.textContent = 'digitando...';
      statusElement.classList.add('typing');
    } else {
      statusElement.textContent = chat.online !== false ? 'online' : 'visto por último hoje';
      statusElement.classList.remove('typing');
    }
  }

  chatWindow.classList.remove('fade-in-content');
  void chatWindow.offsetWidth;
  chatWindow.classList.add('fade-in-content');
  chatWindow.innerHTML = '';

  const emojisReacao = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

  chat.messages.filter(m => !m.deleted).forEach(msg => {
    const row = document.createElement('div');
    row.className = 'message-row';

    const replyHint = document.createElement('div');
    replyHint.className = 'swipe-reply-hint';
    replyHint.innerHTML = '↩️';

    const divMsg = document.createElement('div');
    divMsg.classList.add('message', msg.type);
    if (msg.reaction) divMsg.classList.add('has-reaction');
    divMsg.id = `msg-${msg.id}`;

    let tickHTML = '';
    if (msg.type === 'sent') {
      if (msg.status === 'read') tickHTML = `<span class="tick tick-read">${SVG_DOUBLE_TICK}</span>`;
      else if (msg.status === 'delivered') tickHTML = `<span class="tick">${SVG_DOUBLE_TICK}</span>`;
      else tickHTML = `<span class="tick">${SVG_SINGLE_TICK}</span>`;
    }

    const starHTML = msg.starred ? `<span class="star-tag" title="Favorita">★</span>` : '';
    const editedHTML = msg.edited ? `<span class="edited-tag">editada</span>` : '';
    const forwardedHTML = msg.forwarded ? `<div class="forwarded-tag">↪ Encaminhada</div>` : '';

    let quotedHTML = '';
    if (msg.replyTo) {
      quotedHTML = `
        <div class="quoted-msg" onclick="event.stopPropagation(); rolarParaMensagem(${msg.replyTo.id})">
          <span class="quoted-msg-author">${msg.replyTo.author}</span>
          <span class="quoted-msg-text">${msg.replyTo.text}</span>
        </div>
      `;
    }

    let contentHTML = '';
    let avatarPlayer = msg.type === 'sent' ? 'E' : chat.avatar;
    if (msg.type === 'sent' && myProfile.avatar) avatarPlayer = `<img src="${myProfile.avatar}" style="width:100%; height:100%; object-fit:cover;">`;
    else if (msg.type === 'received' && chat.avatar && chat.avatar.length > 5) avatarPlayer = `<img src="${chat.avatar}" style="width:100%; height:100%; object-fit:cover;">`;

    const timeBlockHTML = `<div class="message-time-block">${starHTML}${editedHTML}<span class="time">${msg.time}</span>${tickHTML}</div>`;

    if (msg.isImage) {
      contentHTML = `${forwardedHTML}${quotedHTML}<img src="${msg.text}" class="chat-media" alt="Imagem" onclick="abrirModalMedia('${msg.text}', 'image')"> ${timeBlockHTML}`;
      divMsg.classList.add('media-message');
    } else if (msg.isVideo) {
      contentHTML = `${forwardedHTML}${quotedHTML}<video src="${msg.text}" class="chat-media" onclick="abrirModalMedia('${msg.text}', 'video')"></video> <div class="video-overlay-icon">▶</div>${timeBlockHTML}`;
      divMsg.classList.add('media-message');
    } else if (msg.isAudio) {
      divMsg.classList.add('audio-message');
      const duracao = msg.audioDuration || 0;
      const displayTempoInicial = formatarSegundosParaTempo(duracao);
      contentHTML = `
        ${forwardedHTML}${quotedHTML}
        <div class="custom-audio-player">
          <audio src="${msg.text}" class="hidden-audio" preload="metadata"></audio>
          <div class="audio-avatar">${avatarPlayer}</div>
          <div class="audio-controls-wrapper">
            <div class="audio-top-row">
              <button class="play-btn" onclick="playCustomAudio(this)">▶</button>
              <div class="audio-progress">
                <div class="audio-progress-bar"></div>
                <input type="range" class="audio-seek-slider" min="0" max="100" value="0" step="0.1" oninput="arrastarAudio(this)" onchange="arrastarAudio(this)">
              </div>
              <button class="audio-speed-btn" onclick="alternarVelocidadeAudio(this)">1x</button>
            </div>
            <div class="audio-bottom-row">
              <span class="audio-timer-display" data-duration="${duracao}">${displayTempoInicial}</span>
              ${timeBlockHTML}
            </div>
          </div>
        </div>`;
    } else if (msg.isDoc) {
      contentHTML = `
        ${forwardedHTML}${quotedHTML}
        <div class="doc-card" onclick="baixarDocumento('${msg.text}', '${msg.fileName || 'documento'}')">
          <span class="doc-icon">📄</span>
          <div class="doc-info">
            <span class="doc-name">${msg.fileName || 'Documento'}</span>
            <span class="doc-meta">${msg.fileSize || 'Arquivo'} • Clique para abrir</span>
          </div>
        </div>
        ${timeBlockHTML}
      `;
    } else if (msg.isLocation) {
      contentHTML = `
        ${forwardedHTML}${quotedHTML}
        <a class="loc-card" href="${msg.mapUrl || 'https://maps.google.com'}" target="_blank" rel="noopener">
          <div class="loc-map-preview">📍</div>
          <div class="loc-info">
            <div>Localização Atual</div>
            <div class="loc-sub">${msg.text}</div>
          </div>
        </a>
        ${timeBlockHTML}
      `;
    } else {
      contentHTML = `${forwardedHTML}${quotedHTML}<span class="text">${msg.text}</span>${timeBlockHTML}`;
    }

    const reactionPillHTML = msg.reaction
      ? `<div class="msg-reaction-pill" onclick="event.stopPropagation(); reagirMensagem(${msg.id}, '${msg.reaction}')" title="Clique para remover reação">${msg.reaction}</div>`
      : '';

    const reactionRowHTML = `<div class="reaction-picker-row">${emojisReacao.map(em => `<span class="reaction-option" onclick="event.stopPropagation(); reagirMensagem(${msg.id}, '${em}')">${em}</span>`).join('')}</div>`;
    const isTextSent = msg.type === 'sent' && !msg.isImage && !msg.isVideo && !msg.isAudio && !msg.isDoc && !msg.isLocation;

    divMsg.innerHTML = `
      ${contentHTML}
      ${reactionPillHTML}
      <button class="msg-options-btn" onclick="event.stopPropagation(); toggleMenu(event, 'menu-${msg.id}')">▼</button>
      <div id="menu-${msg.id}" class="msg-dropdown">
        ${reactionRowHTML}
        <div class="msg-dropdown-item" onclick="event.stopPropagation(); iniciarReply(${msg.id})">↩️ Responder</div>
        <div class="msg-dropdown-item" onclick="event.stopPropagation(); alternarFavorita(${msg.id})">${msg.starred ? '⭐ Desfavoritar' : '⭐ Favoritar'}</div>
        <div class="msg-dropdown-item" onclick="event.stopPropagation(); abrirModalEncaminhar(${msg.id})">↪️ Encaminhar</div>
        ${isTextSent ? `<div class="msg-dropdown-item" onclick="event.stopPropagation(); iniciarEdicaoMensagem(${msg.id})">✎ Editar mensagem</div>` : ''}
        <div class="msg-dropdown-item" onclick="event.stopPropagation(); entrarModoSelecao(${msg.id})">☑️ Selecionar</div>
        <div class="msg-dropdown-item" style="color: #f15c6d;" onclick="event.stopPropagation(); solicitarApagarUm(${msg.id})">🗑️ Apagar mensagem</div>
      </div>
    `;

    /* GESTOS NA MENSAGEM: SWIPE DIREITA -> RESPONDER | LONG PRESS -> BOTTOM SHEET */
    let mStartX = 0, mStartY = 0, mDeltaX = 0, mAxis = null;
    let longPressTimer = null, longPressFired = false, vibratedReply = false;

    divMsg.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || e.target.closest('.audio-seek-slider')) return;
      mStartX = e.touches[0].clientX;
      mStartY = e.touches[0].clientY;
      mDeltaX = 0;
      mAxis = null;
      longPressFired = false;
      vibratedReply = false;
      divMsg.style.transition = 'none';

      if (!isSelectionMode) {
        longPressTimer = setTimeout(() => {
          longPressFired = true;
          divMsg.classList.add('long-pressing');
          vibrar(22);
          abrirActionSheetMensagem(msg.id);
          setTimeout(() => divMsg.classList.remove('long-pressing'), 220);
        }, 420);
      }
    }, { passive: true });

    divMsg.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - mStartX;
      const dy = e.touches[0].clientY - mStartY;

      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
      }

      if (isSelectionMode || mStartX < 28) return; // Borda esquerda reservada para Edge Back

      if (!mAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        mAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }

      if (mAxis === 'x' && dx > 0) {
        e.stopPropagation();
        mDeltaX = Math.min(82, dx * 0.85);
        divMsg.style.transform = `translateX(${mDeltaX}px)`;
        replyHint.style.opacity = Math.min(1, mDeltaX / 45);
        replyHint.style.left = `${Math.min(14, mDeltaX - 36)}px`;
        if (mDeltaX >= 48) {
          replyHint.classList.add('ready');
          if (!vibratedReply) {
            vibrar(14);
            vibratedReply = true;
          }
        } else {
          replyHint.classList.remove('ready');
        }
      }
    }, { passive: true });

    divMsg.addEventListener('touchend', () => {
      if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
      divMsg.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
      divMsg.style.transform = 'translateX(0)';
      replyHint.style.opacity = 0;
      replyHint.classList.remove('ready');

      if (mDeltaX >= 48 && !isSelectionMode) {
        iniciarReply(msg.id);
      }
      mAxis = null;
      mDeltaX = 0;
    });

    divMsg.addEventListener('contextmenu', (e) => {
      if (!isSelectionMode) {
        e.preventDefault();
        vibrar(15);
        abrirActionSheetMensagem(msg.id);
      }
    });

    divMsg.addEventListener('dblclick', (e) => {
      if (!isSelectionMode) {
        e.stopPropagation();
        iniciarReply(msg.id);
      }
    });

    divMsg.addEventListener('click', (e) => {
      if (longPressFired) {
        e.preventDefault();
        e.stopPropagation();
        longPressFired = false;
        return;
      }
      if (isSelectionMode) {
        e.preventDefault();
        e.stopPropagation();
        toggleMensagemSelecionada(msg.id, divMsg);
      }
    });

    row.appendChild(replyHint);
    row.appendChild(divMsg);
    chatWindow.appendChild(row);
  });

  atualizarSidebar();

  if (highlightMsgId) {
    setTimeout(() => rolarParaMensagem(highlightMsgId), 80);
  } else {
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }
  verificarBotaoDescer();
}

function rolarParaMensagem(msgId) {
  const el = document.getElementById(`msg-${msgId}`);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.remove('highlight-pulse');
  void el.offsetWidth;
  el.classList.add('highlight-pulse');
}

/* BOTTOM SHEET NATIVO PARA AÇÕES DA MENSAGEM (LONG PRESS) */
function abrirActionSheetMensagem(msgId) {
  fecharMenus();
  const msg = chatsData[activeChatId].messages.find(m => m.id === msgId);
  if (!msg) return;

  const backdrop = document.getElementById('msg-action-sheet-backdrop');
  const reactionRow = document.getElementById('sheet-reaction-row');
  const actionList = document.getElementById('sheet-action-list');
  if (!backdrop || !reactionRow || !actionList) return;

  const emojisReacao = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
  reactionRow.innerHTML = emojisReacao.map(em => `
    <button class="sheet-reaction-btn" onclick="reagirMensagem(${msgId}, '${em}'); fecharActionSheetMensagem();">${em}</button>
  `).join('');

  const isText = !msg.isImage && !msg.isVideo && !msg.isAudio && !msg.isDoc && !msg.isLocation;
  const isTextSent = msg.type === 'sent' && isText;

  let actionsHTML = `
    <div class="sheet-action-item" onclick="fecharActionSheetMensagem(); iniciarReply(${msgId});">↩️ <span>Responder</span></div>
    <div class="sheet-action-item" onclick="fecharActionSheetMensagem(); alternarFavorita(${msgId});">${msg.starred ? '⭐ <span>Remover dos favoritos</span>' : '⭐ <span>Favoritar mensagem</span>'}</div>
    <div class="sheet-action-item" onclick="fecharActionSheetMensagem(); abrirModalEncaminhar(${msgId});">↪️ <span>Encaminhar</span></div>
  `;
  if (isText) {
    actionsHTML += `<div class="sheet-action-item" onclick="fecharActionSheetMensagem(); copiarTextoMensagem(${msgId});">📋 <span>Copiar texto</span></div>`;
  }
  if (isTextSent) {
    actionsHTML += `<div class="sheet-action-item" onclick="fecharActionSheetMensagem(); iniciarEdicaoMensagem(${msgId});">✎ <span>Editar mensagem</span></div>`;
  }
  actionsHTML += `
    <div class="sheet-action-item" onclick="fecharActionSheetMensagem(); entrarModoSelecao(${msgId});">☑️ <span>Selecionar várias</span></div>
    <div class="sheet-action-item danger" onclick="fecharActionSheetMensagem(); solicitarApagarUm(${msgId});">🗑️ <span>Apagar mensagem</span></div>
  `;
  actionList.innerHTML = actionsHTML;

  backdrop.style.display = 'flex';
  setTimeout(() => backdrop.classList.add('show'), 10);
}

function fecharActionSheetMensagem() {
  const backdrop = document.getElementById('msg-action-sheet-backdrop');
  if (!backdrop) return;
  backdrop.classList.remove('show');
  setTimeout(() => { backdrop.style.display = 'none'; }, 220);
}

function copiarTextoMensagem(msgId) {
  const msg = chatsData[activeChatId].messages.find(m => m.id === msgId);
  if (!msg || !msg.text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(msg.text).then(() => {
      mostrarAviso("Copiado", "Mensagem copiada para a área de transferência.");
    }).catch(() => {});
  }
}

/* REAÇÕES, RESPOSTAS (REPLY), EDIÇÃO, FAVORITAS E ENCAMINHAMENTO */
function reagirMensagem(msgId, emoji) {
  fecharMenus();
  vibrar(10);
  const msg = chatsData[activeChatId].messages.find(m => m.id === msgId);
  if (!msg) return;
  msg.reaction = msg.reaction === emoji ? null : emoji;
  salvarDados();
  abrirConversa(activeChatId);
}

function iniciarReply(msgId) {
  fecharMenus();
  editingMsgId = null;
  const msg = chatsData[activeChatId].messages.find(m => m.id === msgId);
  if (!msg) return;
  const authorName = msg.type === 'sent' ? 'Você' : chatsData[activeChatId].name;
  const textoResumo = resumoMensagemTexto(msg);
  replyingToMsg = { id: msg.id, author: authorName, text: textoResumo };

  const bar = document.getElementById('reply-preview-bar');
  document.getElementById('reply-preview-author').textContent = authorName;
  document.getElementById('reply-preview-text').textContent = textoResumo;
  if (bar) bar.style.display = 'flex';
  document.getElementById('message-input').focus();
}

function iniciarEdicaoMensagem(msgId) {
  fecharMenus();
  replyingToMsg = null;
  const msg = chatsData[activeChatId].messages.find(m => m.id === msgId);
  if (!msg) return;
  editingMsgId = msgId;

  const bar = document.getElementById('reply-preview-bar');
  document.getElementById('reply-preview-author').textContent = '✎ Editando mensagem';
  document.getElementById('reply-preview-text').textContent = msg.text;
  if (bar) bar.style.display = 'flex';

  const input = document.getElementById('message-input');
  input.value = msg.text;
  input.focus();
  input.dispatchEvent(new Event('input'));
}

function cancelarReplyOuEdicao() {
  replyingToMsg = null;
  if (editingMsgId !== null) {
    editingMsgId = null;
    const input = document.getElementById('message-input');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input'));
    }
  }
  const bar = document.getElementById('reply-preview-bar');
  if (bar) bar.style.display = 'none';
}

function alternarFavorita(msgId) {
  fecharMenus();
  vibrar(10);
  const msg = chatsData[activeChatId].messages.find(m => m.id === msgId);
  if (!msg) return;
  msg.starred = !msg.starred;
  salvarDados();
  abrirConversa(activeChatId);
}

function favoritarMensagensSelecionadas() {
  vibrar(10);
  selectedMsgIds.forEach(id => {
    const msg = chatsData[activeChatId].messages.find(m => m.id === id);
    if (msg) msg.starred = !msg.starred;
  });
  salvarDados();
  sairModoSelecao();
  abrirConversa(activeChatId);
}

function abrirFavoritas() {
  const drawer = document.getElementById('starred-drawer');
  const list = document.getElementById('starred-list');
  if (!drawer || !list) return;
  list.innerHTML = '';
  let total = 0;

  for (const cId in chatsData) {
    const c = chatsData[cId];
    c.messages.filter(m => !m.deleted && m.starred).forEach(m => {
      total++;
      const item = document.createElement('div');
      item.className = 'chat-item';
      const autor = m.type === 'sent' ? 'Você' : c.name;
      item.innerHTML = `
        <div class="avatar" style="background-color: ${c.color}">${c.avatar}</div>
        <div class="chat-item-info">
          <div class="chat-item-top">
            <span class="chat-item-name">${autor} ▸ ${c.name}</span>
            <span class="chat-item-time">★ ${m.time}</span>
          </div>
          <div class="chat-item-bottom">
            <span class="chat-item-last-msg">${resumoMensagemTexto(m)}</span>
          </div>
        </div>
      `;
      item.onclick = () => {
        fecharFavoritas();
        abrirConversa(cId, m.id);
        if (window.innerWidth <= 768) {
          document.getElementById('sidebar-wrapper').classList.add('hide-mobile');
          history.pushState({ view: 'chat', chatId: cId }, '');
        }
      };
      list.appendChild(item);
    });
  }

  if (total === 0) {
    list.innerHTML = `<div style="padding: 40px 20px; text-align: center; color: var(--text-secondary);">Nenhuma mensagem favorita ainda. Segure qualquer mensagem para favoritar ⭐</div>`;
  }
  drawer.classList.add('open');
  history.pushState({ drawer: 'starred' }, '');
}

function fecharFavoritas() {
  const drawer = document.getElementById('starred-drawer');
  if (drawer) drawer.classList.remove('open');
}

function abrirModalEncaminhar(msgId) {
  fecharMenus();
  forwardingMsgId = msgId;
  const modal = document.getElementById('forward-modal');
  const list = document.getElementById('forward-contact-list');
  if (!modal || !list) return;
  list.innerHTML = '';

  for (const cId in chatsData) {
    const c = chatsData[cId];
    const row = document.createElement('div');
    row.className = 'forward-item';
    row.innerHTML = `
      <div class="avatar" style="background-color: ${c.color}">${c.avatar}</div>
      <div style="flex:1;">
        <div style="color: var(--text-primary); font-weight: 500;">${c.name}</div>
        <div style="color: var(--text-secondary); font-size: 12px;">${c.recado}</div>
      </div>
    `;
    row.onclick = () => confirmarEncaminhamento(cId);
    list.appendChild(row);
  }

  modal.style.display = 'flex';
  setTimeout(() => modal.classList.add('show'), 10);
}

function fecharModalEncaminhar() {
  const modal = document.getElementById('forward-modal');
  if (!modal) return;
  modal.classList.remove('show');
  setTimeout(() => modal.style.display = 'none', 250);
}

function confirmarEncaminhamento(targetChatId) {
  const msgOrig = chatsData[activeChatId].messages.find(m => m.id === forwardingMsgId);
  fecharModalEncaminhar();
  if (!msgOrig) return;

  activeChatId = targetChatId;
  const novaMsg = Object.assign({}, msgOrig, {
    id: Date.now(),
    time: formatarHora(),
    type: 'sent',
    status: 'sent',
    forwarded: true,
    replyTo: null,
    reaction: null
  });
  processarEnvioMensagem(novaMsg);
}

/* BUSCA DENTRO DO CHAT */
function alternarBuscaNoChat() {
  const bar = document.getElementById('chat-search-bar');
  const input = document.getElementById('chat-search-input');
  if (!bar) return;
  if (bar.style.display === 'none') {
    bar.style.display = 'flex';
    if (input) {
      input.value = '';
      input.focus();
    }
    filtrarMensagensNoChat('');
  } else {
    bar.style.display = 'none';
    filtrarMensagensNoChat('');
  }
}

function filtrarMensagensNoChat(termo) {
  const q = (termo || '').trim().toLowerCase();
  const countEl = document.getElementById('chat-search-count');
  let encontrados = 0;

  document.querySelectorAll('#chat-window .message-row').forEach(row => {
    if (!q) {
      row.style.display = 'flex';
      return;
    }
    const texto = row.innerText.toLowerCase();
    if (texto.includes(q)) {
      row.style.display = 'flex';
      encontrados++;
    } else {
      row.style.display = 'none';
    }
  });

  if (countEl) {
    countEl.textContent = q ? `${encontrados} encontrada(s)` : '';
  }
}

const btnScrollBottom = document.getElementById('btn-scroll-bottom');
if (btnScrollBottom) chatWindow.onscroll = verificarBotaoDescer;
function verificarBotaoDescer() {
  if (btnScrollBottom && chatWindow.scrollHeight - chatWindow.scrollTop > chatWindow.clientHeight + 150) {
    btnScrollBottom.style.display = 'flex';
  } else if (btnScrollBottom) {
    btnScrollBottom.style.display = 'none';
  }
}
function scrollToBottom() { chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: 'smooth' }); }

/* PLAYER DE ÁUDIO COM VELOCIDADE 1x / 1.5x / 2x */
function alternarVelocidadeAudio(btn) {
  vibrar(8);
  const player = btn.closest('.custom-audio-player');
  const audio = player.querySelector('.hidden-audio');
  const velocidades = [1, 1.5, 2];
  const atual = audio.playbackRate || 1;
  const prox = velocidades[(velocidades.indexOf(atual) + 1) % velocidades.length];
  audio.playbackRate = prox;
  btn.textContent = `${prox}x`;
}

function playCustomAudio(btn) {
  if (isSelectionMode) return;
  const player = btn.closest('.custom-audio-player');
  const audio = player.querySelector('.hidden-audio');
  const pb = player.querySelector('.audio-progress-bar');
  const slider = player.querySelector('.audio-seek-slider');
  const timerDisplay = player.querySelector('.audio-timer-display');

  let duration = parseFloat(timerDisplay.dataset.duration) || 0;
  if (duration <= 0.1) duration = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 1;

  document.querySelectorAll('audio.hidden-audio').forEach(a => {
    if (a !== audio) {
      a.pause();
      a.parentElement.querySelector('.play-btn').textContent = '▶';
      if (a.uiInterval) clearInterval(a.uiInterval);
    }
  });

  if (audio.paused) {
    audio.play().then(() => {
      btn.textContent = '⏸';
      if (audio.uiInterval) clearInterval(audio.uiInterval);
      audio.uiInterval = setInterval(() => {
        if (duration > 0) {
          let percent = (audio.currentTime / duration) * 100;
          if (percent >= 100) percent = 100;
          pb.style.width = percent + '%';
          slider.value = percent;
          timerDisplay.textContent = formatarSegundosParaTempo(audio.currentTime);

          if (audio.ended || audio.currentTime >= duration - 0.05 || percent >= 100) {
            audio.pause();
            audio.currentTime = 0;
            clearInterval(audio.uiInterval);
            btn.textContent = '▶';
            pb.style.width = '0%';
            slider.value = 0;
            timerDisplay.textContent = formatarSegundosParaTempo(duration);
          }
        }
      }, 50);
    }).catch(err => { console.error("Erro no player:", err); });
  } else {
    audio.pause();
    btn.textContent = '▶';
    if (audio.uiInterval) clearInterval(audio.uiInterval);
  }
}

function arrastarAudio(slider) {
  const player = slider.closest('.custom-audio-player');
  const audio = player.querySelector('.hidden-audio');
  const pb = player.querySelector('.audio-progress-bar');
  const timerDisplay = player.querySelector('.audio-timer-display');
  let duration = parseFloat(timerDisplay.dataset.duration) || 0;
  if (duration <= 0.1 && isFinite(audio.duration)) duration = audio.duration;
  if (duration > 0) {
    const newTime = (slider.value / 100) * duration;
    audio.currentTime = newTime;
    pb.style.width = slider.value + '%';
    timerDisplay.textContent = formatarSegundosParaTempo(newTime);
  }
}

let isSelectionMode = false;
let selectedMsgIds = new Set();
let backupMensagensApagadas = [];
let undoTimeout = null;
const chatHeaderNormal = document.getElementById('chat-header');
const selectionHeader = document.getElementById('selection-header');
const selectionCountText = document.getElementById('selection-count');
const snackbar = document.getElementById('undo-snackbar');

function entrarModoSelecao(idInicial) {
  fecharMenus();
  isSelectionMode = true;
  selectedMsgIds.clear();
  if (chatHeaderNormal) chatHeaderNormal.style.display = 'none';
  if (selectionHeader) selectionHeader.classList.add('show');
  chatWindow.classList.add('selection-mode-active');
  const elemento = document.getElementById(`msg-${idInicial}`);
  if (elemento) toggleMensagemSelecionada(idInicial, elemento);
}

function sairModoSelecao() {
  isSelectionMode = false;
  selectedMsgIds.clear();
  if (chatHeaderNormal) chatHeaderNormal.style.display = 'flex';
  if (selectionHeader) selectionHeader.classList.remove('show');
  chatWindow.classList.remove('selection-mode-active');
  document.querySelectorAll('.message.selected').forEach(el => el.classList.remove('selected'));
}

function toggleMensagemSelecionada(id, elementoDOM) {
  vibrar(8);
  if (selectedMsgIds.has(id)) {
    selectedMsgIds.delete(id);
    elementoDOM.classList.remove('selected');
  } else {
    selectedMsgIds.add(id);
    elementoDOM.classList.add('selected');
  }
  if (selectedMsgIds.size === 0) {
    sairModoSelecao();
  } else if (selectionCountText) {
    selectionCountText.textContent = `${selectedMsgIds.size} selecionada(s)`;
  }
}

function solicitarApagarUm(id) { fecharMenus(); processarExclusao([id]); }
function apagarMensagensSelecionadas() { processarExclusao(Array.from(selectedMsgIds)); sairModoSelecao(); }

function processarExclusao(arrayIds) {
  vibrar(14);
  backupMensagensApagadas = [];
  arrayIds.forEach(id => {
    const msgIndex = chatsData[activeChatId].messages.findIndex(m => m.id === id);
    if (msgIndex !== -1) {
      chatsData[activeChatId].messages[msgIndex].deleted = true;
      backupMensagensApagadas.push({ id: id, chatId: activeChatId });
    }
  });
  salvarDados();
  abrirConversa(activeChatId);
  if (snackbar) snackbar.classList.add('show');
  if (undoTimeout) clearTimeout(undoTimeout);
  undoTimeout = setTimeout(() => {
    if (snackbar) snackbar.classList.remove('show');
    backupMensagensApagadas.forEach(backup => {
      if (chatsData[backup.chatId]) {
        chatsData[backup.chatId].messages = chatsData[backup.chatId].messages.filter(m => !m.deleted);
      }
    });
    salvarDados();
    backupMensagensApagadas = [];
  }, 5000);
}

const btnUndo = document.getElementById('btn-undo');
if (btnUndo) {
  btnUndo.addEventListener('click', () => {
    if (backupMensagensApagadas.length > 0) {
      backupMensagensApagadas.forEach(backup => {
        const msgIndex = chatsData[backup.chatId].messages.findIndex(m => m.id === backup.id);
        if (msgIndex !== -1) chatsData[backup.chatId].messages[msgIndex].deleted = false;
      });
      salvarDados();
      abrirConversa(activeChatId);
      if (snackbar) snackbar.classList.remove('show');
      clearTimeout(undoTimeout);
      backupMensagensApagadas = [];
    }
  });
}

function toggleMenu(e, id) {
  e.stopPropagation();
  fecharMenus();
  const m = document.getElementById(id);
  if (m) m.classList.add('show');
}
function fecharMenus() { document.querySelectorAll('.msg-dropdown').forEach(m => m.classList.remove('show')); }

const messageInput = document.getElementById('message-input');
const btnActionMain = document.getElementById('btn-action-main');
const btnAttachMenu = document.getElementById('btn-attach-menu');
const attachMenu = document.getElementById('attach-menu');
const fileInput = document.getElementById('file-input');
const docInput = document.getElementById('doc-input');
const emojiPicker = document.getElementById('emoji-picker');
const btnEmoji = document.getElementById('btn-emoji');

if (btnAttachMenu && attachMenu) {
  btnAttachMenu.onclick = (e) => {
    e.stopPropagation();
    attachMenu.classList.toggle('show');
    if (emojiPicker) emojiPicker.classList.remove('show');
  };
}

if (emojiPicker && btnEmoji && messageInput) {
  const listaEmojis = ['😀', '😂', '🥰', '😎', '🤔', '👍', '🙏', '🔥', '🎉', '❤️', '👀', '✨', '🤣', '🙌', '💡', '✅', '❌', '💯', '🚀', '🥳', '🤩', '👏', '💪', '🌟'];
  listaEmojis.forEach(e => {
    const span = document.createElement('span');
    span.className = 'emoji-item';
    span.textContent = e;
    span.onclick = () => {
      messageInput.value += e;
      messageInput.focus();
      messageInput.dispatchEvent(new Event('input'));
    };
    emojiPicker.appendChild(span);
  });
  btnEmoji.onclick = (e) => {
    e.stopPropagation();
    emojiPicker.classList.toggle('show');
    if (attachMenu) attachMenu.classList.remove('show');
  };
}

document.addEventListener('click', (e) => {
  if (emojiPicker && btnEmoji && !emojiPicker.contains(e.target) && !btnEmoji.contains(e.target)) emojiPicker.classList.remove('show');
  if (attachMenu && btnAttachMenu && !attachMenu.contains(e.target) && !btnAttachMenu.contains(e.target)) attachMenu.classList.remove('show');
});

function formatarHora() {
  const a = new Date();
  return a.getHours().toString().padStart(2, '0') + ':' + a.getMinutes().toString().padStart(2, '0');
}

let lastTouchMicTs = 0;

function atualizarBotaoAcaoPrincipal() {
  if (!messageInput || !btnActionMain) return;
  if (messageInput.value.trim() !== '') {
    btnActionMain.innerHTML = SVG_SEND;
    btnActionMain.onclick = sendMessage;
  } else {
    btnActionMain.innerHTML = SVG_MIC;
    btnActionMain.onclick = (e) => {
      if ((e && e.pointerType === 'touch') || Date.now() - lastTouchMicTs < 500) return;
      iniciarGravacao(true);
    };
  }
}

if (messageInput && btnActionMain) {
  messageInput.addEventListener('input', atualizarBotaoAcaoPrincipal);
  messageInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
}

function processarEnvioMensagem(objMensagem) {
  const targetChatId = activeChatId;
  if (replyingToMsg) {
    objMensagem.replyTo = replyingToMsg;
    cancelarReplyOuEdicao();
  }
  chatsData[targetChatId].messages.push(objMensagem);
  salvarDados();
  abrirConversa(targetChatId);
  playSound('sent');
  vibrar(8);

  setTimeout(() => {
    if (!chatsData[targetChatId]) return;
    const msgIndex = chatsData[targetChatId].messages.findIndex(m => m.id === objMensagem.id);
    if (msgIndex !== -1) {
      chatsData[targetChatId].messages[msgIndex].status = 'delivered';
      salvarDados();
      if (activeChatId === targetChatId) abrirConversa(targetChatId);
    }
  }, 900);

  setTimeout(() => {
    if (!chatsData[targetChatId]) return;
    const msgIndex = chatsData[targetChatId].messages.findIndex(m => m.id === objMensagem.id);
    if (msgIndex !== -1) {
      chatsData[targetChatId].messages[msgIndex].status = 'read';
      salvarDados();
      if (activeChatId === targetChatId) abrirConversa(targetChatId);
    }
  }, 2000);

  if (myProfile.autoReply !== false) {
    dispararAutoResposta(targetChatId, objMensagem);
  }
}

function dispararAutoResposta(chatId, msgEnviada) {
  setTimeout(() => {
    if (!chatsData[chatId]) return;
    chatsData[chatId].isTyping = true;
    if (activeChatId === chatId) abrirConversa(chatId);
    else atualizarSidebar();

    setTimeout(() => {
      if (!chatsData[chatId]) return;
      chatsData[chatId].isTyping = false;
      const resposta = gerarTextoAutoResposta(msgEnviada);
      chatsData[chatId].messages.push({
        id: Date.now(),
        text: resposta,
        time: formatarHora(),
        type: 'received',
        isImage: false,
        isVideo: false,
        isAudio: false,
        deleted: false,
        audioDuration: 0
      });
      if (activeChatId !== chatId) {
        chatsData[chatId].unread = (chatsData[chatId].unread || 0) + 1;
      }
      salvarDados();
      if (activeChatId === chatId) abrirConversa(chatId);
      else atualizarSidebar();
      showNotification(chatsData[chatId].name, resposta, chatId);
    }, 2200);
  }, 1500);
}

function gerarTextoAutoResposta(msg) {
  if (msg.isAudio) return "Acabei de ouvir seu áudio! Muito bom 🎤👏";
  if (msg.isImage) return "Que foto incrível! Adorei 📸✨";
  if (msg.isVideo) return "Vídeo recebido! Já estou assistindo 🎥";
  if (msg.isDoc) return `Recebi o documento "${msg.fileName}", obrigado! 📄✅`;
  if (msg.isLocation) return "Localização recebida! Já estou a caminho 📍🚗";

  const t = (msg.text || '').toLowerCase();
  if (t.includes('oi') || t.includes('olá') || t.includes('ola') || t.includes('bom dia') || t.includes('boa tarde') || t.includes('boa noite')) {
    return "Olá! Tudo ótimo por aqui, e com você? 😊";
  }
  if (t.includes('?')) {
    return "Com certeza! Pode contar comigo nessa 👍🚀";
  }
  const respostas = [
    "Show de bola! Os gestos no celular ficaram super fluidos 🔥",
    "Perfeito, combinado então! ✅",
    "Caramba, muito legal isso! Me avisa qualquer novidade 🙌",
    "Recebido! Daqui a pouco te mando mais detalhes 😉"
  ];
  return respostas[Math.floor(Math.random() * respostas.length)];
}

function sendMessage() {
  const text = messageInput.value.trim();
  if (text === '') return;

  if (editingMsgId !== null) {
    const msg = chatsData[activeChatId].messages.find(m => m.id === editingMsgId);
    if (msg) {
      msg.text = text;
      msg.edited = true;
      salvarDados();
    }
    cancelarReplyOuEdicao();
    abrirConversa(activeChatId);
    return;
  }

  processarEnvioMensagem({
    id: Date.now(),
    text: text,
    time: formatarHora(),
    type: 'sent',
    isImage: false,
    isVideo: false,
    isAudio: false,
    deleted: false,
    status: 'sent',
    audioDuration: 0
  });
  messageInput.value = '';
  atualizarBotaoAcaoPrincipal();
  if (emojiPicker) emojiPicker.classList.remove('show');
  if (attachMenu) attachMenu.classList.remove('show');
}

/* ENVIO DE FOTOS, VÍDEOS, DOCUMENTOS E LOCALIZAÇÃO */
if (fileInput) {
  fileInput.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) { mostrarAviso("Arquivo grande", "Limite de 2.5 MB."); fileInput.value = ''; return; }
    const isVideoFile = file.type.startsWith('video/');
    const reader = new FileReader();
    reader.onload = function (evt) {
      processarEnvioMensagem({
        id: Date.now(),
        text: evt.target.result,
        time: formatarHora(),
        type: 'sent',
        isImage: !isVideoFile,
        isVideo: isVideoFile,
        isAudio: false,
        deleted: false,
        status: 'sent',
        audioDuration: 0
      });
    };
    reader.readAsDataURL(file);
    fileInput.value = '';
    if (attachMenu) attachMenu.classList.remove('show');
  });
}

if (docInput) {
  docInput.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { mostrarAviso("Arquivo grande", "Limite de 3 MB para documentos."); docInput.value = ''; return; }
    const tamanhoKB = Math.max(1, Math.round(file.size / 1024)) + ' KB';
    const reader = new FileReader();
    reader.onload = function (evt) {
      processarEnvioMensagem({
        id: Date.now(),
        text: evt.target.result,
        fileName: file.name,
        fileSize: tamanhoKB,
        time: formatarHora(),
        type: 'sent',
        isDoc: true,
        deleted: false,
        status: 'sent'
      });
    };
    reader.readAsDataURL(file);
    docInput.value = '';
    if (attachMenu) attachMenu.classList.remove('show');
  });
}

function baixarDocumento(dataUrl, fileName) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName || 'documento';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function enviarLocalizacao() {
  if (attachMenu) attachMenu.classList.remove('show');
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        processarEnvioMensagem({
          id: Date.now(),
          text: `Lat: ${lat}, Lng: ${lng}`,
          mapUrl: `https://www.google.com/maps?q=${lat},${lng}`,
          time: formatarHora(),
          type: 'sent',
          isLocation: true,
          deleted: false,
          status: 'sent'
        });
      },
      () => {
        processarEnvioMensagem({
          id: Date.now(),
          text: `São Paulo, SP • Tempo real`,
          mapUrl: `https://www.google.com/maps?q=-23.5505,-46.6333`,
          time: formatarHora(),
          type: 'sent',
          isLocation: true,
          deleted: false,
          status: 'sent'
        });
      },
      { timeout: 4000 }
    );
  }
}

/* CÂMERA COM TROCA FRONTAL / TRASEIRA */
const cameraModal = document.getElementById('camera-modal');
const cameraStream = document.getElementById('camera-stream');
const cameraCanvas = document.getElementById('camera-canvas');
const cameraPreview = document.getElementById('camera-preview');
const btnTakePhoto = document.getElementById('btn-take-photo');
const btnRetakePhoto = document.getElementById('btn-retake-photo');
const btnSendPhoto = document.getElementById('btn-send-photo');
let streamAtual = null;
let cameraFacingMode = 'environment';

async function iniciarCameraModal() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    mostrarAviso("Câmera indisponível", "Abra o app via HTTPS ou localhost para permitir a câmera.");
    return;
  }
  if (streamAtual) {
    streamAtual.getTracks().forEach(t => t.stop());
    streamAtual = null;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: cameraFacingMode } });
    streamAtual = stream;
    cameraStream.srcObject = stream;
    cameraModal.style.display = 'flex';
    setTimeout(() => cameraModal.classList.add('show'), 10);
    cameraStream.style.display = 'block';
    btnTakePhoto.style.display = 'block';
    cameraPreview.style.display = 'none';
    btnRetakePhoto.style.display = 'none';
    btnSendPhoto.style.display = 'none';
  } catch (err) {
    mostrarAviso("Câmera", "Permita o acesso à câmera nas configurações do navegador.");
  }
}

function alternarCameraFrontal() {
  vibrar(10);
  cameraFacingMode = cameraFacingMode === 'environment' ? 'user' : 'environment';
  iniciarCameraModal();
}

const btnOpenCamera = document.getElementById('btn-open-camera');
if (btnOpenCamera) {
  btnOpenCamera.onclick = () => {
    if (attachMenu) attachMenu.classList.remove('show');
    iniciarCameraModal();
  };
}

const btnCloseCamera = document.getElementById('btn-close-camera');
if (btnCloseCamera) {
  btnCloseCamera.onclick = () => {
    cameraModal.classList.remove('show');
    setTimeout(() => {
      cameraModal.style.display = 'none';
      if (streamAtual) {
        streamAtual.getTracks().forEach(track => track.stop());
        streamAtual = null;
      }
    }, 250);
  };
}
if (btnTakePhoto) {
  btnTakePhoto.onclick = () => {
    vibrar(18);
    cameraCanvas.width = cameraStream.videoWidth;
    cameraCanvas.height = cameraStream.videoHeight;
    cameraCanvas.getContext('2d').drawImage(cameraStream, 0, 0);
    cameraPreview.src = cameraCanvas.toDataURL('image/jpeg');
    cameraStream.style.display = 'none';
    btnTakePhoto.style.display = 'none';
    cameraPreview.style.display = 'block';
    btnRetakePhoto.style.display = 'block';
    btnSendPhoto.style.display = 'flex';
  };
}
if (btnRetakePhoto) {
  btnRetakePhoto.onclick = () => {
    cameraStream.style.display = 'block';
    btnTakePhoto.style.display = 'block';
    cameraPreview.style.display = 'none';
    btnRetakePhoto.style.display = 'none';
    btnSendPhoto.style.display = 'none';
  };
}
if (btnSendPhoto) {
  btnSendPhoto.onclick = () => {
    processarEnvioMensagem({
      id: Date.now(),
      text: cameraPreview.src,
      time: formatarHora(),
      type: 'sent',
      isImage: true,
      isVideo: false,
      isAudio: false,
      deleted: false,
      status: 'sent',
      audioDuration: 0
    });
    btnCloseCamera.onclick();
  };
}

/* GRAVAÇÃO DE ÁUDIO COM GESTOS (SEGURAR E DESLIZAR ⬅ CANCELA / ⬆ TRAVA) */
const recordingControls = document.getElementById('recording-controls');
const recordingTime = document.getElementById('recording-time');
const btnCancelMic = document.getElementById('btn-cancel-mic');
const micLockPill = document.getElementById('mic-lock-pill');

let mediaRecorder = null;
let audioChunks = [];
let recTimer = null;
let recSeconds = 0;
let gravarParaEnviar = true;
let isRequestingMic = false;
let recStartTime = 0;
let isMicLocked = false;
let micHoldStartX = 0, micHoldStartY = 0, micHoldTime = 0, micTouchActive = false;

async function iniciarGravacao(forceLocked = false) {
  if ((messageInput && messageInput.value.trim() !== '') || isRequestingMic) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    mostrarAviso("Microfone indisponível", "Use HTTPS ou localhost para gravar áudio.");
    return;
  }

  isRequestingMic = true;
  gravarParaEnviar = true;
  isMicLocked = forceLocked;

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    isRequestingMic = false;

    if (!gravarParaEnviar || (!micTouchActive && !isMicLocked)) {
      stream.getTracks().forEach(t => t.stop());
      resetMicUI();
      return;
    }
    if (recTimer) clearInterval(recTimer);

    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];
    recSeconds = 0;
    recStartTime = Date.now();
    vibrar(16);

    messageInput.style.display = 'none';
    if (btnAttachMenu) btnAttachMenu.style.display = 'none';
    if (btnEmoji) btnEmoji.style.display = 'none';
    document.querySelector('.footer-right').classList.add('recording-mode');
    btnActionMain.classList.add('recording-active');
    btnActionMain.innerHTML = SVG_SEND;
    if (recordingControls) recordingControls.classList.add('show');
    if (recordingTime) recordingTime.textContent = '00:00';
    if (micLockPill && !isMicLocked) micLockPill.classList.add('show');

    recTimer = setInterval(() => {
      recSeconds++;
      if (recordingTime) recordingTime.textContent = formatarSegundosParaTempo(recSeconds);
    }, 1000);

    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };

    mediaRecorder.onstop = () => {
      clearInterval(recTimer);
      recTimer = null;
      const finalDuration = (Date.now() - recStartTime) / 1000;
      resetMicUI();

      if (gravarParaEnviar && audioChunks.length > 0 && finalDuration > 0.35) {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = function (event) {
          processarEnvioMensagem({
            id: Date.now(),
            text: event.target.result,
            time: formatarHora(),
            type: 'sent',
            isImage: false,
            isVideo: false,
            isAudio: true,
            deleted: false,
            status: 'sent',
            audioDuration: finalDuration
          });
        };
        reader.readAsDataURL(audioBlob);
      }
      stream.getTracks().forEach(t => t.stop());
    };

    mediaRecorder.start();
    btnActionMain.onclick = function () {
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        gravarParaEnviar = true;
        mediaRecorder.stop();
      }
    };
  } catch (err) {
    isRequestingMic = false;
    resetMicUI();
    mostrarAviso("Microfone", "Permita o uso do microfone no navegador.");
  }
}

if (btnActionMain) {
  btnActionMain.addEventListener('touchstart', (e) => {
    if (messageInput && messageInput.value.trim() !== '') return;
    if (mediaRecorder && mediaRecorder.state === 'recording') return;
    e.preventDefault();
    lastTouchMicTs = Date.now();
    micTouchActive = true;
    micHoldStartX = e.touches[0].clientX;
    micHoldStartY = e.touches[0].clientY;
    micHoldTime = Date.now();
    iniciarGravacao(false);
  }, { passive: false });

  btnActionMain.addEventListener('touchmove', (e) => {
    if (!micTouchActive || isMicLocked) return;
    const dx = e.touches[0].clientX - micHoldStartX;
    const dy = e.touches[0].clientY - micHoldStartY;

    if (dx < -10 && dx > -85) {
      btnActionMain.style.transform = `translateX(${dx}px) scale(1.1)`;
    }
    if (dx <= -75) {
      micTouchActive = false;
      gravarParaEnviar = false;
      vibrar([15, 30, 15]);
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        audioChunks = [];
        mediaRecorder.stop();
      } else {
        resetMicUI();
      }
      return;
    }

    if (dy <= -60) {
      isMicLocked = true;
      vibrar(20);
      if (micLockPill) micLockPill.classList.add('locked');
      btnActionMain.style.transform = '';
      setTimeout(() => { if (micLockPill) micLockPill.classList.remove('show', 'locked'); }, 450);
    }
  }, { passive: true });

  btnActionMain.addEventListener('touchend', () => {
    if (!micTouchActive) return;
    lastTouchMicTs = Date.now();
    micTouchActive = false;
    btnActionMain.style.transform = '';
    const heldMs = Date.now() - micHoldTime;

    if (heldMs < 260) {
      // Toque rápido: entra no modo travado mãos-livres
      isMicLocked = true;
      if (micLockPill) micLockPill.classList.remove('show', 'locked');
      return;
    }

    if (!isMicLocked && mediaRecorder && mediaRecorder.state === 'recording') {
      gravarParaEnviar = true;
      mediaRecorder.stop();
    }
  });
}

if (btnCancelMic) {
  btnCancelMic.addEventListener('click', () => {
    gravarParaEnviar = false;
    vibrar([12, 20, 12]);
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      audioChunks = [];
      mediaRecorder.stop();
    } else {
      resetMicUI();
    }
  });
}

function resetMicUI() {
  isMicLocked = false;
  micTouchActive = false;
  if (micLockPill) micLockPill.classList.remove('show', 'locked');
  if (messageInput) messageInput.style.display = 'block';
  if (btnAttachMenu) btnAttachMenu.style.display = 'flex';
  if (btnEmoji) btnEmoji.style.display = 'flex';
  const footerRight = document.querySelector('.footer-right');
  if (footerRight) footerRight.classList.remove('recording-mode');
  if (btnActionMain) {
    btnActionMain.style.transform = '';
    btnActionMain.classList.remove('recording-active');
    atualizarBotaoAcaoPrincipal();
  }
  if (recordingControls) recordingControls.classList.remove('show');
}

/* CHAMADAS DE VOZ E VÍDEO + HISTÓRICO */
let callTimerInterval = null;
let callRingInterval = null;
let callSeconds = 0;
let callVideoStream = null;
let activeCallType = 'voice';

async function iniciarChamada(tipo, customChatId = null) {
  if (customChatId && chatsData[customChatId]) activeChatId = customChatId;
  activeCallType = tipo;
  const chat = chatsData[activeChatId];
  const modal = document.getElementById('call-modal');
  const avatarEl = document.getElementById('call-avatar');
  const nameEl = document.getElementById('call-name');
  const statusEl = document.getElementById('call-status');
  const videoPreview = document.getElementById('call-video-preview');

  if (!modal) return;
  vibrar(14);
  nameEl.textContent = chat.name;
  statusEl.textContent = tipo === 'video' ? 'Chamada de vídeo... Chamando' : 'Chamando...';
  avatarEl.style.backgroundColor = chat.color;
  avatarEl.innerHTML = (chat.avatar && chat.avatar.length > 5)
    ? `<img src="${chat.avatar}" style="width:100%; height:100%; object-fit:cover;">`
    : chat.avatar;

  if (tipo === 'video' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      callVideoStream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoPreview.srcObject = callVideoStream;
      videoPreview.style.display = 'block';
    } catch (e) {
      videoPreview.style.display = 'none';
    }
  } else if (videoPreview) {
    videoPreview.style.display = 'none';
  }

  modal.style.display = 'flex';
  setTimeout(() => modal.classList.add('show'), 10);

  playSound('ring');
  callRingInterval = setInterval(() => playSound('ring'), 2000);
  callSeconds = 0;

  setTimeout(() => {
    if (modal.style.display !== 'flex') return;
    clearInterval(callRingInterval);
    callRingInterval = null;
    statusEl.textContent = '00:00';
    callTimerInterval = setInterval(() => {
      callSeconds++;
      statusEl.textContent = formatarSegundosParaTempo(callSeconds);
    }, 1000);
  }, 3200);
}

function alternarMudoChamada() {
  vibrar(8);
  const btn = document.getElementById('btn-call-mute');
  if (btn) btn.classList.toggle('active');
}

function alternarVivaVoz() {
  vibrar(8);
  const btn = document.getElementById('btn-call-speaker');
  if (btn) btn.classList.toggle('active');
}

function encerrarChamada() {
  vibrar(12);
  const modal = document.getElementById('call-modal');
  if (callRingInterval) { clearInterval(callRingInterval); callRingInterval = null; }
  if (callTimerInterval) { clearInterval(callTimerInterval); callTimerInterval = null; }
  if (callVideoStream) {
    callVideoStream.getTracks().forEach(t => t.stop());
    callVideoStream = null;
  }
  if (modal) {
    modal.classList.remove('show');
    setTimeout(() => modal.style.display = 'none', 250);
  }
  const chat = chatsData[activeChatId];
  const icone = activeCallType === 'video' ? '📹' : '📞';
  const durStr = callSeconds > 0 ? formatarSegundosParaTempo(callSeconds) : 'Cancelada';
  const textoDuracao = callSeconds > 0
    ? `${icone} Chamada de ${activeCallType === 'video' ? 'vídeo' : 'voz'} (${durStr})`
    : `${icone} Chamada de ${activeCallType === 'video' ? 'vídeo' : 'voz'} cancelada`;

  callsHistory.unshift({
    id: Date.now(),
    chatId: activeChatId,
    name: chat.name,
    avatar: chat.avatar,
    color: chat.color,
    type: activeCallType,
    direction: 'outgoing',
    time: `Hoje, ${formatarHora()}`,
    duration: durStr
  });

  chat.messages.push({
    id: Date.now(),
    text: textoDuracao,
    time: formatarHora(),
    type: 'sent',
    status: 'read',
    deleted: false
  });
  salvarDados();
  abrirConversa(activeChatId);
  renderizarListaChamadas();
}

/* GAVETA DE CHAMADAS RECENTES */
const callsDrawer = document.getElementById('calls-drawer');
function abrirGavetaChamadas(pushHist = true) {
  if (!callsDrawer) return;
  renderizarListaChamadas();
  callsDrawer.classList.add('open');
  if (pushHist) history.pushState({ drawer: 'calls' }, '');
}
function fecharGavetaChamadas() {
  if (callsDrawer) callsDrawer.classList.remove('open');
  if (activeMobileTab === 'calls') sincronizarAbaAtivaUI('chats');
}
function renderizarListaChamadas() {
  const list = document.getElementById('calls-drawer-list');
  if (!list) return;
  list.innerHTML = '';
  if (!callsHistory || callsHistory.length === 0) {
    list.innerHTML = `<div style="padding: 40px 20px; text-align: center; color: var(--text-secondary);">Nenhuma chamada recente.<br><br>Toque em 📞 ou 📹 dentro de qualquer conversa para ligar.</div>`;
    return;
  }
  callsHistory.forEach(c => {
    const item = document.createElement('div');
    item.className = 'chat-item';
    let av = c.avatar || c.name.charAt(0);
    if (av.length > 5) av = `<img src="${av}" style="width:100%; height:100%; object-fit:cover;">`;
    const seta = c.direction === 'incoming' ? '↙️' : '↗️';
    const iconeTipo = c.type === 'video' ? '📹' : '📞';
    item.innerHTML = `
      <div class="avatar" style="background-color: ${c.color || '#00a884'}">${av}</div>
      <div class="chat-item-info">
        <div class="chat-item-top">
          <span class="chat-item-name">${c.name}</span>
          <span class="chat-item-time">${c.duration}</span>
        </div>
        <div class="chat-item-bottom">
          <span class="chat-item-last-msg">${seta} ${c.time}</span>
        </div>
      </div>
      <button class="btn-icon" style="color: var(--primary-color); font-size: 19px;" onclick="event.stopPropagation(); iniciarChamada('${c.type}', '${c.chatId}')" title="Ligar novamente">${iconeTipo}</button>
    `;
    list.appendChild(item);
  });
}
async function limparHistoricoChamadas() {
  if (!callsHistory.length) return;
  const ok = await abrirDialogoConfirmacao("Limpar chamadas", "Apagar todo o histórico de chamadas recentes?", "Limpar");
  if (!ok) return;
  callsHistory = [];
  salvarDados();
  renderizarListaChamadas();
}

/* STATUS / STORIES SEPARADOS POR CONTATO COM GESTOS (HOLD PAUSE, SWIPE DOWN, TAP NAV) */
const statusDrawer = document.getElementById('status-drawer');
const statusDrawerList = document.getElementById('status-drawer-list');
const statusImageInput = document.getElementById('status-image-input');
let activeStatusGroupIndex = 0;
let activeStatusSlideIndex = 0;
let statusTimer = null;
let statusRemainingMs = 4600;
let statusSlideStartTs = 0;
let statusIsPaused = false;
let currentStatusBgIndex = 0;
const STATUS_BG_GRADIENTS = [
  "linear-gradient(135deg, #00a884, #005c4b)",
  "linear-gradient(135deg, #7f66ff, #282a36)",
  "linear-gradient(135deg, #D3396D, #3b1022)",
  "linear-gradient(135deg, #027eb5, #0b141a)",
  "linear-gradient(135deg, #e65100, #3e2723)"
];

function abrirGavetaStatus(pushHist = true) {
  if (!statusDrawer) return;
  renderizarListaStatus();
  statusDrawer.classList.add('open');
  if (pushHist) history.pushState({ drawer: 'status' }, '');
}

function fecharGavetaStatus() {
  if (statusDrawer) statusDrawer.classList.remove('open');
  if (activeMobileTab === 'status') sincronizarAbaAtivaUI('chats');
}

function renderizarListaStatus() {
  if (!statusDrawerList) return;
  statusDrawerList.innerHTML = '';

  const meuGrupoIdx = statusList.findIndex(g => g.ownerId === 'me');
  const meuGrupo = meuGrupoIdx !== -1 ? statusList[meuGrupoIdx] : null;
  const temMeuStatus = meuGrupo && meuGrupo.items && meuGrupo.items.length > 0;
  const meuAvatarHTML = myProfile.avatar ? `<img src="${myProfile.avatar}" style="width:100%; height:100%; object-fit:cover;">` : 'Eu';

  const divMeuStatus = document.createElement('div');
  divMeuStatus.className = 'chat-item';
  divMeuStatus.innerHTML = `
    <div class="status-avatar-wrapper ${temMeuStatus ? 'unseen' : ''}">
      <div class="avatar" style="background-color: var(--primary-color)">${meuAvatarHTML}</div>
      ${!temMeuStatus ? `<span class="status-add-badge">+</span>` : ''}
    </div>
    <div class="chat-item-info">
      <div class="chat-item-top">
        <span class="chat-item-name">Meu status</span>
      </div>
      <div class="chat-item-bottom">
        <span class="chat-item-last-msg">${temMeuStatus ? `${meuGrupo.items.length} atualização(ões) • ${meuGrupo.items[meuGrupo.items.length - 1].time}` : 'Toque para atualizar seu status'}</span>
      </div>
    </div>
  `;
  divMeuStatus.onclick = () => {
    if (temMeuStatus) abrirStatusDeUsuario(meuGrupoIdx);
    else abrirModalCriarStatus();
  };
  statusDrawerList.appendChild(divMeuStatus);

  const recentes = [];
  const vistos = [];
  statusList.forEach((grupo, idx) => {
    if (grupo.ownerId === 'me' || !grupo.items || grupo.items.length === 0) return;
    if (grupo.seen) vistos.push({ grupo, idx });
    else recentes.push({ grupo, idx });
  });

  if (recentes.length > 0) {
    const titleRec = document.createElement('div');
    titleRec.className = 'status-section-title';
    titleRec.textContent = 'Atualizações recentes';
    statusDrawerList.appendChild(titleRec);
    recentes.forEach(({ grupo, idx }) => statusDrawerList.appendChild(criarItemContatoStatus(grupo, idx, false)));
  }

  if (vistos.length > 0) {
    const titleVis = document.createElement('div');
    titleVis.className = 'status-section-title';
    titleVis.textContent = 'Atualizações vistas';
    statusDrawerList.appendChild(titleVis);
    vistos.forEach(({ grupo, idx }) => statusDrawerList.appendChild(criarItemContatoStatus(grupo, idx, true)));
  }

  atualizarIndicadoresNavegacao();
}

function criarItemContatoStatus(grupo, idx, isSeen) {
  const ultimoSlide = grupo.items[grupo.items.length - 1];
  const div = document.createElement('div');
  div.className = 'chat-item';
  let avatarHTML = grupo.avatar || grupo.user.charAt(0);
  if (avatarHTML.length > 5) avatarHTML = `<img src="${avatarHTML}" style="width:100%; height:100%; object-fit:cover;">`;

  div.innerHTML = `
    <div class="status-avatar-wrapper ${isSeen ? 'seen' : 'unseen'}">
      <div class="avatar" style="background-color: ${grupo.color || '#00a884'}">${avatarHTML}</div>
    </div>
    <div class="chat-item-info">
      <div class="chat-item-top">
        <span class="chat-item-name">${grupo.user}</span>
        <span class="chat-item-time">${grupo.items.length} foto/texto</span>
      </div>
      <div class="chat-item-bottom">
        <span class="chat-item-last-msg">${ultimoSlide.time}</span>
      </div>
    </div>
  `;
  div.onclick = () => abrirStatusDeUsuario(idx);
  return div;
}

function abrirStatusDeUsuario(groupIdx) {
  const modal = document.getElementById('status-modal');
  const card = document.getElementById('status-viewer-card');
  if (!modal || !statusList[groupIdx]) return;
  if (card) { card.style.transform = ''; card.style.opacity = ''; }
  activeStatusGroupIndex = groupIdx;
  activeStatusSlideIndex = 0;
  modal.style.display = 'flex';
  setTimeout(() => modal.classList.add('show'), 10);
  history.pushState({ modal: 'status' }, '');
  mostrarStatusAtual();
}

function mostrarStatusAtual() {
  if (statusTimer) clearTimeout(statusTimer);
  statusIsPaused = false;
  statusRemainingMs = 4600;
  const pausedBadge = document.getElementById('status-paused-badge');
  if (pausedBadge) pausedBadge.style.display = 'none';

  const grupo = statusList[activeStatusGroupIndex];
  if (!grupo || !grupo.items || !grupo.items[activeStatusSlideIndex]) {
    fecharModalStatus();
    return;
  }
  const slide = grupo.items[activeStatusSlideIndex];

  const progContainer = document.getElementById('status-progress-container');
  progContainer.innerHTML = grupo.items.map((_, i) => `
    <div class="status-progress-seg">
      <div class="status-progress-fill" id="status-fill-${i}" style="width: ${i < activeStatusSlideIndex ? '100%' : '0%'}"></div>
    </div>
  `).join('');

  const avatarEl = document.getElementById('status-user-avatar');
  avatarEl.style.backgroundColor = grupo.color || '#00a884';
  if (grupo.ownerId === 'me' && myProfile.avatar) {
    avatarEl.innerHTML = `<img src="${myProfile.avatar}" style="width:100%; height:100%; object-fit:cover;">`;
  } else {
    avatarEl.textContent = grupo.avatar || 'S';
  }
  document.getElementById('status-user-name').textContent = grupo.ownerId === 'me' ? 'Meu status' : grupo.user;
  document.getElementById('status-user-time').textContent = slide.time;

  const btnDeleteMyStatus = document.getElementById('btn-delete-my-status');
  const replyFooter = document.getElementById('status-reply-footer');
  if (btnDeleteMyStatus) btnDeleteMyStatus.style.display = grupo.ownerId === 'me' ? 'flex' : 'none';
  if (replyFooter) replyFooter.style.display = grupo.ownerId === 'me' ? 'none' : 'flex';

  const bodyEl = document.getElementById('status-body');
  if (slide.isImage) {
    bodyEl.style.background = '#000';
    bodyEl.innerHTML = `<img src="${slide.text}" alt="Status">`;
  } else {
    bodyEl.style.background = slide.bg || STATUS_BG_GRADIENTS[0];
    bodyEl.textContent = slide.text;
  }

  if (activeStatusSlideIndex === grupo.items.length - 1) {
    grupo.seen = true;
    salvarDados();
    renderizarListaStatus();
  }

  statusSlideStartTs = Date.now();
  setTimeout(() => {
    const fill = document.getElementById(`status-fill-${activeStatusSlideIndex}`);
    if (fill && !statusIsPaused) {
      fill.style.transition = `width ${statusRemainingMs}ms linear`;
      fill.style.width = '100%';
    }
  }, 30);

  statusTimer = setTimeout(() => proximoStatus(), statusRemainingMs);
}

function pausarStatus() {
  if (statusIsPaused) return;
  statusIsPaused = true;
  if (statusTimer) { clearTimeout(statusTimer); statusTimer = null; }
  const elapsed = Date.now() - statusSlideStartTs;
  statusRemainingMs = Math.max(200, statusRemainingMs - elapsed);

  const fill = document.getElementById(`status-fill-${activeStatusSlideIndex}`);
  if (fill) {
    const pct = Math.min(100, ((4600 - statusRemainingMs) / 4600) * 100);
    fill.style.transition = 'none';
    fill.style.width = pct + '%';
  }
  const pausedBadge = document.getElementById('status-paused-badge');
  if (pausedBadge) pausedBadge.style.display = 'inline-block';
}

function retomarStatus() {
  if (!statusIsPaused) return;
  statusIsPaused = false;
  const pausedBadge = document.getElementById('status-paused-badge');
  if (pausedBadge) pausedBadge.style.display = 'none';

  statusSlideStartTs = Date.now();
  const fill = document.getElementById(`status-fill-${activeStatusSlideIndex}`);
  if (fill) {
    void fill.offsetWidth;
    fill.style.transition = `width ${statusRemainingMs}ms linear`;
    fill.style.width = '100%';
  }
  statusTimer = setTimeout(() => proximoStatus(), statusRemainingMs);
}

function proximoStatus(e) {
  if (e) e.stopPropagation();
  const grupo = statusList[activeStatusGroupIndex];
  if (!grupo) { fecharModalStatus(); return; }
  if (activeStatusSlideIndex < grupo.items.length - 1) {
    activeStatusSlideIndex++;
    mostrarStatusAtual();
  } else if (activeStatusGroupIndex < statusList.length - 1 && statusList[activeStatusGroupIndex + 1].items.length > 0) {
    activeStatusGroupIndex++;
    activeStatusSlideIndex = 0;
    mostrarStatusAtual();
  } else {
    fecharModalStatus();
  }
}

function statusAnterior(e) {
  if (e) e.stopPropagation();
  if (activeStatusSlideIndex > 0) {
    activeStatusSlideIndex--;
    mostrarStatusAtual();
  } else if (activeStatusGroupIndex > 0) {
    activeStatusGroupIndex--;
    activeStatusSlideIndex = Math.max(0, statusList[activeStatusGroupIndex].items.length - 1);
    mostrarStatusAtual();
  } else {
    mostrarStatusAtual();
  }
}

/* GESTOS TOUCH DO VISUALIZADOR DE STATUS (TAP ESQ/DIR, HOLD PAUSA, SWIPE BAIXO FECHA) */
const statusGestureArea = document.getElementById('status-gesture-area');
const statusViewerCard = document.getElementById('status-viewer-card');
if (statusGestureArea && statusViewerCard) {
  let stStartX = 0, stStartY = 0, stStartTime = 0, stDeltaX = 0, stDeltaY = 0, stHoldTimer = null, stHeld = false;

  statusGestureArea.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    stStartX = e.touches[0].clientX;
    stStartY = e.touches[0].clientY;
    stDeltaX = 0;
    stDeltaY = 0;
    stStartTime = Date.now();
    stHeld = false;
    statusViewerCard.style.transition = 'none';
    stHoldTimer = setTimeout(() => {
      stHeld = true;
      pausarStatus();
    }, 180);
  }, { passive: true });

  statusGestureArea.addEventListener('touchmove', (e) => {
    const dx = e.touches[0].clientX - stStartX;
    const dy = e.touches[0].clientY - stStartY;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
      if (stHoldTimer) { clearTimeout(stHoldTimer); stHoldTimer = null; }
    }
    stDeltaX = dx;
    stDeltaY = dy;
    if (dy > 15 && Math.abs(dy) > Math.abs(dx)) {
      pausarStatus();
      statusViewerCard.style.transform = `translateY(${dy}px) scale(${Math.max(0.88, 1 - dy / 1000)})`;
      statusViewerCard.style.opacity = Math.max(0.4, 1 - dy / 400);
    }
  }, { passive: true });

  statusGestureArea.addEventListener('touchend', (e) => {
    if (stHoldTimer) { clearTimeout(stHoldTimer); stHoldTimer = null; }
    statusViewerCard.style.transition = 'transform 0.22s ease, opacity 0.22s ease';

    if (stDeltaY > 95) {
      fecharModalStatus();
      return;
    }

    statusViewerCard.style.transform = '';
    statusViewerCard.style.opacity = '';

    if (stHeld) {
      retomarStatus();
      return;
    }

    if (Math.abs(stDeltaX) > 55 && Math.abs(stDeltaX) > Math.abs(stDeltaY)) {
      if (stDeltaX < 0) proximoStatus();
      else statusAnterior();
      return;
    }

    if (Date.now() - stStartTime < 220 && Math.abs(stDeltaX) < 15 && Math.abs(stDeltaY) < 15) {
      const rect = statusGestureArea.getBoundingClientRect();
      const tapX = e.changedTouches[0].clientX - rect.left;
      if (tapX < rect.width * 0.32) statusAnterior();
      else proximoStatus();
    } else if (statusIsPaused) {
      retomarStatus();
    }
  });
}

function excluirSlideStatusAtual() {
  if (statusTimer) clearTimeout(statusTimer);
  const grupo = statusList[activeStatusGroupIndex];
  if (!grupo || grupo.ownerId !== 'me') return;
  grupo.items.splice(activeStatusSlideIndex, 1);
  if (grupo.items.length === 0) {
    statusList.splice(activeStatusGroupIndex, 1);
    salvarDados();
    renderizarListaStatus();
    fecharModalStatus();
    return;
  }
  activeStatusSlideIndex = Math.max(0, activeStatusSlideIndex - 1);
  salvarDados();
  renderizarListaStatus();
  mostrarStatusAtual();
}

function abrirModalCriarStatus() {
  const modal = document.getElementById('create-status-modal');
  const textarea = document.getElementById('new-status-textarea');
  if (!modal) return;
  if (textarea) textarea.value = '';
  modal.style.display = 'flex';
  setTimeout(() => {
    modal.classList.add('show');
    if (textarea) textarea.focus();
  }, 10);
}

function fecharModalCriarStatus() {
  const modal = document.getElementById('create-status-modal');
  if (!modal) return;
  modal.classList.remove('show');
  setTimeout(() => modal.style.display = 'none', 250);
}

function alternarCorNovoStatus() {
  vibrar(8);
  currentStatusBgIndex = (currentStatusBgIndex + 1) % STATUS_BG_GRADIENTS.length;
  const box = document.getElementById('create-status-box');
  if (box) box.style.background = STATUS_BG_GRADIENTS[currentStatusBgIndex];
}

function adicionarSlideAoMeuStatus(novoSlide) {
  let meuGrupo = statusList.find(g => g.ownerId === 'me');
  if (!meuGrupo) {
    meuGrupo = {
      ownerId: 'me',
      user: myProfile.name || 'Meu status',
      avatar: 'Eu',
      color: '#00a884',
      seen: false,
      items: []
    };
    statusList.unshift(meuGrupo);
  }
  meuGrupo.items.push(novoSlide);
  meuGrupo.seen = false;
  salvarDados();
  renderizarListaStatus();
}

function publicarStatusTexto() {
  const textarea = document.getElementById('new-status-textarea');
  const texto = textarea ? textarea.value.trim() : '';
  if (!texto) {
    mostrarAviso('Status', 'Digite uma mensagem para o seu Status!');
    return;
  }
  adicionarSlideAoMeuStatus({
    id: Date.now(),
    time: `Hoje às ${formatarHora()}`,
    bg: STATUS_BG_GRADIENTS[currentStatusBgIndex],
    text: texto,
    isImage: false
  });
  fecharModalCriarStatus();
  mostrarAviso("Status publicado", "Seu status já está visível!");
}

if (statusImageInput) {
  statusImageInput.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) { mostrarAviso("Arquivo grande", "Limite de 2.5 MB."); this.value = ''; return; }
    const reader = new FileReader();
    reader.onload = function (evt) {
      adicionarSlideAoMeuStatus({
        id: Date.now(),
        time: `Hoje às ${formatarHora()}`,
        bg: '#000',
        text: evt.target.result,
        isImage: true
      });
      mostrarAviso("Status publicado", "Sua foto foi adicionada ao Status!");
    };
    reader.readAsDataURL(file);
    this.value = '';
  });
}

function responderStatus(e) {
  if (e) e.stopPropagation();
  const input = document.getElementById('status-reply-input');
  const txt = input ? input.value.trim() : '';
  if (!txt) return;
  const grupo = statusList[activeStatusGroupIndex];
  const slide = grupo.items[activeStatusSlideIndex];
  input.value = '';
  fecharModalStatus();
  fecharGavetaStatus();
  if (grupo.ownerId && chatsData[grupo.ownerId]) {
    activeChatId = grupo.ownerId;
  }
  processarEnvioMensagem({
    id: Date.now(),
    text: txt,
    replyTo: { id: 0, author: `Status de ${grupo.user}`, text: slide.isImage ? '📷 Foto de Status' : slide.text },
    time: formatarHora(),
    type: 'sent',
    status: 'sent',
    deleted: false
  });
}

function fecharModalStatus() {
  if (statusTimer) { clearTimeout(statusTimer); statusTimer = null; }
  statusIsPaused = false;
  const modal = document.getElementById('status-modal');
  if (modal) {
    modal.classList.remove('show');
    setTimeout(() => { modal.style.display = 'none'; }, 220);
  }
}

/* GAVETAS E PERFIL DO CONTATO */
const myProfileDrawer = document.getElementById('my-profile-drawer');
const contactDrawer = document.getElementById('contact-profile-drawer');
const archivedDrawer = document.getElementById('archived-drawer');
const starredDrawer = document.getElementById('starred-drawer');

function abrirMeuPerfil(pushHist = true) {
  if (myProfileDrawer) {
    myProfileDrawer.classList.add('open');
    if (pushHist) history.pushState({ drawer: 'profile' }, '');
  }
}
function fecharMeuPerfil() {
  if (myProfileDrawer) myProfileDrawer.classList.remove('open');
  if (activeMobileTab === 'profile') sincronizarAbaAtivaUI('chats');
}
function abrirArquivadas(pushHist = true) {
  if (archivedDrawer) {
    archivedDrawer.classList.add('open');
    if (pushHist) history.pushState({ drawer: 'archived' }, '');
  }
}
function fecharArquivadas() { if (archivedDrawer) archivedDrawer.classList.remove('open'); }

function abrirPerfilContato() {
  const chat = chatsData[activeChatId];
  const avatarEl = document.getElementById('contact-big-avatar');
  if (chat.avatar && chat.avatar.length > 5) {
    avatarEl.innerHTML = `<img src="${chat.avatar}" style="width:100%; height:100%; object-fit:cover;">`;
    avatarEl.style.backgroundColor = 'transparent';
    avatarEl.style.cursor = 'pointer';
    avatarEl.onclick = () => abrirModalMedia(chat.avatar, 'image');
  } else {
    avatarEl.innerHTML = chat.avatar;
    avatarEl.style.backgroundColor = chat.color;
    avatarEl.style.cursor = 'default';
    avatarEl.onclick = null;
  }
  document.getElementById('contact-big-name').textContent = chat.name;
  document.getElementById('contact-big-phone').textContent = chat.phone;
  document.getElementById('contact-big-bio').textContent = chat.recado;

  const btnArchiveDrawer = document.getElementById('btn-archive-contact-drawer');
  if (btnArchiveDrawer) {
    btnArchiveDrawer.textContent = chat.archived ? '📤 Desarquivar conversa' : '📦 Arquivar conversa';
  }

  const mediaGrid = document.getElementById('contact-media-grid');
  if (mediaGrid) {
    mediaGrid.innerHTML = '';
    const midias = chat.messages.filter(m => !m.deleted && m.isImage);
    if (midias.length === 0) {
      mediaGrid.innerHTML = `<span style="font-size: 13px; color: var(--text-secondary); grid-column: 1 / -1;">Nenhuma mídia compartilhada</span>`;
    } else {
      midias.forEach(m => {
        const img = document.createElement('img');
        img.src = m.text;
        img.className = 'contact-media-thumb';
        img.onclick = () => abrirModalMedia(m.text, 'image');
        mediaGrid.appendChild(img);
      });
    }
  }

  if (contactDrawer) {
    contactDrawer.classList.add('open');
    history.pushState({ drawer: 'contact' }, '');
  }
}

function fecharPerfilContato() { if (contactDrawer) contactDrawer.classList.remove('open'); }

async function limparConversaAtual() {
  const ok = await abrirDialogoConfirmacao("Limpar conversa", `Apagar todas as mensagens com ${chatsData[activeChatId].name}?`, "Limpar");
  if (!ok) return;
  chatsData[activeChatId].messages = [];
  salvarDados();
  fecharPerfilContato();
  abrirConversa(activeChatId);
}

/* VISUALIZADOR DE MÍDIA COM PINCH-TO-ZOOM, DOUBLE TAP E SWIPE DOWN */
const mediaModal = document.getElementById("media-modal");
const modalBody = document.getElementById("modal-body");
let currentZoom = 1;

function abrirModalMedia(src, type) {
  if (isSelectionMode) return;
  currentZoom = 1;
  if (type === 'video') {
    modalBody.innerHTML = `<video src="${src}" id="modal-media-content" controls autoplay></video>`;
  } else {
    modalBody.innerHTML = `<img src="${src}" id="modal-media-content">`;
  }
  if (mediaModal) {
    mediaModal.style.display = "flex";
    setTimeout(() => mediaModal.classList.add("show"), 10);
    history.pushState({ modal: 'media' }, '');
  }
}

function fecharModal() {
  if (mediaModal) {
    mediaModal.classList.remove("show");
    setTimeout(() => { mediaModal.style.display = "none"; modalBody.innerHTML = ''; }, 240);
  }
}
function zoomIn() { currentZoom = Math.min(4, currentZoom + 0.3); const content = document.getElementById('modal-media-content'); if (content) content.style.transform = `scale(${currentZoom})`; }
function zoomOut() { currentZoom = Math.max(0.6, currentZoom - 0.3); const content = document.getElementById('modal-media-content'); if (content) content.style.transform = `scale(${currentZoom})`; }
if (mediaModal) mediaModal.addEventListener('click', (e) => { if (e.target === mediaModal || e.target === modalBody) fecharModal(); });

if (modalBody) {
  let pinchStartDist = 0, pinchStartZoom = 1, lastTapTime = 0, mdStartY = 0, mdDeltaY = 0;

  modalBody.addEventListener('touchstart', (e) => {
    const content = document.getElementById('modal-media-content');
    if (!content) return;
    if (e.touches.length === 2) {
      pinchStartDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartZoom = currentZoom;
    } else if (e.touches.length === 1) {
      mdStartY = e.touches[0].clientY;
      mdDeltaY = 0;
      const now = Date.now();
      if (now - lastTapTime < 280) {
        currentZoom = currentZoom > 1.1 ? 1 : 2.2;
        content.style.transform = `scale(${currentZoom})`;
      }
      lastTapTime = now;
    }
  }, { passive: true });

  modalBody.addEventListener('touchmove', (e) => {
    const content = document.getElementById('modal-media-content');
    if (!content) return;
    if (e.touches.length === 2 && pinchStartDist > 0) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      currentZoom = Math.max(0.8, Math.min(4, pinchStartZoom * (dist / pinchStartDist)));
      content.style.transform = `scale(${currentZoom})`;
    } else if (e.touches.length === 1 && currentZoom <= 1.05) {
      mdDeltaY = e.touches[0].clientY - mdStartY;
      if (mdDeltaY > 10) {
        content.style.transform = `translateY(${mdDeltaY}px) scale(${Math.max(0.85, 1 - mdDeltaY / 1000)})`;
      }
    }
  }, { passive: true });

  modalBody.addEventListener('touchend', () => {
    const content = document.getElementById('modal-media-content');
    if (!content) return;
    if (currentZoom <= 1.05 && mdDeltaY > 95) {
      fecharModal();
    } else if (currentZoom <= 1.05) {
      content.style.transform = `scale(${currentZoom})`;
    }
    pinchStartDist = 0;
  });
}

/* NOTIFICAÇÕES (TOAST WEB/APP + BARRA DE NOTIFICAÇÕES DO SISTEMA) */
function enviarNotificacaoSistema(name, message, chatIdParam = null) {
  if (myProfile.systemNotif === false) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready.then(reg => {
      if (reg.active) {
        reg.active.postMessage({
          type: 'SHOW_SYSTEM_NOTIFICATION',
          title: name,
          body: message,
          chatId: chatIdParam
        });
      } else {
        reg.showNotification(name, {
          body: message,
          icon: './icon-192.png',
          badge: './icon-192.png',
          tag: chatIdParam ? `clonezap-chat-${chatIdParam}` : 'clonezap-geral',
          renotify: true,
          vibrate: [150, 70, 150],
          data: { chatId: chatIdParam }
        });
      }
    }).catch(() => {});
  } else {
    try {
      const sysNotif = new Notification(name, { body: message, icon: './icon-192.png' });
      sysNotif.onclick = () => {
        window.focus();
        if (chatIdParam && chatsData[chatIdParam]) {
          sairModoSelecao();
          abrirConversa(chatIdParam);
          if (window.innerWidth <= 768) {
            document.getElementById('sidebar-wrapper').classList.add('hide-mobile');
          }
        }
        sysNotif.close();
      };
    } catch (e) {}
  }
}

function showNotification(name, message, chatIdParam = null, silent = false, forceSystemBar = false) {
  if (!silent) { try { playSound('received'); } catch (e) {} }
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.classList.add('toast');
  toast.innerHTML = `<div class="toast-avatar" style="background-color: var(--secondary-color)">${name.charAt(0)}</div><div class="toast-content"><span class="toast-title">${name}</span><span class="toast-message">${message}</span></div>`;
  toast.onclick = () => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
    if (chatIdParam && chatsData[chatIdParam]) {
      sairModoSelecao();
      abrirConversa(chatIdParam);
      if (window.innerWidth <= 768) {
        document.getElementById('sidebar-wrapper').classList.add('hide-mobile');
      }
    }
  };
  if (container) container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => { if (container && container.contains(toast)) toast.onclick(); }, 3500);

  if (!silent && (document.hidden || forceSystemBar || (chatIdParam && chatIdParam !== activeChatId))) {
    enviarNotificacaoSistema(name, message, chatIdParam);
  }
}

const btnSimular = document.getElementById('btn-simular-externa');
if (btnSimular) {
  btnSimular.addEventListener('click', () => {
    solicitarPermissaoNotificacao(false);
    const targetId = chatsData["chat_joao"] ? "chat_joao" : Object.keys(chatsData)[0];
    chatsData[targetId].isTyping = true;
    atualizarSidebar();
    const headerStatus = document.getElementById('header-status');
    if (activeChatId === targetId && headerStatus) {
      headerStatus.textContent = 'digitando...';
      headerStatus.classList.add('typing');
    }
    setTimeout(() => {
      chatsData[targetId].isTyping = false;
      chatsData[targetId].archived = false;
      const textoSimulado = "Essa simulação ficou muito real! Deslize esta mensagem para a direita para responder 😉";
      chatsData[targetId].messages.push({
        id: Date.now(),
        text: textoSimulado,
        time: formatarHora(),
        type: 'received',
        isImage: false,
        isVideo: false,
        isAudio: false,
        deleted: false,
        audioDuration: 0
      });
      if (activeChatId !== targetId || document.hidden) {
        chatsData[targetId].unread = (chatsData[targetId].unread || 0) + 1;
      }
      salvarDados();
      if (activeChatId === targetId) abrirConversa(activeChatId);
      else atualizarSidebar();
      showNotification(chatsData[targetId].name, textoSimulado, targetId, false, true);
    }, 1800);
  });
}

/* GESTOS GLOBAIS DO CELULAR: EDGE SWIPE VOLTAR, SWIPE EM GAVETAS E PULL-TO-REFRESH */
function configurarGestosGlobaisMobile() {
  const sidebarWrapper = document.getElementById('sidebar-wrapper');
  const chatArea = document.getElementById('chat-area');
  const edgeIndicator = document.getElementById('edge-back-indicator');

  // 1. Edge Swipe na tela do chat para voltar para lista de conversas
  if (chatArea && sidebarWrapper) {
    let eStartX = 0, eStartY = 0, eDeltaX = 0, isEdgeSwiping = false;

    chatArea.addEventListener('touchstart', (e) => {
      if (window.innerWidth > 768 || e.touches.length !== 1) return;
      if (!sidebarWrapper.classList.contains('hide-mobile')) return;
      if (contactDrawer && contactDrawer.classList.contains('open')) return;

      eStartX = e.touches[0].clientX;
      eStartY = e.touches[0].clientY;
      eDeltaX = 0;
      isEdgeSwiping = eStartX <= 32;
      if (isEdgeSwiping) {
        sidebarWrapper.style.transition = 'none';
      }
    }, { passive: true });

    chatArea.addEventListener('touchmove', (e) => {
      if (!isEdgeSwiping) return;
      const dx = e.touches[0].clientX - eStartX;
      const dy = e.touches[0].clientY - eStartY;
      if (Math.abs(dy) > Math.abs(dx) && dx < 18) {
        isEdgeSwiping = false;
        sidebarWrapper.style.transition = '';
        sidebarWrapper.style.transform = '';
        return;
      }
      if (dx > 0) {
        eDeltaX = dx;
        const pct = Math.min(100, (dx / window.innerWidth) * 100);
        sidebarWrapper.style.transform = `translateX(${-100 + pct}%)`;
        if (edgeIndicator) {
          edgeIndicator.style.opacity = Math.min(1, dx / 80);
          edgeIndicator.style.left = `${Math.min(18, -42 + dx * 0.7)}px`;
        }
      }
    }, { passive: true });

    chatArea.addEventListener('touchend', () => {
      if (!isEdgeSwiping) return;
      isEdgeSwiping = false;
      sidebarWrapper.style.transition = '';
      sidebarWrapper.style.transform = '';
      if (edgeIndicator) {
        edgeIndicator.style.opacity = 0;
        edgeIndicator.style.left = '-48px';
      }
      if (eDeltaX > 75) {
        vibrar(10);
        voltarParaLista();
      }
    });
  }

  // 2. Swipe para fechar todas as gavetas laterais (esquerda e direita)
  const leftDrawers = [myProfileDrawer, statusDrawer, callsDrawer, archivedDrawer, starredDrawer];
  leftDrawers.forEach(drw => {
    if (!drw) return;
    let dStartX = 0, dStartY = 0, dDeltaX = 0, dAxis = null;
    drw.addEventListener('touchstart', (e) => {
      if (!drw.classList.contains('open') || e.touches.length !== 1) return;
      dStartX = e.touches[0].clientX;
      dStartY = e.touches[0].clientY;
      dDeltaX = 0;
      dAxis = null;
      drw.style.transition = 'none';
    }, { passive: true });

    drw.addEventListener('touchmove', (e) => {
      if (!drw.classList.contains('open')) return;
      const dx = e.touches[0].clientX - dStartX;
      const dy = e.touches[0].clientY - dStartY;
      if (!dAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        dAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (dAxis === 'x' && dx < 0) {
        dDeltaX = dx;
        drw.style.transform = `translateX(${dx}px)`;
      }
    }, { passive: true });

    drw.addEventListener('touchend', () => {
      drw.style.transition = '';
      drw.style.transform = '';
      if (dDeltaX < -85) {
        vibrar(8);
        drw.classList.remove('open');
        if (drw === statusDrawer || drw === callsDrawer || drw === myProfileDrawer) {
          selecionarAbaMobile('chats');
        }
      }
    });
  });

  if (contactDrawer) {
    let cStartX = 0, cStartY = 0, cDeltaX = 0, cAxis = null;
    contactDrawer.addEventListener('touchstart', (e) => {
      if (!contactDrawer.classList.contains('open') || e.touches.length !== 1) return;
      cStartX = e.touches[0].clientX;
      cStartY = e.touches[0].clientY;
      cDeltaX = 0;
      cAxis = null;
      contactDrawer.style.transition = 'none';
    }, { passive: true });

    contactDrawer.addEventListener('touchmove', (e) => {
      if (!contactDrawer.classList.contains('open')) return;
      const dx = e.touches[0].clientX - cStartX;
      const dy = e.touches[0].clientY - cStartY;
      if (!cAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        cAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (cAxis === 'x' && dx > 0) {
        cDeltaX = dx;
        contactDrawer.style.transform = `translateX(${dx}px)`;
      }
    }, { passive: true });

    contactDrawer.addEventListener('touchend', () => {
      contactDrawer.style.transition = '';
      contactDrawer.style.transform = '';
      if (cDeltaX > 85) {
        vibrar(8);
        fecharPerfilContato();
      }
    });
  }

  // 3. Pull-to-refresh na lista de conversas
  const sidebarList = document.getElementById('sidebar-list');
  const pullIndicator = document.getElementById('pull-refresh-indicator');
  const pullIcon = document.getElementById('pull-refresh-icon');
  const pullText = document.getElementById('pull-refresh-text');

  if (sidebarList && pullIndicator) {
    let pStartY = 0, pPull = 0, isPulling = false;
    sidebarList.addEventListener('touchstart', (e) => {
      if (sidebarList.scrollTop <= 0 && e.touches.length === 1) {
        pStartY = e.touches[0].clientY;
        isPulling = true;
        pPull = 0;
      }
    }, { passive: true });

    sidebarList.addEventListener('touchmove', (e) => {
      if (!isPulling || sidebarList.scrollTop > 0) { isPulling = false; return; }
      const dy = e.touches[0].clientY - pStartY;
      if (dy > 8) {
        pPull = Math.min(68, dy * 0.5);
        pullIndicator.style.height = `${pPull}px`;
        if (pPull >= 46) {
          pullIcon.textContent = '↻';
          pullText.textContent = 'Solte para atualizar';
        } else {
          pullIcon.textContent = '↓';
          pullText.textContent = 'Puxe para atualizar';
        }
      }
    }, { passive: true });

    sidebarList.addEventListener('touchend', () => {
      if (!isPulling) return;
      isPulling = false;
      if (pPull >= 46) {
        vibrar(12);
        pullIndicator.classList.add('refreshing');
        pullText.textContent = 'Atualizando conversas...';
        setTimeout(() => {
          atualizarSidebar();
          pullIndicator.classList.remove('refreshing');
          pullIndicator.style.height = '0';
        }, 650);
      } else {
        pullIndicator.style.height = '0';
      }
    });
  }
}

function voltarParaLista(e) {
  if (e) e.stopPropagation();
  const sw = document.getElementById('sidebar-wrapper');
  if (sw) sw.classList.remove('hide-mobile');
}

/* BOTÃO VOLTAR DO CELULAR (ANDROID / NAVEGADOR) */
window.addEventListener('popstate', () => {
  const sheetBackdrop = document.getElementById('msg-action-sheet-backdrop');
  if (sheetBackdrop && sheetBackdrop.classList.contains('show')) { fecharActionSheetMensagem(); return; }

  const statusModalEl = document.getElementById('status-modal');
  const createStatusModalEl = document.getElementById('create-status-modal');
  if (statusModalEl && statusModalEl.classList.contains('show')) { fecharModalStatus(); return; }
  if (createStatusModalEl && createStatusModalEl.classList.contains('show')) { fecharModalCriarStatus(); return; }
  if (mediaModal && mediaModal.classList.contains('show')) { fecharModal(); return; }
  if (cameraModal && cameraModal.classList.contains('show') && btnCloseCamera) { btnCloseCamera.onclick(); return; }
  if (contactDrawer && contactDrawer.classList.contains('open')) { fecharPerfilContato(); return; }
  if (myProfileDrawer && myProfileDrawer.classList.contains('open')) { fecharMeuPerfil(); return; }
  if (statusDrawer && statusDrawer.classList.contains('open')) { fecharGavetaStatus(); return; }
  if (callsDrawer && callsDrawer.classList.contains('open')) { fecharGavetaChamadas(); return; }
  if (archivedDrawer && archivedDrawer.classList.contains('open')) { fecharArquivadas(); return; }
  if (starredDrawer && starredDrawer.classList.contains('open')) { fecharFavoritas(); return; }
  if (isSelectionMode) { sairModoSelecao(); return; }

  const sidebarWrapper = document.getElementById('sidebar-wrapper');
  if (window.innerWidth <= 768 && sidebarWrapper && sidebarWrapper.classList.contains('hide-mobile')) {
    sidebarWrapper.classList.remove('hide-mobile');
  }
});

window.addEventListener('resize', () => {
  const btnBack = document.getElementById('btn-back-mobile');
  if (window.innerWidth > 768) {
    document.getElementById('sidebar-wrapper').classList.remove('hide-mobile');
    if (btnBack) btnBack.style.display = 'none';
  } else {
    if (btnBack) btnBack.style.display = 'block';
  }
});

/* REGISTRO DO SERVICE WORKER E INSTALAÇÃO PWA */
let deferredInstallPrompt = null;
const btnInstallPwa = document.getElementById('btn-install-pwa');
const installModal = document.getElementById('install-modal');
const btnConfirmInstall = document.getElementById('btn-confirm-install');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW registro:', err));
  });
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (!event.data) return;
    if (event.data.type === 'OPEN_CHAT' && event.data.chatId) {
      sairModoSelecao();
      abrirConversa(event.data.chatId);
      if (window.innerWidth <= 768) {
        document.getElementById('sidebar-wrapper').classList.add('hide-mobile');
      }
    } else if (event.data.type === 'MARK_CHAT_READ' && event.data.chatId && chatsData[event.data.chatId]) {
      chatsData[event.data.chatId].unread = 0;
      salvarDados();
      atualizarSidebar();
    } else if (event.data.type === 'NOTIFICATION_REPLY' && event.data.chatId && event.data.text && chatsData[event.data.chatId]) {
      const targetId = event.data.chatId;
      chatsData[targetId].unread = 0;
      chatsData[targetId].messages.push({
        id: Date.now(),
        text: event.data.text,
        time: formatarHora(),
        type: 'sent',
        status: 'read',
        deleted: false
      });
      salvarDados();
      if (activeChatId === targetId) abrirConversa(targetId);
      else atualizarSidebar();
    }
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (btnInstallPwa) btnInstallPwa.style.display = 'flex';
  if (btnConfirmInstall) btnConfirmInstall.style.display = 'flex';
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (btnInstallPwa) btnInstallPwa.style.display = 'none';
  fecharModalInstalar();
});

async function clicarInstalarApp() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      deferredInstallPrompt = null;
      if (btnInstallPwa) btnInstallPwa.style.display = 'none';
    }
  } else if (installModal) {
    installModal.style.display = 'flex';
    setTimeout(() => installModal.classList.add('show'), 10);
  }
}

async function confirmarInstalacaoNativa() {
  fecharModalInstalar();
  if (deferredInstallPrompt) {
    await clicarInstalarApp();
  }
}

function fecharModalInstalar() {
  if (installModal) {
    installModal.classList.remove('show');
    setTimeout(() => { installModal.style.display = 'none'; }, 250);
  }
}

atualizarBotaoAcaoPrincipal();
carregarDados();
atualizarMeuPerfilUI();

const urlParams = new URLSearchParams(window.location.search);
const chatParam = urlParams.get('chat');
if (chatParam && chatsData[chatParam]) {
  activeChatId = chatParam;
  if (window.innerWidth <= 768) {
    document.getElementById('sidebar-wrapper').classList.add('hide-mobile');
  }
}

abrirConversa(activeChatId);
configurarGestosGlobaisMobile();
