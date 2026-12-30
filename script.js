(function(){
  "use strict";
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Ticker: duplicar o conteúdo para o movimento ser contínuo */
  var track = document.getElementById("tickerTrack");
  if(track && !reduzido){
    var html = track.innerHTML;
    track.innerHTML = html + html + html + html;
  }

  /* Menu móvel */
  var burger = document.getElementById("burger"), menu = document.getElementById("menu");
  burger.addEventListener("click", function(){
    var aberto = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", aberto ? "true" : "false");
    burger.textContent = aberto ? "✕" : "☰";
  });
  menu.addEventListener("click", function(e){
    if(e.target.closest("a")){
      menu.classList.remove("open");
      burger.setAttribute("aria-expanded","false");
      burger.textContent = "☰";
    }
  });

  /* ---------- Acessos: uma vista por link interno ---------- */
  var vistas = {};
  document.querySelectorAll(".view").forEach(function(v){ vistas[v.getAttribute("data-view")] = v; });
  var titulos = {
    "inicio":"Tá Lembido — Nn Fala, Faz !!!",
    "casacos":"Casacos — Tá Lembido",
    "casacos-feminino":"Casacos Feminino — Tá Lembido",
    "casacos-masculino":"Casacos Masculino — Tá Lembido",
    "tshirts":"T-shirts — Tá Lembido",
    "tshirts-feminino":"T-shirts Feminino — Tá Lembido",
    "tshirts-masculino":"T-shirts Masculino — Tá Lembido",
    "meias":"Meias — Tá Lembido",
    "bones":"Bonés e Chapéus — Tá Lembido",
    "sobre":"Sobre a Marca — Tá Lembido",
    "contacto":"Contacto — Tá Lembido"
  };
  var categorias = [
    ["inicio","Início"],["casacos","Casacos"],["tshirts","T-shirts"],
    ["meias","Meias"],["bones","Bonés e Chapéus"],["sobre","Sobre"],["contacto","Contacto"]
  ];
  /* Botões para trocar de categoria dentro de cada vista */
  document.querySelectorAll("[data-chips]").forEach(function(caixa){
    var vista = caixa.closest(".view").getAttribute("data-view");
    categorias.forEach(function(c){
      var a = document.createElement("a");
      a.href = "#" + c[0];
      a.textContent = c[1];
      if(c[0] === vista) a.className = "ativo";
      caixa.appendChild(a);
    });
  });
  var rotaAtual = null;
  function mostrar(){
    var rota = (location.hash || "#inicio").slice(1);
    if(!vistas[rota]) rota = "inicio";
    if(rota === rotaAtual) return;
    rotaAtual = rota;
    Object.keys(vistas).forEach(function(k){
      var v = vistas[k], ativa = k === rota;
      v.hidden = !ativa;
      v.classList.toggle("on", ativa);
    });
    var menuRota = rota.indexOf("casacos-") === 0 ? "casacos" : (rota.indexOf("tshirts-") === 0 ? "tshirts" : rota);
    menu.querySelectorAll("a[data-rota]").forEach(function(a){
      a.classList.toggle("ativo", a.getAttribute("data-rota") === menuRota);
    });
    document.title = titulos[rota] || titulos.inicio;
    window.scrollTo(0, 0);
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded","false");
    burger.textContent = "☰";
  }
  window.addEventListener("hashchange", mostrar);
  mostrar();

  /* ---------- Slides de destaques (página inicial) ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var dotsBox = document.getElementById("dots");
  var counter = document.getElementById("counter");
  var atual = 0, timer = null, DUR = 6500;
  var dots = slides.map(function(_, i){
    var d = document.createElement("button");
    d.className = "dot" + (i === 0 ? " on" : "");
    d.setAttribute("role","tab");
    d.setAttribute("aria-label","Destaque " + (i+1) + " de " + slides.length);
    d.innerHTML = "<i></i>";
    d.addEventListener("click", function(){ ir(i); reiniciar(); });
    dotsBox.appendChild(d);
    return d;
  });
  function ir(i){
    atual = (i + slides.length) % slides.length;
    slides.forEach(function(s, j){
      var on = j === atual;
      s.classList.toggle("on", on);
      if(on){ s.removeAttribute("inert"); s.removeAttribute("aria-hidden"); }
      else{ s.setAttribute("inert",""); s.setAttribute("aria-hidden","true"); }
    });
    dots.forEach(function(d, j){
      d.classList.remove("on"); d.classList.remove("paused");
      if(j === atual){ void d.offsetWidth; d.classList.add("on"); }
    });
    counter.textContent = ("0" + (atual+1)).slice(-2) + " / " + ("0" + slides.length).slice(-2);
  }
  function avancar(){ if(rotaAtual === "inicio") ir(atual + 1); }
  function reiniciar(){
    clearInterval(timer);
    if(!reduzido) timer = setInterval(avancar, DUR);
  }
  document.getElementById("next").addEventListener("click", function(){ ir(atual+1); reiniciar(); });
  document.getElementById("prev").addEventListener("click", function(){ ir(atual-1); reiniciar(); });
  var hero = document.getElementById("slides");
  hero.addEventListener("mouseenter", function(){ clearInterval(timer); dots[atual].classList.add("paused"); });
  hero.addEventListener("mouseleave", function(){ dots[atual].classList.remove("paused"); reiniciar(); });
  var toqueX = null;
  hero.addEventListener("touchstart", function(e){ toqueX = e.touches[0].clientX; }, {passive:true});
  hero.addEventListener("touchend", function(e){
    if(toqueX === null) return;
    var dx = e.changedTouches[0].clientX - toqueX;
    if(Math.abs(dx) > 48){ ir(atual + (dx < 0 ? 1 : -1)); reiniciar(); }
    toqueX = null;
  }, {passive:true});
  document.addEventListener("keydown", function(e){
    if(rotaAtual !== "inicio") return;
    if(e.key === "ArrowRight"){ ir(atual+1); reiniciar(); }
    if(e.key === "ArrowLeft"){ ir(atual-1); reiniciar(); }
  });
  reiniciar();

  /* ---------- Ampliar fotografia das peças ---------- */
  var dialogo = document.getElementById("ampliar");
  var dialogoImg = document.getElementById("ampliarImg");
  var dialogoLegenda = document.getElementById("ampliarLegenda");
  document.querySelectorAll("[data-ampliar]").forEach(function(p){
    p.addEventListener("click", function(){
      dialogoImg.src = p.getAttribute("data-ampliar");
      dialogoImg.alt = p.getAttribute("data-legenda") || "";
      dialogoLegenda.textContent = p.getAttribute("data-legenda") || "";
      if(dialogo.showModal) dialogo.showModal();
    });
  });
  document.getElementById("ampliarFechar").addEventListener("click", function(){ dialogo.close(); });
  dialogo.addEventListener("click", function(e){ if(e.target === dialogo) dialogo.close(); });

  /* ---------- Animações ao rolar ---------- */
  var obs = new IntersectionObserver(function(entradas){
    entradas.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add("in"); obs.unobserve(en.target); }
    });
  }, {threshold:.12});
  document.querySelectorAll(".reveal").forEach(function(el){ obs.observe(el); });
})();
