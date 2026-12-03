/* =========================================================
   CONFIGURAÇÃO DO SITE — troque tudo aqui, num lugar só
   ========================================================= */

// TROCAR: DDD + número do WhatsApp, só dígitos e SEM o 55. Ex.: "11987654321"
const WHATSAPP_NUMBER = "PLACEHOLDER";

const CONFIG = {
  // TROCAR: DDD + número para o botão "Ligar", só dígitos e sem o 55. Ex.: "1133334444"
  telefone: "PLACEHOLDER",
  // TROCAR: como o telefone aparece escrito no site
  telefoneExibicao: "TROCAR: (00) 0000-0000",

  // TROCAR: endereço e horário (use \n para quebrar a linha)
  endereco: "TROCAR: Rua, número – Bairro\nCidade – UF",
  horario: "TROCAR: Segunda a sexta, das 0h às 0h\nSábado, das 0h às 0h",

  // TROCAR: links completos das redes sociais
  instagram: "https://www.instagram.com/PLACEHOLDER",
  facebook: "https://www.facebook.com/PLACEHOLDER",
  // TROCAR: link da página de avaliações no Google (Google Maps > a empresa > Avaliações > Compartilhar)
  googleAvaliacoes: "https://www.google.com/maps/search/Retificadora+Trindade",

  // TROCAR: Google Maps > Compartilhar > Incorporar um mapa > copie SÓ o endereço que está dentro de src="..."
  mapaEmbedUrl: "",

  // TROCAR: vendedores. Cada um tem o próprio botão de WhatsApp.
  // Deixe "whatsapp" vazio para usar o número principal. Para mais vendedores, copie uma linha.
  vendedores: [
    { nome: "TROCAR: Nome do vendedor", funcao: "Vendedor técnico", whatsapp: "", foto: "assets/img/vendedor-1.webp" },
    { nome: "TROCAR: Nome do vendedor", funcao: "Vendedor técnico", whatsapp: "", foto: "assets/img/vendedor-2.webp" },
  ],
};

/* =========================================================
   Daqui para baixo não precisa mexer
   ========================================================= */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const root = document.documentElement;

function digits(value) {
  const d = String(value || "").replace(/\D/g, "");
  return d || String(value || "");
}

function waLink(message, number = WHATSAPP_NUMBER) {
  return `https://wa.me/55${digits(number)}?text=${encodeURIComponent(message)}`;
}

/* ---------- Vendedores ---------- */
function renderSellers() {
  const list = $("#vendedores");
  if (!list) return;
  if (!CONFIG.vendedores.length) {
    list.previousElementSibling?.remove(); // título "Ou fale direto com um vendedor"
    list.remove();
    return;
  }
  list.innerHTML = CONFIG.vendedores
    .map((v, i) => {
      const msg = `Olá, ${v.nome}! Vim pelo site e quero um orçamento de retífica.`;
      return `
      <li class="seller">
        <div class="seller__photo">
          <svg class="ic" aria-hidden="true"><use href="#i-user"/></svg>
          <img src="${v.foto}" alt="Foto de ${v.nome}" width="112" height="112" loading="lazy" decoding="async">
        </div>
        <div class="seller__info">
          <strong>${v.nome}</strong>
          <span>${v.funcao}</span>
        </div>
        <a class="btn btn--grad" href="#contato" data-wa="${msg.replace(/"/g, "&quot;")}" ${v.whatsapp ? `data-wa-number="${v.whatsapp}"` : ""} aria-label="Chamar ${v.nome} no WhatsApp (vendedor ${i + 1})">
          <svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>WhatsApp
        </a>
      </li>`;
    })
    .join("");
}

/* ---------- Links de WhatsApp, telefone, redes e textos ---------- */
function wireContacts() {
  $$("[data-wa]").forEach((a) => {
    a.href = waLink(a.dataset.wa, a.dataset.waNumber || WHATSAPP_NUMBER);
    a.target = "_blank";
    a.rel = "noopener";
  });

  $$("[data-tel]").forEach((a) => {
    a.href = `tel:+55${digits(CONFIG.telefone)}`;
  });

  $$("[data-social]").forEach((a) => {
    const url = CONFIG[a.dataset.social];
    if (url) a.href = url;
  });

  $$("[data-info]").forEach((el) => {
    const value = CONFIG[el.dataset.info];
    if (value) el.textContent = value;
  });

  if (CONFIG.mapaEmbedUrl) {
    const map = $("#mapa");
    map.innerHTML = "";
    const frame = document.createElement("iframe");
    frame.src = CONFIG.mapaEmbedUrl;
    frame.title = "Mapa com a localização da Retificadora Trindade";
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    map.appendChild(frame);
  }

  const year = $("#ano");
  if (year) year.textContent = new Date().getFullYear();
}

/* ---------- Fotos que ainda não chegaram: mostra o placeholder ---------- */
function watchPlaceholders() {
  $$(".ph img, .seller__photo img").forEach((img) => {
    const fail = () => { img.hidden = true; };
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener("error", fail, { once: true });
  });
}

/* ---------- Cabeçalho e menu ---------- */
function wireHeader() {
  const header = $(".site-header");
  const nav = $("#menu");
  const toggle = $("#menu-toggle");

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    root.classList.toggle("is-locked", open);
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 1101px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });
}

/* ---------- Elementos aparecem suavemente ao rolar a página ---------- */
function initReveal() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) return;

  // Grupos: os itens de um mesmo grupo entram um pouco depois do outro (efeito cascata)
  const groups = [
    ".section__head",
    ".audience__card",
    ".engines__item",
    ".tests__item",
    ".steps__item",
    ".years",
    ".reasons__item",
    ".review",
    ".section__cta",
    ".contact__main > *",
    ".contact__info > *",
    ".footer__grid > *",
  ];

  const items = [];
  groups.forEach((sel) => {
    $$(sel).forEach((el) => {
      const index = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.classList.add("reveal");
      el.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 70}ms`);
      items.push(el);
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);
        el.classList.add("is-in");
        // depois de aparecer, devolve o elemento ao normal (hover sem atraso)
        const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
        setTimeout(() => {
          el.classList.remove("reveal", "is-in");
          el.style.removeProperty("--reveal-delay");
        }, 750 + delay);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}

/* =========================================================
   LOOP DO MOTOR NO HERO (frames em assets/img/framesHero)
   Começa quando a abertura termina e roda para sempre.
   - Os frames originais têm um zoom de câmera (~10%); cada frame é
     desfeito com a tabela HERO_STAB, então o motor fica parado no lugar.
   - Sempre para a frente (nunca de trás para a frente) e com mistura entre
     frames vizinhos, para o movimento ficar macio e não parecer vídeo.
   - Na volta do loop, o fim (luzes fortes) se dissolve no começo,
     sem corte: parece um pulso de luz que se repete.
   ========================================================= */
const HERO_LOOP = {
  pasta: "assets/img/framesHero/",
  total: 96,  // frame_001.webp ... frame_096.webp
  fps: 18,    // velocidade (menor = mais calmo)
  mistura: 30 // quantos frames do fim se dissolvem no começo
};

// escala, deslocamento x, deslocamento y de cada frame (medido nos próprios frames)
// prettier-ignore
const HERO_STAB = [1.0000,0.0,0.0,0.9999,0.1,0.0,0.9997,0.1,0.1,0.9993,0.4,0.2,0.9986,0.9,0.5,0.9982,1.1,0.6,0.9979,1.3,0.7,0.9975,1.5,0.9,0.9969,1.9,1.1,0.9964,2.2,1.2,0.9960,2.5,1.4,0.9954,2.8,1.6,0.9949,3.2,1.8,0.9943,3.5,2.0,0.9938,3.8,2.2,0.9932,4.2,2.4,0.9924,4.7,2.7,0.9918,5.0,2.9,0.9913,5.3,3.1,0.9907,5.7,3.3,0.9899,6.2,3.6,0.9892,6.6,3.8,0.9885,7.1,3.9,0.9879,7.4,4.2,0.9870,8.0,4.5,0.9858,8.7,5.0,0.9850,9.2,5.2,0.9842,9.7,5.5,0.9833,10.3,5.8,0.9826,10.7,6.1,0.9819,11.2,6.4,0.9811,11.6,6.7,0.9800,12.2,7.2,0.9792,12.8,7.4,0.9783,13.4,7.7,0.9774,13.8,8.1,0.9763,14.6,8.5,0.9755,15.1,8.7,0.9745,15.7,9.1,0.9736,16.3,9.4,0.9726,16.8,9.8,0.9715,17.5,10.2,0.9706,18.1,10.5,0.9696,18.7,10.8,0.9685,19.4,11.3,0.9675,20.1,11.6,0.9663,20.8,12.0,0.9654,21.4,12.4,0.9642,22.1,12.8,0.9631,22.8,13.2,0.9620,23.5,13.5,0.9610,24.1,14.0,0.9598,24.9,14.3,0.9586,25.6,14.8,0.9576,26.3,15.1,0.9565,26.9,15.6,0.9552,27.7,16.1,0.9541,28.4,16.5,0.9530,29.2,16.8,0.9519,29.9,17.2,0.9498,31.1,18.0,0.9486,32.0,18.4,0.9473,32.6,18.9,0.9461,33.4,19.3,0.9449,34.2,19.8,0.9438,34.9,20.1,0.9426,35.6,20.6,0.9414,36.4,21.0,0.9402,37.1,21.4,0.9390,37.9,21.9,0.9378,38.7,22.3,0.9364,39.5,22.8,0.9351,40.4,23.2,0.9341,41.0,23.6,0.9327,41.9,24.0,0.9315,42.6,24.4,0.9301,43.5,24.9,0.9289,44.3,25.4,0.9277,45.1,25.8,0.9266,45.7,26.2,0.9252,46.7,26.7,0.9239,47.5,27.1,0.9227,48.3,27.6,0.9213,49.1,28.1,0.9192,50.4,29.0,0.9178,51.3,29.4,0.9166,52.1,29.8,0.9153,52.9,30.2,0.9140,53.8,30.7,0.9128,54.5,31.1,0.9115,55.4,31.6,0.9104,56.0,32.2,0.9091,56.8,32.5,0.9078,57.7,32.9,0.9059,58.8,33.7,0.9051,59.4,33.9];

// Baixa os frames em ordem (o primeiro antes). Chamado assim que o vídeo de
// abertura começa a tocar, para tudo estar pronto quando o motor parar no hero.
let heroFrames = null;
function preloadHeroFrames() {
  if (heroFrames) return heroFrames;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const name = (i) => `${HERO_LOOP.pasta}frame_${String(i + 1).padStart(3, "0")}.webp`;
  heroFrames = { imgs: [], ready: [], failed: false, onFirst: null };
  for (let i = 0; i < HERO_LOOP.total; i++) {
    const img = new Image();
    img.decoding = "async";
    img.src = name(i);
    heroFrames.imgs.push(img);
    heroFrames.ready.push(false);
    const ok = () => {
      heroFrames.ready[i] = true;
      if (i === 0 && heroFrames.onFirst) heroFrames.onFirst();
    };
    const fail = () => { heroFrames.failed = true; };
    if (img.decode) img.decode().then(ok, fail);
    else { img.onload = ok; img.onerror = fail; }
  }
  return heroFrames;
}

let heroLoopStarted = false;
function startHeroLoop() {
  if (heroLoopStarted) return;
  heroLoopStarted = true;

  const canvas = $("#hero-loop");
  if (!canvas || !canvas.getContext) return;
  const F = preloadHeroFrames(); // se ainda não começou a baixar, começa agora
  if (!F) return;

  const ctx = canvas.getContext("2d");
  const N = HERO_LOOP.total;
  const K = Math.min(HERO_LOOP.mistura, N - 2);
  const L = N - K; // tamanho de um ciclo, em frames
  const W = canvas.width;
  const H = canvas.height;
  const { imgs, ready } = F;
  const smooth = (x) => x * x * (3 - 2 * x);

  // desenha o frame i (pode ser fracionado) já sem o zoom
  function frame(i, alpha) {
    if (alpha <= 0.001) return;
    const a = Math.floor(i);
    const b = Math.min(a + 1, N - 1);
    const f = i - a;
    one(a, alpha);
    if (f > 0.001 && b !== a) one(b, alpha * f);
  }
  function one(i, alpha) {
    if (!ready[i]) return;
    const s = HERO_STAB[i * 3];
    ctx.globalAlpha = alpha;
    ctx.setTransform(s, 0, 0, s, HERO_STAB[i * 3 + 1], HERO_STAB[i * 3 + 2]);
    ctx.drawImage(imgs[i], 0, 0, W, H);
  }
  function render(q, firstPass) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(imgs[0], 0, 0, W, H); // fundo: preenche as bordas que o zoom desfeito deixa
    frame(q, 1);
    if (!firstPass && q < K) frame(q + L, 1 - smooth(q / K)); // fim se dissolvendo no começo
  }

  let q = 0;
  let firstPass = true;
  let prev = 0;
  let raf = 0;
  let visible = true;

  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    if (F.failed) { stop(); canvas.classList.remove("is-on"); return; } // fica a imagem parada
    const dt = prev ? Math.min(t - prev, 100) : 0;
    prev = t;
    // só avança se o próximo frame já chegou (em rede lenta espera, sem pular)
    const next = q + (dt / 1000) * HERO_LOOP.fps;
    if (firstPass && !ready[Math.min(Math.ceil(next), N - 1)]) return;
    q = next;
    if (q >= L) { q -= L; firstPass = false; }
    render(q, firstPass);
  };

  const play = () => { if (!raf && visible && !document.hidden) { prev = 0; raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const begin = () => {
    render(0, true);
    canvas.classList.add("is-on");
    // Pausa quando o hero sai da tela ou a aba fica escondida (economiza bateria)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        visible ? play() : stop();
      }).observe(canvas);
    }
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : play()));
    play();
  };
  if (ready[0]) begin();
  else F.onFirst = begin;
}

/* =========================================================
   ABERTURA: vídeo -> último quadro -> imagem desliza para a direita -> texto entra
   ========================================================= */
function runIntro() {
  const intro = $("#intro");
  const video = $("#intro-video");
  const skip = $("#intro-skip");
  const media = $("#hero-media");
  const blocked = [$(".skip-link"), $(".site-header"), $("main"), $(".footer"), $(".wa-float"), $(".mobile-bar")];

  const setInert = (on) => blocked.forEach((el) => el && (el.inert = on));

  let done = false;
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  // Sem animação: estado final do hero direto (movimento reduzido, vídeo com erro, autoplay bloqueado)
  const finalState = () => {
    done = true;
    clearTimers();
    window.removeEventListener("resize", coverMedia);
    document.removeEventListener("keydown", onKey);
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    intro?.remove();
    root.classList.add("no-anim");
    media.classList.remove("is-cover", "is-moving");
    media.style.transform = "";
    root.classList.remove("is-intro", "is-entering", "is-locked");
    root.classList.add("no-intro");
    setInert(false);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("no-anim")));
    startHeroLoop();
  };

  if (!root.classList.contains("is-intro") || !video) {
    finalState();
    return;
  }

  // A imagem do hero começa exatamente onde o vídeo está:
  // tela deitada = tela cheia (cover); tela em pé = vídeo inteiro na largura, centralizado (igual ao CSS)
  const portrait = window.matchMedia("(max-aspect-ratio: 1/1)");
  const PORTRAIT_ZOOM = 1.5; // mesmo valor do width: 150% do .intro__video no style.css
  function coverMedia() {
    if (done) return;
    media.style.transform = "none";
    const r = media.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = portrait.matches
      ? (vw * PORTRAIT_ZOOM) / r.width
      : Math.max(vw / r.width, vh / r.height);
    const dx = vw / 2 - (r.left + r.width / 2);
    const dy = vh / 2 - (r.top + r.height / 2);
    media.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
  }

  function onKey(e) {
    if (e.key === "Escape") reveal(true);
  }

  function reveal(fromSkip) {
    if (done) return;
    done = true;
    clearTimers();
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", coverMedia);
    video.pause();
    skip.hidden = true;

    // O vídeo sai e fica a imagem idêntica do último quadro, que já está por baixo
    const startMove = () => {
      intro.remove();
      startHeroLoop(); // o motor já começa a se animar enquanto desliza para o lado
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          media.classList.add("is-moving");
          media.classList.remove("is-cover");
          media.style.transform = "";
        });
      });

      let moved = false;
      const afterMove = () => {
        if (moved) return;
        moved = true;
        media.classList.remove("is-moving");
        // cabeçalho e texto entram em sequência
        root.classList.add("is-entering");
        root.classList.remove("is-intro");
        setTimeout(() => {
          root.classList.remove("is-entering", "is-locked");
          setInert(false);
        }, 560);
      };
      media.addEventListener("transitionend", (e) => { if (e.propertyName === "transform") afterMove(); });
      setTimeout(afterMove, 900); // garantia, caso o transitionend não dispare
    };

    if (fromSkip) {
      intro.classList.add("is-fading");
      setTimeout(startMove, 250);
    } else {
      startMove();
    }
  }

  // Prepara: trava a rolagem, volta ao topo, imagem do hero em tela cheia
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  root.classList.add("is-locked");
  setInert(true);
  media.classList.add("is-cover");
  coverMedia();
  window.addEventListener("resize", coverMedia);
  document.addEventListener("keydown", onKey);

  video.addEventListener("ended", () => reveal(false));
  // baixa os frames do loop enquanto a abertura toca (vídeo já carregado, sem disputar banda)
  video.addEventListener("canplaythrough", preloadHeroFrames, { once: true });
  later(preloadHeroFrames, 2500); // garantia, caso o canplaythrough demore
  video.addEventListener("error", finalState);
  skip.addEventListener("click", () => reveal(true));

  // Autoplay bloqueado -> estado final
  const tryPlay = video.play();
  if (tryPlay && typeof tryPlay.catch === "function") {
    tryPlay.catch(() => { if (!done) finalState(); });
  }

  // Vídeo que não começa a tocar em 4 s (rede lenta) -> estado final
  later(() => {
    if (!done && (video.paused || video.readyState < 3)) finalState();
  }, 4000);

  // Limite total: se o vídeo travar no meio, a abertura termina sozinha
  later(() => reveal(false), 12000);
}

/* ---------- Início ---------- */
renderSellers();
wireContacts();
watchPlaceholders();
wireHeader();
initReveal();
runIntro();
