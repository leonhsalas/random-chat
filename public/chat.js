(function () {
  // --- Styles ---
  const css = document.createElement('style');
  css.textContent = `
    #lsc-bubble {
      position:fixed; bottom:1.5rem; right:1.5rem; z-index:9000;
      width:54px; height:54px; border-radius:50%;
      background:linear-gradient(135deg,#7b2fff,#00d4ff);
      border:none; cursor:pointer; display:flex; align-items:center; justify-content:center;
      box-shadow:0 4px 20px rgba(0,212,255,.3);
      transition:transform .3s,box-shadow .3s;
    }
    #lsc-bubble:hover { transform:scale(1.08); box-shadow:0 4px 30px rgba(0,212,255,.5); }
    #lsc-bubble svg { width:26px; height:26px; fill:#fff; }
    #lsc-badge {
      position:absolute; top:-2px; right:-2px; width:14px; height:14px;
      background:#ff4060; border-radius:50%; border:2px solid #040d1e;
      display:none;
    }

    #lsc-window {
      position:fixed; bottom:5.5rem; right:1.5rem; z-index:9001;
      width:340px; height:460px; display:none; flex-direction:column;
      background:#060e20; border:1px solid rgba(0,212,255,.15);
      box-shadow:0 8px 40px rgba(0,0,0,.6);
      font-family:'Courier New',Courier,monospace; font-size:.82rem;
      color:#fff; overflow:hidden;
    }
    #lsc-window.open { display:flex; }

    /* --- Nickname screen --- */
    .lsc-nick-screen {
      flex:1; display:flex; flex-direction:column; align-items:center;
      justify-content:center; padding:2rem; gap:1.2rem; text-align:center;
    }
    .lsc-nick-screen.hidden { display:none; }
    .lsc-nick-title {
      font-size:.6rem; letter-spacing:.4em; color:#00d4ff;
      text-transform:uppercase;
    }
    .lsc-nick-heading {
      font-size:1.1rem; font-weight:900; text-transform:uppercase;
      letter-spacing:.04em;
    }
    .lsc-nick-heading em { font-style:normal; color:#00d4ff; text-shadow:0 0 15px rgba(0,212,255,.4); }
    .lsc-nick-input {
      width:100%; padding:.7rem .8rem; background:rgba(0,212,255,.04);
      border:1px solid rgba(0,212,255,.12); color:#fff;
      font-family:inherit; font-size:.85rem; outline:none;
      text-align:center; transition:border-color .3s;
    }
    .lsc-nick-input:focus { border-color:#00d4ff; }
    .lsc-nick-input::placeholder { color:rgba(255,255,255,.2); }
    .lsc-nick-go {
      width:100%; padding:.65rem; background:#00d4ff; color:#040d1e;
      border:2px solid #00d4ff; font-family:inherit; font-size:.7rem;
      font-weight:700; letter-spacing:.18em; text-transform:uppercase;
      cursor:pointer; transition:all .3s;
    }
    .lsc-nick-go:hover { background:transparent; color:#00d4ff; box-shadow:0 0 20px rgba(0,212,255,.35); }
    .lsc-nick-go:disabled { opacity:.4; cursor:default; }
    .lsc-nick-hint { font-size:.55rem; color:rgba(255,255,255,.25); letter-spacing:.08em; }

    /* --- History list on nick screen --- */
    .lsc-history-section {
      width:100%; margin-top:.5rem; display:none;
    }
    .lsc-history-section.visible { display:block; }
    .lsc-history-divider {
      font-size:.5rem; letter-spacing:.35em; color:rgba(0,212,255,.3);
      text-transform:uppercase; margin-bottom:.6rem;
      display:flex; align-items:center; gap:.5rem;
    }
    .lsc-history-divider::before, .lsc-history-divider::after {
      content:''; flex:1; height:1px; background:rgba(0,212,255,.1);
    }
    .lsc-history-item {
      display:flex; align-items:center; gap:.6rem;
      padding:.5rem .6rem; border:1px solid rgba(0,212,255,.08);
      background:rgba(0,212,255,.02); cursor:pointer;
      transition:all .3s; margin-bottom:.4rem;
    }
    .lsc-history-item:hover { border-color:rgba(0,212,255,.3); background:rgba(0,212,255,.05); }
    .lsc-history-item-info { flex:1; overflow:hidden; }
    .lsc-history-item-nick {
      font-size:.7rem; font-weight:700; letter-spacing:.05em;
      display:flex; align-items:center; gap:.4rem;
    }
    .lsc-history-item-nick .lsc-online-dot {
      width:6px; height:6px; border-radius:50%; flex-shrink:0;
    }
    .lsc-history-item-nick .lsc-online-dot.on { background:#00ff88; }
    .lsc-history-item-nick .lsc-online-dot.off { background:rgba(255,255,255,.15); }
    .lsc-history-item-preview {
      font-size:.6rem; color:rgba(255,255,255,.3);
      white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
      margin-top:.1rem;
    }
    .lsc-history-item-time {
      font-size:.5rem; color:rgba(255,255,255,.2); white-space:nowrap;
    }

    /* --- Chat screen --- */
    .lsc-chat-screen { flex:1; display:none; flex-direction:column; overflow:hidden; }
    .lsc-chat-screen.active { display:flex; }

    .lsc-header {
      display:flex; align-items:center; justify-content:space-between;
      padding:.7rem 1rem; background:rgba(0,212,255,.04);
      border-bottom:1px solid rgba(0,212,255,.12);
    }
    .lsc-status { display:flex; align-items:center; gap:.5rem; font-size:.7rem; letter-spacing:.08em; }
    .lsc-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
    .lsc-dot.searching { background:#f0c020; animation:lsc-pulse 1.2s infinite; }
    .lsc-dot.connected { background:#00ff88; }
    .lsc-dot.disconnected { background:#ff4060; }
    .lsc-dot.offline { background:rgba(255,255,255,.2); }
    @keyframes lsc-pulse { 0%,100%{opacity:.4} 50%{opacity:1} }

    .lsc-header-btns { display:flex; gap:.4rem; }
    .lsc-hbtn {
      background:transparent; border:1px solid rgba(255,255,255,.12);
      color:rgba(255,255,255,.5); font-family:inherit; font-size:.6rem;
      letter-spacing:.1em; text-transform:uppercase; padding:.3rem .6rem;
      cursor:pointer; transition:all .3s;
    }
    .lsc-hbtn:hover { border-color:rgba(0,212,255,.4); color:#00d4ff; }
    .lsc-close { font-size:.9rem; padding:.2rem .45rem; line-height:1; }

    .lsc-online {
      text-align:center; padding:.3rem; font-size:.55rem;
      letter-spacing:.2em; color:rgba(0,212,255,.35); text-transform:uppercase;
      border-bottom:1px solid rgba(0,212,255,.06);
    }

    .lsc-messages {
      flex:1; overflow-y:auto; padding:.8rem; display:flex; flex-direction:column; gap:.5rem;
      scrollbar-width:thin; scrollbar-color:rgba(0,212,255,.15) transparent;
    }
    .lsc-msg {
      max-width:80%; padding:.5rem .75rem; font-size:.78rem; line-height:1.5;
      word-wrap:break-word; position:relative;
    }
    .lsc-msg.sent {
      align-self:flex-end; background:rgba(123,47,255,.2);
      border:1px solid rgba(123,47,255,.3); border-radius:10px 10px 2px 10px;
    }
    .lsc-msg.recv {
      align-self:flex-start; background:rgba(0,212,255,.06);
      border:1px solid rgba(0,212,255,.12); border-radius:10px 10px 10px 2px;
    }
    .lsc-msg-nick {
      display:block; font-size:.55rem; font-weight:700; letter-spacing:.1em;
      text-transform:uppercase; margin-bottom:.15rem;
    }
    .lsc-msg.sent .lsc-msg-nick { color:rgba(123,47,255,.7); }
    .lsc-msg.recv .lsc-msg-nick { color:rgba(0,212,255,.6); }
    .lsc-msg .lsc-time {
      display:block; font-size:.5rem; color:rgba(255,255,255,.25);
      margin-top:.2rem; text-align:right;
    }
    .lsc-system {
      text-align:center; font-size:.65rem; color:rgba(0,212,255,.4);
      letter-spacing:.08em; padding:.3rem 0;
    }
    .lsc-typing {
      font-size:.65rem; color:rgba(0,212,255,.35); font-style:italic;
      padding:0 .8rem; min-height:1rem;
    }

    .lsc-input-area {
      display:flex; border-top:1px solid rgba(0,212,255,.12);
    }
    .lsc-input-area input {
      flex:1; padding:.7rem .8rem; background:transparent; border:none;
      color:#fff; font-family:inherit; font-size:.8rem; outline:none;
    }
    .lsc-input-area input::placeholder { color:rgba(255,255,255,.2); }
    .lsc-input-area input:disabled { opacity:.3; }
    .lsc-send {
      background:transparent; border:none; border-left:1px solid rgba(0,212,255,.12);
      color:#00d4ff; font-family:inherit; font-size:.7rem; font-weight:700;
      letter-spacing:.12em; text-transform:uppercase; padding:0 1rem;
      cursor:pointer; transition:background .3s;
    }
    .lsc-send:hover { background:rgba(0,212,255,.06); }
    .lsc-send:disabled { opacity:.3; cursor:default; }

    @media (max-width:500px) {
      #lsc-window { width:calc(100vw - 1.5rem); right:.75rem; bottom:5rem; height:55vh; }
    }

    .lsc-emoji-btn, .lsc-gif-btn {
      background:transparent; border:none; cursor:pointer;
      padding:0 .3rem; opacity:.5; transition:opacity .3s; flex-shrink:0;
    }
    .lsc-emoji-btn:hover, .lsc-gif-btn:hover { opacity:1; }
    .lsc-emoji-btn { font-size:1.1rem; line-height:1; }
    .lsc-gif-btn {
      font-size:.55rem; font-weight:700; color:#00d4ff;
      font-family:inherit; letter-spacing:.05em;
      border:1px solid rgba(0,212,255,.25); border-radius:3px;
      padding:.2rem .35rem;
    }

    .lsc-emoji-picker {
      display:none; height:180px; flex-direction:column;
      border-top:1px solid rgba(0,212,255,.15);
      background:#0a1628; flex-shrink:0; overflow:hidden;
    }
    .lsc-emoji-picker.open { display:flex; }
    .lsc-emoji-tabs {
      display:flex; border-bottom:1px solid rgba(0,212,255,.08);
      flex-shrink:0; overflow-x:auto; scrollbar-width:none;
    }
    .lsc-emoji-tabs::-webkit-scrollbar { display:none; }
    .lsc-emoji-tab {
      background:transparent; border:none; border-bottom:2px solid transparent;
      padding:.35rem .45rem; font-size:.85rem; cursor:pointer; opacity:.4;
      transition:opacity .3s, border-color .3s; flex-shrink:0;
    }
    .lsc-emoji-tab:hover { opacity:.7; }
    .lsc-emoji-tab.active { opacity:1; border-bottom-color:#00d4ff; }
    .lsc-emoji-grid {
      flex:1; overflow-y:auto; padding:.3rem;
      display:grid; grid-template-columns:repeat(7,1fr);
      gap:.05rem; align-content:start;
      scrollbar-width:thin; scrollbar-color:rgba(0,212,255,.15) transparent;
    }
    .lsc-emoji-grid button {
      background:transparent; border:none; font-size:1.05rem;
      cursor:pointer; padding:.2rem; border-radius:4px;
      transition:background .15s; line-height:1.2;
    }
    .lsc-emoji-grid button:hover { background:rgba(0,212,255,.1); }

    .lsc-gif-panel {
      display:none; flex:1; flex-direction:column;
      background:#0a1628; overflow:hidden;
    }
    .lsc-gif-panel.open { display:flex; }
    .lsc-gif-header {
      display:flex; align-items:center; gap:.3rem;
      padding:.4rem; border-bottom:1px solid rgba(0,212,255,.1); flex-shrink:0;
    }
    .lsc-gif-search {
      flex:1; padding:.35rem .5rem; background:rgba(0,212,255,.04);
      border:1px solid rgba(0,212,255,.12); color:#fff;
      font-family:inherit; font-size:.72rem; outline:none; border-radius:3px;
    }
    .lsc-gif-search:focus { border-color:#00d4ff; }
    .lsc-gif-search::placeholder { color:rgba(255,255,255,.2); }
    .lsc-gif-close-btn {
      background:transparent; border:none; color:rgba(255,255,255,.4);
      font-size:1.1rem; cursor:pointer; padding:0 .3rem; transition:color .3s;
    }
    .lsc-gif-close-btn:hover { color:#fff; }
    .lsc-gif-grid {
      flex:1; overflow-y:auto; padding:.3rem;
      display:grid; grid-template-columns:repeat(2,1fr);
      gap:.3rem; align-content:start;
      scrollbar-width:thin; scrollbar-color:rgba(0,212,255,.15) transparent;
    }
    .lsc-gif-item {
      cursor:pointer; border-radius:4px; overflow:hidden;
      border:1px solid transparent; transition:border-color .2s;
    }
    .lsc-gif-item:hover { border-color:rgba(0,212,255,.3); }
    .lsc-gif-item img { width:100%; display:block; }
    .lsc-gif-attr {
      text-align:center; font-size:.4rem; color:rgba(255,255,255,.15);
      padding:.2rem; letter-spacing:.15em; text-transform:uppercase; flex-shrink:0;
    }
    .lsc-gif-loading {
      text-align:center; padding:2rem; color:rgba(0,212,255,.3);
      font-size:.65rem; letter-spacing:.1em;
    }
    .lsc-messages.gif-hide { display:none; }
    .lsc-typing.gif-hide { display:none; }

    .lsc-msg img.lsc-gif-msg-img {
      max-width:100%; border-radius:6px; display:block;
      margin-top:.15rem; max-height:150px;
    }
  `;
  document.head.appendChild(css);

  // --- Persistent user ID ---
  let myUserId = localStorage.getItem('lsc_uid');
  if (!myUserId) {
    myUserId = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem('lsc_uid', myUserId);
  }

  // --- DOM ---
  const bubble = document.createElement('button');
  bubble.id = 'lsc-bubble';
  bubble.innerHTML = `
    <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/><path d="M7 9h2v2H7zm4 0h2v2h-2zm4 0h2v2h-2z"/></svg>
    <span id="lsc-badge"></span>
  `;
  document.body.appendChild(bubble);

  const win = document.createElement('div');
  win.id = 'lsc-window';
  win.innerHTML = `
    <div class="lsc-nick-screen" id="lsc-nick-screen">
      <p class="lsc-nick-title">// random chat</p>
      <h3 class="lsc-nick-heading">Choose a <em>Nickname</em></h3>
      <input type="text" class="lsc-nick-input" id="lsc-nick-input"
        placeholder="Your nickname..." maxlength="20" autocomplete="off">
      <button class="lsc-nick-go" id="lsc-nick-go" disabled>New Chat</button>
      <p class="lsc-nick-hint">You'll be paired with a random stranger</p>
      <div class="lsc-history-section" id="lsc-history-section">
        <div class="lsc-history-divider">Recent Chats</div>
        <div id="lsc-history-list"></div>
      </div>
    </div>
    <div class="lsc-chat-screen" id="lsc-chat-screen">
      <div class="lsc-header">
        <div class="lsc-status">
          <span class="lsc-dot searching" id="lsc-dot"></span>
          <span id="lsc-status-text">Connecting...</span>
        </div>
        <div class="lsc-header-btns">
          <button class="lsc-hbtn" id="lsc-new">New</button>
          <button class="lsc-hbtn" id="lsc-back">Back</button>
          <button class="lsc-hbtn lsc-close" id="lsc-close">&times;</button>
        </div>
      </div>
      <div class="lsc-online" id="lsc-online"></div>
      <div class="lsc-messages" id="lsc-messages"></div>
      <div class="lsc-gif-panel" id="lsc-gif-panel">
        <div class="lsc-gif-header">
          <input type="text" class="lsc-gif-search" id="lsc-gif-search" placeholder="Search GIFs..." autocomplete="off">
          <button class="lsc-gif-close-btn" id="lsc-gif-close">&times;</button>
        </div>
        <div class="lsc-gif-grid" id="lsc-gif-grid"></div>
        <div class="lsc-gif-attr">Powered by GIPHY</div>
      </div>
      <div class="lsc-typing" id="lsc-typing"></div>
      <div class="lsc-emoji-picker" id="lsc-emoji-picker">
        <div class="lsc-emoji-tabs" id="lsc-emoji-tabs"></div>
        <div class="lsc-emoji-grid" id="lsc-emoji-grid"></div>
      </div>
      <div class="lsc-input-area">
        <button class="lsc-emoji-btn" id="lsc-emoji-btn">😊</button>
        <button class="lsc-gif-btn" id="lsc-gif-btn">GIF</button>
        <input type="text" id="lsc-input" placeholder="Type a message..." disabled>
        <button class="lsc-send" id="lsc-send" disabled>Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(win);

  // --- Refs ---
  const nickScreen = document.getElementById('lsc-nick-screen');
  const chatScreen = document.getElementById('lsc-chat-screen');
  const nickInput = document.getElementById('lsc-nick-input');
  const nickGo = document.getElementById('lsc-nick-go');
  const historySection = document.getElementById('lsc-history-section');
  const historyList = document.getElementById('lsc-history-list');
  const dot = document.getElementById('lsc-dot');
  const statusText = document.getElementById('lsc-status-text');
  const onlineEl = document.getElementById('lsc-online');
  const messagesEl = document.getElementById('lsc-messages');
  const typingEl = document.getElementById('lsc-typing');
  const inputEl = document.getElementById('lsc-input');
  const sendBtn = document.getElementById('lsc-send');
  const badge = document.getElementById('lsc-badge');
  const emojiPicker = document.getElementById('lsc-emoji-picker');
  const emojiTabsEl = document.getElementById('lsc-emoji-tabs');
  const emojiGridEl = document.getElementById('lsc-emoji-grid');
  const emojiBtnEl = document.getElementById('lsc-emoji-btn');
  const gifBtnEl = document.getElementById('lsc-gif-btn');
  const gifPanel = document.getElementById('lsc-gif-panel');
  const gifSearchEl = document.getElementById('lsc-gif-search');
  const gifGridEl = document.getElementById('lsc-gif-grid');

  let chatOpen = false;
  let paired = false;
  let searching = false;
  let myNick = '';
  let partnerNick = '';
  let typingTimeout = null;
  let lastTypingEmit = 0;
  let gifDebounce = null;

  const savedNick = localStorage.getItem('lsc_nick');
  if (savedNick) nickInput.value = savedNick;

  // --- Toggle ---
  bubble.addEventListener('click', () => {
    chatOpen = !chatOpen;
    win.classList.toggle('open', chatOpen);
    if (chatOpen) {
      badge.style.display = 'none';
      if (!socket.connected) {
        socket.connect();
      }
      if (myNick && chatScreen.classList.contains('active')) inputEl.focus();
      else nickInput.focus();
    }
  });
  document.getElementById('lsc-close').addEventListener('click', () => {
    chatOpen = false;
    win.classList.remove('open');
  });
  document.getElementById('lsc-new').addEventListener('click', () => {
    messagesEl.innerHTML = '';
    typingEl.textContent = '';
    partnerNick = '';
    searching = true;
    if (myNick) {
      socket.emit('set-nick', { nick: myNick, userId: myUserId, search: true });
    } else {
      socket.emit('new-chat');
    }
  });
  document.getElementById('lsc-back').addEventListener('click', () => {
    showNickScreen();
    socket.emit('get-history');
  });

  // --- Screens ---
  function showNickScreen() {
    chatScreen.classList.remove('active');
    nickScreen.classList.remove('hidden');
    searching = false;
    nickInput.focus();
  }

  function showChatScreen() {
    nickScreen.classList.add('hidden');
    chatScreen.classList.add('active');
    messagesEl.innerHTML = '';
    typingEl.textContent = '';
    inputEl.focus();
  }

  // --- Nickname ---
  nickInput.addEventListener('input', () => {
    nickGo.disabled = !nickInput.value.trim();
  });
  nickGo.disabled = !nickInput.value.trim();

  function submitNick() {
    const nick = nickInput.value.trim();
    if (!nick) return;
    myNick = nick;
    localStorage.setItem('lsc_nick', myNick);
    if (!socket.connected) {
      socket.connect();
    }
    searching = true;
    showChatScreen();
    socket.emit('set-nick', { nick: myNick, userId: myUserId, search: true });
  }

  nickGo.addEventListener('click', submitNick);
  nickInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitNick();
  });

  // --- History ---
  function renderHistory(items) {
    historyList.innerHTML = '';
    if (!items || items.length === 0) {
      historySection.classList.remove('visible');
      return;
    }
    historySection.classList.add('visible');
    items.forEach((item) => {
      const el = document.createElement('div');
      el.className = 'lsc-history-item';
      el.dataset.room = item.roomId;

      const ago = timeAgo(item.lastTime);
      const dotClass = item.partnerOnline ? 'on' : 'off';

      el.innerHTML =
        `<div class="lsc-history-item-info">` +
          `<div class="lsc-history-item-nick">${esc(item.partnerNick)} <span class="lsc-online-dot ${dotClass}"></span></div>` +
          `<div class="lsc-history-item-preview">${esc(item.lastMessage) || 'No messages'}</div>` +
        `</div>` +
        `<div class="lsc-history-item-time">${ago}</div>`;

      el.addEventListener('click', () => resumeRoom(item.roomId));
      historyList.appendChild(el);
    });
  }

  function resumeRoom(roomId) {
    myNick = nickInput.value.trim() || myNick;
    if (myNick) {
      localStorage.setItem('lsc_nick', myNick);
      socket.emit('set-nick', { nick: myNick, userId: myUserId });
    }
    showChatScreen();
    setStatus('searching', 'Reconnecting...');
    socket.emit('resume-room', roomId);
  }

  // --- Helpers ---
  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function timeStr(ts) {
    const d = ts ? new Date(ts) : new Date();
    return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
  }

  function timeAgo(ts) {
    const diff = Date.now() - ts;
    const min = Math.floor(diff / 60000);
    if (min < 1) return 'now';
    if (min < 60) return min + 'm';
    const hr = Math.floor(min / 60);
    if (hr < 24) return hr + 'h';
    return Math.floor(hr / 24) + 'd';
  }

  function addMessage(text, type, nick, time) {
    const div = document.createElement('div');
    if (type === 'system') {
      div.className = 'lsc-system';
      div.textContent = text;
    } else {
      div.className = 'lsc-msg ' + type;
      if (nick) {
        const nameEl = document.createElement('span');
        nameEl.className = 'lsc-msg-nick';
        nameEl.textContent = nick;
        div.appendChild(nameEl);
      }
      const span = document.createElement('span');
      span.textContent = text;
      div.appendChild(span);
      const timeEl = document.createElement('span');
      timeEl.className = 'lsc-time';
      timeEl.textContent = timeStr(time);
      div.appendChild(timeEl);
    }
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function setStatus(state, text) {
    dot.className = 'lsc-dot ' + state;
    statusText.textContent = text;
    const canType = state === 'connected';
    inputEl.disabled = !canType;
    sendBtn.disabled = !canType;
    paired = canType;
    if (!canType) typingEl.textContent = '';
  }

  function addGifMessage(url, type, nick, time) {
    const div = document.createElement('div');
    div.className = 'lsc-msg ' + type;
    if (nick) {
      const nameEl = document.createElement('span');
      nameEl.className = 'lsc-msg-nick';
      nameEl.textContent = nick;
      div.appendChild(nameEl);
    }
    const img = document.createElement('img');
    img.className = 'lsc-gif-msg-img';
    img.src = url;
    img.alt = 'GIF';
    img.loading = 'lazy';
    div.appendChild(img);
    const timeEl = document.createElement('span');
    timeEl.className = 'lsc-time';
    timeEl.textContent = timeStr(time);
    div.appendChild(timeEl);
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // --- Socket.IO ---
  const socket = io({ autoConnect: false });

  socket.on('connect', () => {
    if (myNick) {
      socket.emit('set-nick', { nick: myNick, userId: myUserId, search: searching });
      socket.emit('get-history');
    }
  });

  socket.on('waiting', () => {
    setStatus('searching', 'Waiting for someone...');
    addMessage('Looking for someone to chat with...', 'system');
  });

  socket.on('paired', (data) => {
    searching = false;
    partnerNick = (data && data.nick) || 'Anonymous';
    setStatus('connected', partnerNick);
    addMessage('You are now chatting with ' + partnerNick + '.', 'system');
  });

  socket.on('resumed', (data) => {
    searching = false;
    partnerNick = data.partnerNick || 'Unknown';

    messagesEl.innerHTML = '';
    if (data.messages && data.messages.length > 0) {
      data.messages.forEach((m) => {
        const msgType = m.from === myUserId ? 'sent' : 'recv';
        const nick = m.from === myUserId ? myNick : partnerNick;
        if (m.type === 'gif') {
          addGifMessage(m.url, msgType, nick, m.time);
        } else {
          addMessage(m.text, msgType, nick, m.time);
        }
      });
    }

    if (data.partnerOnline) {
      setStatus('connected', partnerNick);
      addMessage(partnerNick + ' is online.', 'system');
    } else {
      setStatus('offline', partnerNick + ' (offline)');
      addMessage(partnerNick + ' is offline. You can wait or send messages.', 'system');
      inputEl.disabled = false;
      sendBtn.disabled = false;
    }
  });

  socket.on('partner-rejoined', (nick) => {
    partnerNick = nick;
    setStatus('connected', partnerNick);
    addMessage(partnerNick + ' reconnected!', 'system');
  });

  socket.on('resume-error', (msg) => {
    addMessage(msg, 'system');
    setStatus('disconnected', 'Unavailable');
  });

  socket.on('message', (data) => {
    typingEl.textContent = '';
    const text = typeof data === 'string' ? data : data.text;
    const nick = (typeof data === 'object' && data.nick) ? data.nick : partnerNick;
    addMessage(text, 'recv', nick);
    if (!chatOpen) badge.style.display = 'block';
  });

  socket.on('gif', (data) => {
    typingEl.textContent = '';
    const url = typeof data === 'string' ? data : data.url;
    const nick = (typeof data === 'object' && data.nick) ? data.nick : partnerNick;
    addGifMessage(url, 'recv', nick);
    if (!chatOpen) badge.style.display = 'block';
  });

  socket.on('partner-typing', () => {
    typingEl.textContent = partnerNick + ' is typing...';
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => { typingEl.textContent = ''; }, 2500);
  });

  socket.on('partner-left', () => {
    setStatus('offline', partnerNick + ' (offline)');
    addMessage(partnerNick + ' has disconnected.', 'system');
  });

  socket.on('online-count', (n) => {
    onlineEl.textContent = n + ' online';
  });

  socket.on('history', (items) => {
    renderHistory(items);
  });

  socket.on('disconnect', () => {
    setStatus('disconnected', 'Connection lost');
    addMessage('Connection lost. Reconnecting...', 'system');
  });

  socket.on('reconnect', () => {
    addMessage('Reconnected.', 'system');
  });

  // --- Send ---
  function sendMessage() {
    const msg = inputEl.value.trim();
    if (!msg || inputEl.disabled) return;
    socket.emit('message', msg);
    addMessage(msg, 'sent', myNick);
    inputEl.value = '';
    inputEl.focus();
  }

  sendBtn.addEventListener('click', sendMessage);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  inputEl.addEventListener('input', () => {
    if (inputEl.disabled) return;
    const now = Date.now();
    if (now - lastTypingEmit > 1500) {
      socket.emit('typing');
      lastTypingEmit = now;
    }
  });

  // --- Emoji Picker ---
  const EMOJIS = [
    { icon:'😊', items:['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','😉','😊','😇','🥰','😍','🤩','😘','😋','😛','😜','🤪','😝','🤗','🤔','🤫','🤐','😏','😒','🙄','😬','😌','😔','😪','😴','😷','🤢','🤮','🥵','🥶','🤯','😎','🥳','😤','😡','🤬','😈','💀','💩','🤡','👻','👽','🤖'] },
    { icon:'👋', items:['👋','🤚','✋','🖖','👌','🤌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','💪'] },
    { icon:'❤️', items:['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❤️‍🔥','💕','💞','💓','💗','💖','💘','💝'] },
    { icon:'🐶', items:['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐔','🐧','🦅','🦉','🐺','🦄','🐝','🦋','🐙','🐠','🐬','🐳'] },
    { icon:'🍔', items:['🍎','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🥝','🍅','🥑','🌮','🍕','🍔','🍟','🌭','🥪','🍿','🍩','🎂','🍫','☕','🍺','🍷'] },
    { icon:'⚽', items:['⚽','🏀','🏈','⚾','🎾','🏐','🎱','🎯','🎮','🕹️','🎲','🎭','🎨','🎬','🎤','🎧','🎵','🎶'] },
    { icon:'🔥', items:['🔥','⭐','🌟','💫','✨','⚡','💥','🎉','🎊','🏆','🥇','✅','❌','💯','❓','❗','💤','💬','👀','💢'] }
  ];

  let activeEmojiCat = 0;

  EMOJIS.forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.className = 'lsc-emoji-tab' + (i === 0 ? ' active' : '');
    btn.textContent = cat.icon;
    btn.addEventListener('click', () => {
      activeEmojiCat = i;
      emojiTabsEl.querySelectorAll('.lsc-emoji-tab').forEach((t, j) => t.classList.toggle('active', j === i));
      renderEmojiGrid();
    });
    emojiTabsEl.appendChild(btn);
  });

  function renderEmojiGrid() {
    emojiGridEl.innerHTML = '';
    EMOJIS[activeEmojiCat].items.forEach(em => {
      const btn = document.createElement('button');
      btn.textContent = em;
      btn.addEventListener('click', () => {
        inputEl.value += em;
        inputEl.focus();
      });
      emojiGridEl.appendChild(btn);
    });
  }
  renderEmojiGrid();

  emojiBtnEl.addEventListener('click', () => {
    if (gifPanel.classList.contains('open')) closeGifPanel();
    emojiPicker.classList.toggle('open');
  });

  // --- GIF Panel ---
  gifBtnEl.addEventListener('click', () => {
    if (gifPanel.classList.contains('open')) {
      closeGifPanel();
    } else {
      openGifPanel();
    }
  });

  document.getElementById('lsc-gif-close').addEventListener('click', closeGifPanel);

  function openGifPanel() {
    emojiPicker.classList.remove('open');
    messagesEl.classList.add('gif-hide');
    typingEl.classList.add('gif-hide');
    gifPanel.classList.add('open');
    gifSearchEl.value = '';
    gifSearchEl.focus();
    loadTrendingGifs();
  }

  function closeGifPanel() {
    gifPanel.classList.remove('open');
    messagesEl.classList.remove('gif-hide');
    typingEl.classList.remove('gif-hide');
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function loadTrendingGifs() {
    gifGridEl.innerHTML = '<div class="lsc-gif-loading">Loading...</div>';
    socket.emit('gif-trending', {}, (res) => {
      if (res && res.gifs && res.gifs.length) renderGifResults(res.gifs);
      else gifGridEl.innerHTML = '<div class="lsc-gif-loading">GIFs not available</div>';
    });
  }

  function searchGifsQuery(q) {
    gifGridEl.innerHTML = '<div class="lsc-gif-loading">Searching...</div>';
    socket.emit('gif-search', { q }, (res) => {
      if (res && res.gifs) renderGifResults(res.gifs);
      else gifGridEl.innerHTML = '<div class="lsc-gif-loading">No results</div>';
    });
  }

  function renderGifResults(gifs) {
    gifGridEl.innerHTML = '';
    if (!gifs.length) {
      gifGridEl.innerHTML = '<div class="lsc-gif-loading">No GIFs found</div>';
      return;
    }
    gifs.forEach(g => {
      const item = document.createElement('div');
      item.className = 'lsc-gif-item';
      const img = document.createElement('img');
      img.src = g.thumb;
      img.alt = g.title || 'GIF';
      img.loading = 'lazy';
      item.appendChild(img);
      item.addEventListener('click', () => {
        if (!inputEl.disabled) {
          socket.emit('gif', g.url);
          addGifMessage(g.url, 'sent', myNick);
        }
        closeGifPanel();
      });
      gifGridEl.appendChild(item);
    });
  }

  gifSearchEl.addEventListener('input', () => {
    clearTimeout(gifDebounce);
    const q = gifSearchEl.value.trim();
    if (!q) { loadTrendingGifs(); return; }
    gifDebounce = setTimeout(() => searchGifsQuery(q), 400);
  });

  gifSearchEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeGifPanel();
  });
})();
