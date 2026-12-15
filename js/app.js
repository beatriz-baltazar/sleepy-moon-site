/* Sleepy Moon — vitrine, sacola e pedido pelo WhatsApp.
   Não precisa mexer aqui para trocar peças: edite js/catalogo.js */
{
  const $ = (s) => document.querySelector(s);
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const porId = Object.fromEntries(PRODUTOS.map((p) => [p.id, p]));
  const CHAVE = "sleepymoon-sacola";
  const precoDe = (p, t) => (p.precos && p.precos[t]) || p.preco;
  const em6x = (v) => Math.round(v * (1 + (LOJA.acrescimo6x || 0)) * 100) / 100;
  const estoque = (p, t) => { const v = p.tamanhos[t]; return v === true ? Infinity : +v || 0; };

  /* ---------- Desenho da peça quando ainda não há foto ---------- */
  const FORMAS = {
    "baby-doll": `<path d="M84 52 78 30M116 52l6-22" stroke="#0f1b33" stroke-opacity=".35" stroke-width="2"/>
      <path d="M82 54q18 12 36 0l18 66q-36 12-72 0z"/>
      <path d="M68 132h64l7 50-30 2-9-24-9 24-30-2z"/>`,
    americano: `<path d="M70 42l20-7q10 12 20 0l20 7 22 24-13 12-9-8v52H70V70l-9 8-13-12z"/>
      <path d="M90 35l10 18 10-18M100 53v65" fill="none" stroke="#0f1b33" stroke-opacity=".35" stroke-width="2"/>
      <circle cx="100" cy="68" r="2.4" fill="#0f1b33" fill-opacity=".35"/><circle cx="100" cy="86" r="2.4" fill="#0f1b33" fill-opacity=".35"/><circle cx="100" cy="104" r="2.4" fill="#0f1b33" fill-opacity=".35"/>
      <path d="M72 126h56l4 74h-25l-7-48-7 48H68z"/>`,
    cropped: `<path d="M74 52l16-6q10 10 20 0l16 6 16 18-11 9-8-6v27H77V73l-8 6-11-9z"/>
      <path d="M72 112h56l6 56-28 2-6-26-6 26-28-2z"/>`,
    infantil: `<g transform="translate(25 34) scale(.75)"><path d="M84 52 78 30M116 52l6-22" stroke="#0f1b33" stroke-opacity=".35" stroke-width="2"/>
      <path d="M82 54q18 12 36 0l18 66q-36 12-72 0z"/>
      <path d="M68 132h64l7 50-30 2-9-24-9 24-30-2z"/>
      <path d="M106 78a9 9 0 1 0 6 14 7 7 0 0 1-6-14z" fill="#0f1b33" fill-opacity=".3"/></g>`,
  };
  const ESTRELAS = [[30, 40], [168, 30], [150, 190], [40, 170], [178, 110], [22, 104]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#f0e2ca" opacity=".7"/>`).join("");

  function imagem(p, comSegunda) {
    if (p.foto) return `<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy">` +
      (comSegunda && p.foto2 ? `<img class="f2" src="${esc(p.foto2)}" alt="" loading="lazy">` : "");
    const forma = FORMAS[p.categoria] || FORMAS.americano;
    return `<svg viewBox="0 0 200 220" role="img" aria-label="${esc(p.nome)}">${ESTRELAS}
      <g fill="${esc(p.cor || "#f0e2ca")}" stroke="#0f1b33" stroke-opacity=".2" stroke-width="1.5" stroke-linejoin="round">${forma}</g></svg>`;
  }

  /* ---------- Sacola (guardada no navegador da cliente) ---------- */
  let sacola = [];
  try { sacola = JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { sacola = []; }
  sacola = sacola.filter((i) => porId[i.id] && estoque(porId[i.id], i.tam) > 0);
  sacola.forEach((i) => { i.qtd = Math.min(i.qtd, estoque(porId[i.id], i.tam)); });
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(sacola)); } catch {} };

  /* ---------- Filtros ---------- */
  let filtro = "todos";
  const escolhido = {}; // tamanho escolhido em cada card

  function desenharFiltros() {
    const ops = [{ id: "todos", nome: "Todos" }, ...CATEGORIAS.filter((c) => PRODUTOS.some((p) => p.categoria === c.id))];
    $("#filtros").innerHTML = ops.map((c) =>
      `<button type="button" role="tab" data-f="${esc(c.id)}" aria-selected="${c.id === filtro}">${esc(c.nome)}</button>`).join("");
  }

  const precoHTML = (p, tam) => {
    if (tam) { const v = precoDe(p, tam); return `<b>${brl(v)}</b><small>ou ${LOJA.parcelas}x de ${brl(em6x(v) / LOJA.parcelas)} no cartão</small>`; }
    const vs = Object.keys(p.tamanhos).map((t) => precoDe(p, t));
    const min = Math.min(...vs), varia = vs.some((v) => v !== min);
    return `${varia ? "<small>a partir de</small>" : ""}<b>${brl(min)}</b><small>ou ${LOJA.parcelas}x de ${brl(em6x(min) / LOJA.parcelas)} no cartão</small>`;
  };
  const dicaDe = (p, tam) => (tam && estoque(p, tam) === 1 ? "Última peça neste tamanho" : "");

  // Coloca na sacola; devolve true se deu certo
  function adicionar(id, tam) {
    const ja = sacola.find((i) => i.id === id && i.tam === tam);
    if ((ja ? ja.qtd : 0) >= estoque(porId[id], tam)) { aviso("Você já pegou todas as peças deste tamanho"); return false; }
    ja ? ja.qtd++ : sacola.push({ id, tam, qtd: 1 });
    salvar(); desenharSacola();
    aviso(`${porId[id].nome} (${tam}) na sacola`);
    return true;
  }

  /* ---------- Vitrine ---------- */
  function desenharGrade() {
    const lista = PRODUTOS.filter((p) => filtro === "todos" || p.categoria === filtro);
    $("#grade").innerHTML = lista.map((p) => {
      const tams = Object.entries(p.tamanhos);
      const esgotado = tams.every(([t]) => !estoque(p, t));
      return `<article class="card" data-id="${esc(p.id)}">
        <div class="foto" data-abrir>${imagem(p, true)}${p.selo ? `<span class="selo">${esc(p.selo)}</span>` : ""}<span class="ver-mais">Ver detalhes</span></div>
        <div class="corpo">
          <h3><button type="button" class="abrir" data-abrir>${esc(p.nome)}</button></h3>
          ${p.descricao ? `<p class="desc">${esc(p.descricao)}</p>` : ""}
          <div class="preco">${precoHTML(p, escolhido[p.id])}</div>
          <div class="tams" role="group" aria-label="Tamanhos">
            ${tams.map(([t]) => `<button type="button" data-t="${esc(t)}" ${estoque(p, t) ? "" : "disabled title='Esgotado'"} aria-pressed="${escolhido[p.id] === t}">${esc(t.replace(" anos", "a"))}</button>`).join("")}
          </div>
          <p class="dica" aria-live="polite">${dicaDe(p, escolhido[p.id])}</p>
          <button type="button" class="btn add" ${esgotado ? "disabled" : ""}>${esgotado ? "Esgotado" : "Adicionar à sacola"}</button>
        </div>
      </article>`;
    }).join("");
  }

  $("#filtros").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-f]");
    if (!b) return;
    filtro = b.dataset.f;
    desenharFiltros();
    desenharGrade();
  });

  $("#grade").addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const id = card.dataset.id;
    if (e.target.closest("[data-abrir]")) { abrirDetalhe(id); return; }
    const tb = e.target.closest(".tams button");
    if (tb && !tb.disabled) {
      escolhido[id] = tb.dataset.t;
      card.querySelectorAll(".tams button").forEach((x) => x.setAttribute("aria-pressed", x === tb));
      card.querySelector(".preco").innerHTML = precoHTML(porId[id], tb.dataset.t);
      card.querySelector(".dica").textContent = dicaDe(porId[id], tb.dataset.t);
      return;
    }
    if (e.target.closest(".add")) {
      const tam = escolhido[id];
      if (!tam) {
        card.querySelector(".dica").textContent = "Escolha um tamanho";
        card.classList.remove("pede"); void card.offsetWidth; card.classList.add("pede");
        return;
      }
      adicionar(id, tam);
    }
  });

  /* ---------- Detalhe da peça ---------- */
  const det = $("#detalhe");
  let detId = null;

  function desenharDetalhe() {
    const p = porId[detId], tam = escolhido[detId];
    const tams = Object.keys(p.tamanhos);
    const esgotado = tams.every((t) => !estoque(p, t));
    $("#det-preco").innerHTML = precoHTML(p, tam);
    $("#det-tams").innerHTML = tams.map((t) =>
      `<button type="button" data-t="${esc(t)}" ${estoque(p, t) ? "" : "disabled title='Esgotado'"} aria-pressed="${tam === t}">${esc(t)}</button>`).join("");
    $("#det-dica").textContent = esgotado ? "Peça esgotada no momento" : dicaDe(p, tam);
    $("#det-add").disabled = esgotado;
    $("#det-add").textContent = esgotado ? "Esgotado" : "Adicionar à sacola";
  }

  function mostrarFoto(src) {
    const p = porId[detId];
    $("#det-foto").innerHTML = src ? `<img src="${esc(src)}" alt="${esc(p.nome)}">` : imagem(p);
    $("#det-miniaturas").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.src === src));
  }

  function abrirDetalhe(id, semHistorico) {
    const p = porId[id];
    if (!p) return;
    detId = id;
    const cat = CATEGORIAS.find((c) => c.id === p.categoria);
    $("#det-cat").textContent = [cat && cat.nome, p.selo].filter(Boolean).join(" · ");
    $("#det-nome").textContent = p.nome;
    $("#det-desc").textContent = p.descricao || "";
    $("#det-desc").hidden = !p.descricao;
    const fotos = [p.foto, p.foto2].filter(Boolean);
    $("#det-miniaturas").hidden = fotos.length < 2;
    $("#det-miniaturas").innerHTML = fotos.map((f, k) =>
      `<button type="button" data-src="${esc(f)}" aria-label="Foto ${k + 1}"><img src="${esc(f)}" alt=""></button>`).join("");
    mostrarFoto(fotos[0]);
    desenharDetalhe();
    if (!det.open) { det.showModal ? det.showModal() : det.setAttribute("open", ""); document.body.style.overflow = "hidden"; }
    det.scrollTop = 0;
    // Link direto para a peça (bom para anúncios e para mandar no direct)
    if (!semHistorico && location.hash !== `#peca/${id}`) history.pushState(null, "", `#peca/${id}`);
  }

  function fecharDetalhe() { if (det.open) det.close(); }
  det.addEventListener("close", () => {
    document.body.style.overflow = "";
    if (location.hash.startsWith("#peca/")) history.replaceState(null, "", location.pathname + location.search);
    // atualiza o card com o tamanho escolhido no detalhe
    desenharGrade();
  });
  $("#fechar-detalhe").addEventListener("click", fecharDetalhe);
  det.addEventListener("click", (e) => { if (e.target === det) fecharDetalhe(); });
  $("#det-miniaturas").addEventListener("click", (e) => { const b = e.target.closest("button[data-src]"); if (b) mostrarFoto(b.dataset.src); });
  $("#det-tams").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-t]");
    if (!b || b.disabled) return;
    escolhido[detId] = b.dataset.t;
    desenharDetalhe();
  });
  $("#det-add").addEventListener("click", () => {
    const tam = escolhido[detId];
    if (!tam) {
      $("#det-dica").textContent = "Escolha um tamanho";
      det.classList.remove("pede"); void det.offsetWidth; det.classList.add("pede");
      return;
    }
    if (adicionar(detId, tam)) fecharDetalhe();
  });
  $("#det-medidas").addEventListener("click", () => { const m = $("#medidas"); m.showModal ? m.showModal() : m.setAttribute("open", ""); });
  const pecaDoLink = () => { const m = location.hash.match(/^#peca\/(.+)$/); return m && porId[decodeURIComponent(m[1])] ? decodeURIComponent(m[1]) : null; };
  window.addEventListener("popstate", () => { const id = pecaDoLink(); id ? abrirDetalhe(id, true) : fecharDetalhe(); });

  /* ---------- Sacola: itens, totais ---------- */
  // Infantil com preço de combo quando há um pijama adulto na sacola
  const temAdulto = () => sacola.some((i) => porId[i.id].categoria !== "infantil");
  const unit = (i) => { const p = porId[i.id]; return p.precoCombo && temAdulto() ? p.precoCombo : precoDe(p, i.tam); };
  const total = () => sacola.reduce((s, i) => s + unit(i) * i.qtd, 0);
  const total6x = () => sacola.reduce((s, i) => s + em6x(unit(i)) * i.qtd, 0);
  const noCredito = () => /crédito/i.test($("#f-pag").value);

  /* ---------- Frete ---------- */
  const RETIRADA = "Retirada (combinar)", LOCAL = "Entrega em Sorocaba e região", CORREIOS = "Envio para outras cidades";
  let freteOpcoes = [], freteEscolhido = null, freteChave = "", freteFalhou = false, consulta = 0;
  const soDigitos = (s) => String(s).replace(/\D/g, "");
  const cepAtual = () => soDigitos($("#f-cep").value);
  const chaveFrete = () => `${cepAtual()}|${pecas()}|${total().toFixed(2)}`;
  const prazoTxt = (d) => (d ? `até ${d} ${d === 1 ? "dia útil" : "dias úteis"} após a postagem` : "");
  // valor do frete; null = ainda não calculado
  function freteValor() {
    const e = entrega();
    if (e === RETIRADA) return 0;
    if (e === LOCAL) return LOJA.freteLocal || 0;
    return freteEscolhido ? freteEscolhido.preco : null;
  }
  const totalGeral = () => total() + (freteValor() || 0);
  const totalGeral6x = () => total6x() + em6x(freteValor() || 0);

  function limparFrete(msg) {
    freteOpcoes = []; freteEscolhido = null; freteChave = ""; freteFalhou = false;
    $("#frete-opcoes").hidden = true;
    $("#frete-opcoes").innerHTML = '<legend class="sr">Escolha o envio</legend>';
    status(msg || "");
  }
  function status(txt, alerta) {
    const s = $("#frete-status");
    s.textContent = txt; s.classList.toggle("alerta", !!alerta); s.hidden = !txt;
  }

  async function calcularFrete() {
    const cep = cepAtual();
    if (cep.length !== 8) { status("Digite os 8 números do CEP.", true); $("#f-cep").focus(); return; }
    const chave = chaveFrete(), minha = ++consulta;
    limparFrete("Calculando…");
    const btn = $("#calc-frete"); btn.disabled = true;
    try {
      const r = await fetch(LOJA.freteUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cep, pecas: pecas(), valor: total() }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined,
      });
      const d = await r.json().catch(() => ({}));
      if (minha !== consulta) return; // chegou uma consulta mais nova
      if (r.status === 400) { status("CEP não encontrado. Confira os números.", true); return; }
      if (!r.ok || !Array.isArray(d.opcoes)) throw new Error(d.erro || r.status);
      if (!d.opcoes.length) { status("Não encontramos envio para esse CEP. Pode mandar o pedido que a gente combina pelo WhatsApp.", true); freteFalhou = true; return; }
      freteOpcoes = d.opcoes; freteChave = chave; freteEscolhido = freteOpcoes[0];
      $("#frete-opcoes").innerHTML = '<legend class="sr">Escolha o envio</legend>' + freteOpcoes.map((o, k) =>
        `<label class="op"><input type="radio" name="frete" value="${k}" ${k === 0 ? "checked" : ""}>
          <span>${esc(o.empresa)} ${esc(o.nome)}<small>${esc(prazoTxt(o.prazo))}</small></span><em>${brl(o.preco)}</em></label>`).join("");
      $("#frete-opcoes").hidden = false;
      const local = +cep.slice(0, 3) >= 180 && +cep.slice(0, 3) <= 181; // CEPs 18000-000 a 18199-999
      status(local ? `Esse CEP parece ser da nossa região: a entrega local sai por ${brl(LOJA.freteLocal)}.` : "");
    } catch (err) {
      if (minha !== consulta) return;
      freteFalhou = true;
      status("Não conseguimos calcular o frete agora. Pode enviar o pedido: a gente informa o valor pelo WhatsApp.", true);
    } finally {
      btn.disabled = false;
      atualizarLink();
    }
  }

  $("#calc-frete").addEventListener("click", calcularFrete);
  $("#f-cep").addEventListener("input", (e) => {
    e.target.removeAttribute("aria-invalid");
    const d = soDigitos(e.target.value).slice(0, 8);
    e.target.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
    if (freteChave || freteFalhou) limparFrete();
    if (d.length === 8) calcularFrete();
  });
  $("#f-cep").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); calcularFrete(); } });
  $("#frete-opcoes").addEventListener("change", (e) => {
    if (e.target.name === "frete") { freteEscolhido = freteOpcoes[+e.target.value]; atualizarLink(); }
  });
  const pecas = () => sacola.reduce((s, i) => s + i.qtd, 0);

  function desenharSacola() {
    const n = pecas();
    $("#contador").hidden = !n;
    $("#contador").textContent = n;
    $("#barra").hidden = !n;
    $("#barra-qtd").textContent = `${n} ${n === 1 ? "peça" : "peças"}`;
    $("#barra-total").textContent = brl(total());
    $("#vazia").hidden = !!n;
    $("#pedido").hidden = !n;
    $("#total").textContent = brl(total());
    // peças mudaram: refaz a cotação do frete
    if (freteChave && freteChave !== chaveFrete()) n ? calcularFrete() : limparFrete();
    $("#itens").innerHTML = sacola.map((i, k) => {
      const p = porId[i.id];
      return `<li class="item" data-k="${k}">
        <div class="mini">${imagem(p)}</div>
        <div><b>${esc(p.nome)}</b><small>Tamanho ${esc(i.tam)}${p.precoCombo && temAdulto() ? " · preço de combo" : ""}</small>
          <div class="qtd"><button type="button" data-a="-" aria-label="Diminuir">−</button><span>${i.qtd}</span><button type="button" data-a="+" aria-label="Aumentar">+</button>
          <button type="button" class="tirar" data-a="x">Remover</button></div></div>
        <span class="val">${brl(unit(i) * i.qtd)}</span>
      </li>`;
    }).join("");
    atualizarLink();
  }

  $("#itens").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b) return;
    const k = +b.closest(".item").dataset.k;
    if (b.dataset.a === "+") {
      if (sacola[k].qtd >= estoque(porId[sacola[k].id], sacola[k].tam)) { aviso("Não temos mais peças deste tamanho"); return; }
      sacola[k].qtd++;
    }
    if (b.dataset.a === "-") sacola[k].qtd--;
    if (b.dataset.a === "x" || sacola[k].qtd < 1) sacola.splice(k, 1);
    salvar(); desenharSacola();
  });

  /* ---------- Abrir / fechar sacola ---------- */
  const gaveta = $("#gaveta");
  function abrir() {
    gaveta.classList.add("aberta"); gaveta.setAttribute("aria-hidden", "false");
    $("#fundo").hidden = false; document.body.style.overflow = "hidden";
    setTimeout(() => $("#fechar-sacola").focus(), 50);
  }
  function fechar() {
    gaveta.classList.remove("aberta"); gaveta.setAttribute("aria-hidden", "true");
    $("#fundo").hidden = true; document.body.style.overflow = "";
  }
  $("#abrir-sacola").addEventListener("click", abrir);
  $("#barra").addEventListener("click", abrir);
  $("#fechar-sacola").addEventListener("click", fechar);
  $("#fundo").addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && gaveta.classList.contains("aberta")) fechar(); });

  /* ---------- Pedido pelo WhatsApp ---------- */
  const form = $("#pedido");
  const entrega = () => form.querySelector("input[name=entrega]:checked").value;

  function mensagem() {
    const linhas = sacola.map((i) => {
      const p = porId[i.id];
      return `• ${i.qtd}x ${p.nome} — Tam. ${i.tam} — ${brl(unit(i) * i.qtd)}${p.precoCombo && temAdulto() ? " (combo com adulto)" : ""}`;
    });
    const end = $("#f-end").value.trim();
    const obs = $("#f-obs").value.trim();
    return [
      `Olá, ${LOJA.nome}! 🌙 Quero fazer este pedido:`,
      "",
      ...linhas,
      "",
      `Peças: ${brl(total())}`,
      `Frete: ${freteLinha()}`,
      `*Total: ${brl(totalGeral())}*${noCredito() ? " à vista" : ""}${freteValor() === null ? " + frete" : ""}`,
      noCredito() ? `No cartão em ${LOJA.parcelas}x: ${brl(totalGeral6x())} (${LOJA.parcelas}x de ${brl(totalGeral6x() / LOJA.parcelas)})` : null,
      "",
      `Nome: ${$("#f-nome").value.trim()}`,
      `Receber: ${entrega()}`,
      entrega() === CORREIOS && cepAtual().length === 8 ? `CEP: ${$("#f-cep").value}` : null,
      end && entrega() !== RETIRADA ? `Endereço: ${end}` : null,
      `Pagamento: ${$("#f-pag").value}`,
      obs ? `Obs.: ${obs}` : null,
    ].filter((l) => l !== null).join("\n");
  }

  function freteLinha() {
    const e = entrega();
    if (e === RETIRADA) return "sem frete (retirada)";
    if (e === LOCAL) return `${brl(LOJA.freteLocal)} (entrega em Sorocaba e região)`;
    if (freteEscolhido) return `${brl(freteEscolhido.preco)} (${freteEscolhido.empresa} ${freteEscolhido.nome}${freteEscolhido.prazo ? `, ${prazoTxt(freteEscolhido.prazo)}` : ""})`;
    return "a calcular pelo WhatsApp";
  }

  function atualizarLink() {
    const e = entrega();
    $("#enviar").href = `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(mensagem())}`;
    $("#campo-end").hidden = e === RETIRADA;
    $("#campo-end").firstChild.textContent = e === CORREIOS ? "Endereço completo (rua, número, bairro, cidade) " : "Endereço ou bairro / cidade ";
    $("#frete").hidden = e !== CORREIOS;
    const fv = freteValor();
    $("#r-frete").textContent = e === RETIRADA ? "grátis" : fv === null ? (cepAtual().length === 8 ? "a combinar" : "informe o CEP") : brl(fv);
    $("#total-geral").textContent = brl(totalGeral()) + (fv === null ? " + frete" : "");
    $("#total6x").hidden = !noCredito();
    $("#total6x").textContent = `No cartão em ${LOJA.parcelas}x: ${brl(totalGeral6x())} (${LOJA.parcelas}x de ${brl(totalGeral6x() / LOJA.parcelas)})`;
  }
  form.addEventListener("input", atualizarLink);
  form.addEventListener("change", atualizarLink);
  form.addEventListener("submit", (e) => e.preventDefault());

  $("#enviar").addEventListener("click", (e) => {
    const nome = $("#f-nome");
    const precisaEnd = entrega() !== RETIRADA;
    const end = $("#f-end");
    let msg = "";
    nome.removeAttribute("aria-invalid"); end.removeAttribute("aria-invalid"); $("#f-cep").removeAttribute("aria-invalid");
    if (!nome.value.trim()) { msg = "Escreva seu nome para enviar o pedido."; nome.setAttribute("aria-invalid", "true"); nome.focus(); }
    else if (entrega() === CORREIOS && cepAtual().length !== 8) { msg = "Digite o CEP para calcular o envio."; $("#f-cep").setAttribute("aria-invalid", "true"); $("#f-cep").focus(); }
    else if (entrega() === CORREIOS && !freteEscolhido && !freteFalhou) { msg = "Toque em “Calcular” para ver o frete."; }
    else if (precisaEnd && !end.value.trim()) { msg = "Escreva o endereço ou bairro/cidade para a entrega."; end.setAttribute("aria-invalid", "true"); end.focus(); }
    $("#erro").textContent = msg;
    $("#erro").hidden = !msg;
    if (msg) { e.preventDefault(); return; }
    atualizarLink();
    // Conta como conversão no Google Ads/Analytics, se o código do Google estiver instalado
    if (typeof gtag === "function") gtag("event", "pedido_whatsapp", { value: total(), currency: "BRL" });
  });

  /* ---------- Tabela de medidas ---------- */
  $("#tab-adulto").innerHTML = MEDIDAS.adulto.map((m) => `<li><b>${esc(m.tam)}</b><span>${esc(m.veste)}</span></li>`).join("");
  $("#tab-infantil").textContent = MEDIDAS.infantil.join(" · ");
  const dlg = $("#medidas");
  document.querySelectorAll("[data-abrir-medidas]").forEach((b) => b.addEventListener("click", () => {
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }));
  $("#fechar-medidas").addEventListener("click", () => dlg.close ? dlg.close() : dlg.removeAttribute("open"));
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  /* ---------- Aviso rápido ---------- */
  let tAviso;
  function aviso(txt) {
    const t = $("#toast");
    t.textContent = txt; t.classList.add("ver");
    clearTimeout(tAviso); tAviso = setTimeout(() => t.classList.remove("ver"), 2200);
  }

  /* ---------- Início ---------- */
  $("#preco-local").textContent = brl(LOJA.freteLocal || 0);
  $("#link-insta").href = `https://www.instagram.com/${LOJA.instagram}`;
  $("#link-insta").textContent = `@${LOJA.instagram}`;
  if (LOJA.aviso) { $("#aviso").textContent = LOJA.aviso; $("#aviso").hidden = false; }
  desenharFiltros();
  desenharGrade();
  desenharSacola();
  if (pecaDoLink()) abrirDetalhe(pecaDoLink(), true);
}
