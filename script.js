/* Tienda GT Parfum Cañete. Lee el catálogo de productos.js (lo edita el panel admin.html). */
(function () {
  "use strict";
  const { art, esc } = window.GTArt;
  const WAPATH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z";
  const $ = s => document.querySelector(s);
  const FILTERS = [["todos", "Todos"], ["ar", "Árabes"], ["di", "Diseñador"], ["set", "Sets"]];

  let D = null, cur = "todos", term = "";
  const sel = {};

  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const WA = () => "https://wa.me/" + D.whatsapp;
  const money = n => (D.moneda || "S/") + " " + (Number.isInteger(n) ? n : n.toFixed(2));
  const blank = v => v === null || v === undefined || v === "";
  const hasPrice = x => !blank(x.precio) && !isNaN(+x.precio);
  const out = x => !blank(x.stock) && +x.stock <= 0;
  const isSet = p => +p.set > 0;
  const shown = () => D.productos.filter(p => p.visible !== false);
  const pres = p => (p.presentaciones || []).filter(x => x.activo !== false);
  const match = (p, f) => f === "todos" || (f === "set" ? isSet(p) : p.tipo === f);

  function selKey(p) {
    const L = pres(p), k = sel[p.id];
    if (k && L.some(x => x.k === k && !out(x))) return k;
    const f = L.find(x => !out(x)) || L[0];
    return f ? f.k : null;
  }
  function phrase(p, x) {
    if (x.k === "f") return "frasco" + (p.tam ? " " + p.tam : "");
    if (x.k === "s") return "set completo";
    if (/^\d+([.,]\d+)?\s*ml$/i.test(x.etiqueta)) return "decant de " + x.etiqueta;
    return String(x.etiqueta).toLowerCase();
  }
  function orderHref(p) {
    const k = selKey(p), x = pres(p).find(y => y.k === k);
    let t = "Hola GT Parfum, quiero pedir: " + (p.marca ? p.marca + " " : "") + p.nombre;
    if (x) t += " (" + phrase(p, x) + (hasPrice(x) ? " · " + money(+x.precio) : "") + ")";
    return WA() + "?text=" + encodeURIComponent(t);
  }

  function cardHTML(p) {
    const L = pres(p), k = selKey(p), x = L.find(y => y.k === k);
    const gone = L.length > 0 && L.every(out);
    const tag = isSet(p) ? "Set" : p.tipo === "di" ? "Diseñador" : "Árabe";
    const vis = p.foto ? `<img class="photo" src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy">` : art(p);
    const opts = L.map(y => {
      const o = out(y), price = o ? "Agotado" : hasPrice(y) ? money(+y.precio) : "Consultar";
      return `<button type="button" class="opt${o ? " is-out" : ""}" data-id="${esc(p.id)}" data-k="${esc(y.k)}" aria-pressed="${y.k === k && !o}"${o ? " disabled" : ""}>${esc(y.etiqueta)}<small>${price}</small></button>`;
    }).join("");
    const left = x && !out(x) && !blank(x.stock) && +x.stock <= 3 ? "Quedan " + (+x.stock) : "";
    const btn = gone
      ? `<span class="order off">Agotado</span>`
      : `<a class="order" href="${orderHref(p)}" target="_blank" rel="noopener" aria-label="Pedir ${esc(p.nombre)} por WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${WAPATH}"/></svg>Pedir</a>`;
    return `<article class="card${gone ? " is-out" : ""}" data-id="${esc(p.id)}">
      <div class="vis">${vis}<span class="tag${isSet(p) ? " set" : ""}">${tag}</span>${gone ? '<span class="tag out">Agotado</span>' : ""}</div>
      <div class="info">
        <small>${esc(p.marca || (p.tipo === "di" ? "Diseñador" : "Fragancia árabe"))}</small>
        <h3>${esc(p.nombre)}</h3>
        <p class="size">${esc(p.tam || (L.length ? "Elige tu presentación" : "Consulta por WhatsApp"))}</p>
        ${L.length ? `<div class="opts${L.length === 1 ? " one" : ""}" role="group" aria-label="Presentación de ${esc(p.nombre)}">${opts}</div>` : ""}
        <p class="remain" aria-live="polite">${left}</p>
        ${btn}
      </div>
    </article>`;
  }

  function renderChips() {
    const L = shown();
    $("#chips").innerHTML = FILTERS.map(([k, l]) =>
      `<button type="button" data-f="${k}" aria-pressed="${k === cur}">${l}<span>${L.filter(p => match(p, k)).length}</span></button>`).join("");
  }
  function renderGrid() {
    const list = shown().filter(p => match(p, cur) && (!term || norm([p.marca || "", p.nombre, p.tam || ""].join(" ")).includes(term)));
    $("#count").textContent = list.length + (list.length === 1 ? " perfume" : " perfumes");
    $("#grid").innerHTML = list.length ? list.map(cardHTML).join("")
      : `<p class="empty">No encontramos ese perfume. Escríbenos por WhatsApp y lo buscamos por ti.</p>`;
  }
  function applyConfig() {
    const n = shown().length;
    $("#nTot").textContent = n; $("#nTit").textContent = n;
    const hello = "Hola GT Parfum, quiero hacer un pedido";
    document.querySelectorAll("[data-wa]").forEach(a => { a.href = WA() + "?text=" + encodeURIComponent(hello); });
    $("#phone").textContent = D.telefono || "+" + D.whatsapp;
  }

  /* Eventos */
  $("#grid").addEventListener("click", e => {
    const b = e.target.closest("button.opt"); if (!b) return;
    const p = D.productos.find(q => q.id === b.dataset.id); if (!p) return;
    sel[p.id] = b.dataset.k;
    const card = b.closest(".card");
    card.outerHTML = cardHTML(p);
    const nb = document.querySelector(`.card[data-id="${CSS.escape(p.id)}"] .opt[data-k="${CSS.escape(b.dataset.k)}"]`);
    if (nb) nb.focus();
  });
  $("#chips").addEventListener("click", e => {
    const b = e.target.closest("button[data-f]"); if (!b) return;
    cur = b.dataset.f; renderChips(); renderGrid();
  });
  $("#q").addEventListener("input", e => { term = norm(e.target.value.trim()); renderGrid(); });
  $("#copy").addEventListener("click", async e => {
    const btn = e.currentTarget, out = $("#phone");
    try { await navigator.clipboard.writeText("+" + D.whatsapp); btn.textContent = "Copiado"; }
    catch (_) { const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Selecciona y copia"; }
    setTimeout(() => btn.textContent = "Copiar número", 2200);
  });

  /* Menú lateral */
  const drawer = $("#drawer"), scrim = $("#scrim"), menuBtn = $("#menuBtn"), menuClose = $("#menuClose");
  function setMenu(open, focus = true) {
    drawer.classList.toggle("open", open); scrim.classList.toggle("open", open);
    drawer.inert = !open; menuBtn.setAttribute("aria-expanded", String(open));
    if (focus) (open ? menuClose : menuBtn).focus();
  }
  menuBtn.addEventListener("click", () => setMenu(true));
  menuClose.addEventListener("click", () => setMenu(false));
  scrim.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) setMenu(false); });
  drawer.addEventListener("click", e => {
    const a = e.target.closest("a"), g = e.target.closest("button[data-go]");
    if (g) { cur = g.dataset.go; renderChips(); renderGrid(); setMenu(false, false); $("#catalogo").scrollIntoView(); }
    else if (a) setMenu(false, false);
  });

  /* Carga del catálogo */
  function loadData() {
    return new Promise((ok, no) => {
      const add = src => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = () => window.GT_DATA ? ok(window.GT_DATA) : no();
        s.onerror = () => src.includes("?") ? add("productos.js") : no();
        document.head.appendChild(s);
      };
      add("productos.js?v=" + Date.now());
    });
  }
  loadData().then(d => {
    D = d; D.productos = D.productos || [];
    applyConfig(); renderChips(); renderGrid();
  }).catch(() => {
    $("#count").textContent = "";
    $("#grid").innerHTML = `<p class="empty">No se pudo cargar el catálogo. Escríbenos por WhatsApp y te ayudamos.</p>`;
  });
})();
