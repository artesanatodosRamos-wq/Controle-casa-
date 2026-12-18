const { useState, useEffect, useMemo, useCallback, useRef } = React;

/* ---------- Ícone genérico (substitui a biblioteca lucide-react para funcionar offline/sem build) ---------- */
function Icon({ nome, size = 18 }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const mapa = {
    chevronLeft: <polyline points="15 6 9 12 15 18" {...p} />,
    chevronRight: <polyline points="9 6 15 12 9 18" {...p} />,
    chevronDown: <polyline points="6 9 12 15 18 9" {...p} />,
    plus: <><line x1="12" y1="5" x2="12" y2="19" {...p} /><line x1="5" y1="12" x2="19" y2="12" {...p} /></>,
    check: <polyline points="20 6 9 17 4 12" {...p} />,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" {...p} />,
    sun: <>
      <circle cx="12" cy="12" r="4" {...p} />
      {[0,45,90,135,180,225,270,315].map((a) => (
        <line key={a} x1="12" y1="3" x2="12" y2="5" {...p} transform={`rotate(${a} 12 12)`} />
      ))}
    </>,
    search: <><circle cx="11" cy="11" r="7" {...p} /><line x1="21" y1="21" x2="16.65" y2="16.65" {...p} /></>,
    menu: <><line x1="4" y1="6" x2="20" y2="6" {...p} /><line x1="4" y1="12" x2="20" y2="12" {...p} /><line x1="4" y1="18" x2="20" y2="18" {...p} /></>,
    trash: <><polyline points="4 7 20 7" {...p} /><path d="M6 7v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7" {...p} /><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" {...p} /></>,
    pencil: <><path d="M12 20h9" {...p} /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" {...p} /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" {...p} /><line x1="16" y1="3" x2="16" y2="7" {...p} /><line x1="8" y1="3" x2="8" y2="7" {...p} /><line x1="3" y1="10" x2="21" y2="10" {...p} /></>,
    bars: <><line x1="6" y1="20" x2="6" y2="12" {...p} strokeWidth="3" /><line x1="12" y1="20" x2="12" y2="6" {...p} strokeWidth="3" /><line x1="18" y1="20" x2="18" y2="15" {...p} strokeWidth="3" /></>,
    tag: <><path d="M20.6 13.4 12 22l-9-9V3h10l7.6 10.4Z" {...p} /><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none" /></>,
    dots: <>{[5,12,19].map((x) => <circle key={x} cx={x} cy="12" r="1.5" fill="currentColor" stroke="none" />)}</>,
    info: <><circle cx="12" cy="12" r="9" {...p} /><line x1="12" y1="10.5" x2="12" y2="16" {...p} /><circle cx="12" cy="7.3" r="0.9" fill="currentColor" stroke="none" /></>,
    alert: <><circle cx="12" cy="12" r="9" {...p} /><line x1="12" y1="7" x2="12" y2="13" {...p} /><circle cx="12" cy="16.3" r="0.9" fill="currentColor" stroke="none" /></>,
    clock: <><circle cx="12" cy="12" r="9" {...p} /><polyline points="12 7 12 12 15.5 14" {...p} /></>,
    home: <><path d="M3 11.5 12 4l9 7.5" {...p} /><path d="M5 10.5v10.5h14V10.5" {...p} /></>,
    shield: <><path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7Z" {...p} /><line x1="12" y1="8" x2="12" y2="13" {...p} /><circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none" /></>,
    cart: <><circle cx="9" cy="20" r="1.4" fill="currentColor" stroke="none" /><circle cx="18" cy="20" r="1.4" fill="currentColor" stroke="none" /><path d="M2 3h3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.8a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" {...p} /></>,
    lock: <><rect x="4" y="11" width="16" height="10" rx="2" {...p} /><path d="M8 11V7a4 4 0 0 1 8 0v4" {...p} /></>,
    eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" {...p} /><circle cx="12" cy="12" r="3" {...p} /></>,
    eyeOff: <><path d="M3 3l18 18" {...p} /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6" {...p} /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" {...p} /></>,
    copy: <><rect x="9" y="9" width="12" height="12" rx="2" {...p} /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" {...p} /></>,
    loader: <circle cx="12" cy="12" r="9" strokeDasharray="42 14" {...p} />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24">{mapa[nome]}</svg>;
}

/* ---------- Categorias ---------- */
const CATEGORIAS = [
  { id: "energia",    nome: "Energia",              empresaPadrao: "Enel",         emoji: "⚡", cor: "#E0A233" },
  { id: "gas",        nome: "Gás",                  empresaPadrao: "Comgás",       emoji: "🔥", cor: "#2464B4" },
  { id: "agua",       nome: "Água",                 empresaPadrao: "Sabesp",       emoji: "💧", cor: "#1AA394" },
  { id: "internet",   nome: "Internet",             empresaPadrao: "Vivo Fibra",   emoji: "📶", cor: "#7C4DC4" },
  { id: "telefone",   nome: "Telefone/Celular",     empresaPadrao: "Vivo Móvel",   emoji: "📱", cor: "#4C7A57" },
  { id: "tv",         nome: "TV/Streaming",         empresaPadrao: "Claro tv",     emoji: "📺", cor: "#A0602F" },
  { id: "condominio", nome: "Condomínio",           empresaPadrao: "Condomínio",   emoji: "🏢", cor: "#5C6659" },
  { id: "aluguel",    nome: "Aluguel/Financiamento",empresaPadrao: "Imobiliária",  emoji: "🏠", cor: "#8A5A3B" },
  { id: "assinatura", nome: "Assinatura",           empresaPadrao: "iFood",        emoji: "🍔", cor: "#D8473F" },
  { id: "mercado",    nome: "Mercado",              empresaPadrao: "Mercado",      emoji: "🛒", cor: "#2F8053" },
  { id: "outros",     nome: "Outra despesa",        empresaPadrao: "",             emoji: "📄", cor: "#6B6459" },
];
const catById = (id) => CATEGORIAS.find((c) => c.id === id) || CATEGORIAS[CATEGORIAS.length - 1];

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const MESES_ABREV = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const DIAS_SEMANA = ["D","S","T","Q","Q","S","S"];
const pad2 = (n) => String(n).padStart(2, "0");
const monthKey = (y, m) => `${y}-${pad2(m + 1)}`;
const fmtBRL = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const todayISO = () => new Date().toISOString().slice(0, 10);
const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + "-" + Math.random().toString(16).slice(2));

function rotuloRelativo(vencimento) {
  const hoje = new Date(todayISO());
  const venc = new Date(vencimento);
  const diffDias = Math.round((venc - hoje) / 86400000);
  if (diffDias === 0) return "HOJE";
  if (diffDias === 1) return "AMANHÃ";
  const [, m, d] = vencimento.split("-");
  return `${d} ${MESES_ABREV[Number(m) - 1].toUpperCase()}`;
}

/* ---------- Armazenamento local (o app roda fora do Claude, então usa localStorage do navegador) ---------- */
const storage = {
  get: (k) => { try { const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.error(e); } },
};

function ControleCasa() {
  const [tema, setTema] = useState(() => storage.get("controle-casa:tema") || "claro");
  const [tab, setTab] = useState("inicio");
  const [drawerAberto, setDrawerAberto] = useState(false);

  const [bills, setBills] = useState(() => storage.get("controle-casa:bills") || []);
  const [avulsas, setAvulsas] = useState(() => storage.get("controle-casa:avulsas") || []);
  const [payments, setPayments] = useState(() => storage.get("controle-casa:payments") || {});

  const [compras, setCompras] = useState(() => storage.get("controle-casa:compras") || []);
  const [despensa, setDespensa] = useState(() => storage.get("controle-casa:despensa") || []);
  const [essenciais, setEssenciais] = useState(() => storage.get("controle-casa:essenciais") || cestaPadrao());
  const [precos, setPrecos] = useState(() => storage.get("controle-casa:precos") || {});
  useEffect(() => { storage.set("controle-casa:compras", compras); }, [compras]);
  useEffect(() => { storage.set("controle-casa:despensa", despensa); }, [despensa]);
  useEffect(() => { storage.set("controle-casa:essenciais", essenciais); }, [essenciais]);
  useEffect(() => { storage.set("controle-casa:precos", precos); }, [precos]);
  const lancarCompra = (total) => {
    const dia = hojeLocal();
    setAvulsas((list) => [...list, { id: uid(), categoria: "mercado", empresa: "Compras do mercado", valor: total, vencimento: dia, pago: true, dataPagamento: dia }]);
    setToast("Compra lançada nas despesas");
  };

  const hoje = useRef(new Date()).current;
  const [cursor, setCursor] = useState({ y: hoje.getFullYear(), m: hoje.getMonth() });
  const [pickerMes, setPickerMes] = useState(false);

  const [sheet, setSheet] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [toast, setToast] = useState(null);

  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [busca, setBusca] = useState("");
  const [mostrarTudo, setMostrarTudo] = useState(false);
  const [diaCalendario, setDiaCalendario] = useState(null);

  const mKey = monthKey(cursor.y, cursor.m);

  useEffect(() => { storage.set("controle-casa:bills", bills); }, [bills]);
  useEffect(() => { storage.set("controle-casa:avulsas", avulsas); }, [avulsas]);
  useEffect(() => { storage.set("controle-casa:payments", payments); }, [payments]);
  useEffect(() => { storage.set("controle-casa:tema", tema); }, [tema]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const itensDoMesFn = useCallback((y, m) => {
    const key = monthKey(y, m);
    const dim = daysInMonth(y, m);
    const fixas = bills.map((b) => {
      const dia = Math.min(b.diaVencimento, dim);
      const vencimento = `${y}-${pad2(m + 1)}-${pad2(dia)}`;
      const pKey = `${b.id}:${key}`;
      const pag = payments[pKey];
      return {
        tipo: "fixa", billId: b.id, key: pKey,
        categoria: b.categoria, empresa: b.empresa,
        valor: pag && pag.valorPago != null ? pag.valorPago : b.valor,
        vencimento, pago: !!(pag && pag.pago), dataPagamento: (pag && pag.dataPagamento) || null,
      };
    });
    const soltas = avulsas
      .filter((a) => a.vencimento.slice(0, 7) === key)
      .map((a) => ({
        tipo: "avulsa", billId: a.id, key: a.id,
        categoria: a.categoria, empresa: a.empresa,
        valor: a.valor, vencimento: a.vencimento,
        pago: !!a.pago, dataPagamento: a.dataPagamento || null,
      }));
    return [...fixas, ...soltas].sort((x, y2) => x.vencimento.localeCompare(y2.vencimento));
  }, [bills, avulsas, payments]);

  const itensDoMes = useMemo(() => itensDoMesFn(cursor.y, cursor.m), [itensDoMesFn, cursor]);
  const statusDe = (item) => (item.pago ? "pago" : item.vencimento < todayISO() ? "atrasado" : "pendente");

  const resumo = useMemo(() => {
    let pago = 0, pendente = 0, atrasado = 0;
    itensDoMes.forEach((i) => {
      const s = statusDe(i);
      if (s === "pago") pago += Number(i.valor);
      else if (s === "atrasado") atrasado += Number(i.valor);
      else pendente += Number(i.valor);
    });
    return { pago, pendente, atrasado, total: pago + pendente + atrasado };
  }, [itensDoMes]);

  const ultimosSeisMeses = useMemo(() => {
    const arr = [];
    for (let i = 5; i >= 0; i--) {
      let m = cursor.m - i, y = cursor.y;
      while (m < 0) { m += 12; y -= 1; }
      const itens = itensDoMesFn(y, m);
      const total = itens.reduce((s, it) => s + Number(it.valor), 0);
      arr.push({ y, m, total });
    }
    return arr;
  }, [cursor, itensDoMesFn]);

  const proximosVencimentos = useMemo(() => itensDoMes.filter((i) => !i.pago).slice(0, 6), [itensDoMes]);

  const listaFiltrada = useMemo(() => {
    return itensDoMes.filter((i) => {
      if (filtroCategoria !== "todas" && i.categoria !== filtroCategoria) return false;
      if (filtroStatus !== "todos" && statusDe(i) !== filtroStatus) return false;
      if (busca.trim()) {
        const alvo = `${catById(i.categoria).nome} ${i.empresa}`.toLowerCase();
        if (!alvo.includes(busca.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [itensDoMes, filtroCategoria, filtroStatus, busca]);

  const listaVisivel = mostrarTudo ? listaFiltrada : listaFiltrada.slice(0, 6);

  const marcarPago = (item, dataPagamento) => {
    if (item.tipo === "fixa") setPayments((p) => ({ ...p, [item.key]: { pago: true, dataPagamento, valorPago: item.valor } }));
    else setAvulsas((list) => list.map((a) => (a.id === item.billId ? { ...a, pago: true, dataPagamento } : a)));
  };
  const desmarcarPago = (item) => {
    if (item.tipo === "fixa") setPayments((p) => ({ ...p, [item.key]: { pago: false, dataPagamento: null, valorPago: item.valor } }));
    else setAvulsas((list) => list.map((a) => (a.id === item.billId ? { ...a, pago: false, dataPagamento: null } : a)));
  };
  const excluirItem = (item) => {
    if (item.tipo === "fixa") setBills((list) => list.filter((b) => b.id !== item.billId));
    else setAvulsas((list) => list.filter((a) => a.id !== item.billId));
    setExpanded(null);
  };
  const salvarNovaConta = (form) => { setBills((list) => [...list, { id: uid(), ...form }]); setSheet(null); setToast("Conta adicionada"); };
  const salvarNovaAvulsa = (form) => { setAvulsas((list) => [...list, { id: uid(), pago: false, dataPagamento: null, ...form }]); setSheet(null); setToast("Despesa adicionada"); };
  const salvarEdicaoConta = (id, form) => { setBills((list) => list.map((b) => (b.id === id ? { ...b, ...form } : b))); setSheet(null); setToast("Conta atualizada"); };
  const salvarEdicaoAvulsa = (id, form) => { setAvulsas((list) => list.map((a) => (a.id === id ? { ...a, ...form } : a))); setSheet(null); setToast("Despesa atualizada"); };

  const mudarMes = (delta) => {
    let m = cursor.m + delta, y = cursor.y;
    if (m < 0) { m = 11; y -= 1; } if (m > 11) { m = 0; y += 1; }
    setCursor({ y, m }); setExpanded(null); setMostrarTudo(false); setDiaCalendario(null);
  };
  const irParaMes = (y, m) => { setCursor({ y, m }); setPickerMes(false); setExpanded(null); setMostrarTudo(false); setDiaCalendario(null); };
  const limparDados = () => {
    if (window.confirm("Isso vai apagar todas as contas e despesas salvas neste app. Continuar?")) {
      setBills([]); setAvulsas([]); setPayments({}); setToast("Dados apagados");
    }
  };

  const escuro = tema === "escuro";
  const abrirNovoNaCategoria = (catId) => { setFiltroCategoria(catId); setTab("inicio"); };

  return (
    <div className={`cc-root ${escuro ? "escuro" : "claro"}`}>
      <header className="cc-appbar">
        <button className="cc-icon-btn" aria-label="Menu" onClick={() => setDrawerAberto(true)}><Icon nome="menu" size={20} /></button>
        <div className="cc-brand">
          <span className="cc-brand-icone"><Icon nome="home" size={16} /></span>
          <span>CONTROLE CASA</span>
        </div>
        <button className="cc-icon-btn" aria-label="Alternar tema" onClick={() => setTema(escuro ? "claro" : "escuro")}>
          <Icon nome={escuro ? "sun" : "moon"} size={18} />
        </button>
      </header>

      {tab !== "compras" && tab !== "senhas" && <div className="cc-mes-nav">
        <button aria-label="Mês anterior" onClick={() => mudarMes(-1)}><Icon nome="chevronLeft" size={20} /></button>
        <button className="cc-mes-pill" onClick={() => setPickerMes(true)}>
          <Icon nome="calendar" size={14} /><span>{MESES[cursor.m].toUpperCase()} {cursor.y}</span>
        </button>
        <button aria-label="Próximo mês" onClick={() => mudarMes(1)}><Icon nome="chevronRight" size={20} /></button>
      </div>}

      <main className="cc-conteudo">
        {tab === "inicio" && (
          <TabInicio
            resumo={resumo} serieMeses={ultimosSeisMeses} proximosVencimentos={proximosVencimentos}
            listaVisivel={listaVisivel} totalFiltrado={listaFiltrada.length}
            mostrarTudo={mostrarTudo} setMostrarTudo={setMostrarTudo}
            expanded={expanded} setExpanded={setExpanded} statusDe={statusDe}
            marcarPago={marcarPago} desmarcarPago={desmarcarPago} excluirItem={excluirItem}
            editar={(item) => setSheet({
              mode: item.tipo === "fixa" ? "editarConta" : "editarAvulsa",
              data: item.tipo === "fixa" ? bills.find((b) => b.id === item.billId) : avulsas.find((a) => a.id === item.billId),
            })}
            filtroCategoria={filtroCategoria} setFiltroCategoria={setFiltroCategoria}
            filtroStatus={filtroStatus} setFiltroStatus={setFiltroStatus}
            buscaAberta={buscaAberta} setBuscaAberta={setBuscaAberta} busca={busca} setBusca={setBusca}
            mesLabel={MESES[cursor.m].toLowerCase()}
            verTodosVencimentos={() => setFiltroStatus("pendente")}
          />
        )}
        {tab === "calendario" && (
          <TabCalendario cursor={cursor} itensDoMes={itensDoMes} statusDe={statusDe} diaSelecionado={diaCalendario} setDiaSelecionado={setDiaCalendario} />
        )}
        {tab === "compras" && (
          <TabCompras compras={compras} setCompras={setCompras} despensa={despensa} setDespensa={setDespensa}
            essenciais={essenciais} setEssenciais={setEssenciais} precos={precos} setPrecos={setPrecos}
            onLancar={lancarCompra} avisar={setToast} />
        )}
        {tab === "relatorios" && <TabRelatorios serieMeses={ultimosSeisMeses} itensDoMes={itensDoMes} cursor={cursor} />}
        {tab === "categorias" && <TabCategorias itensDoMes={itensDoMes} onAbrirCategoria={abrirNovoNaCategoria} />}
        {tab === "senhas" && <TabSenhas avisar={setToast} />}
        {tab === "mais" && <TabMais tema={tema} setTema={setTema} onLimpar={limparDados} totalContas={bills.length + avulsas.length} />}
        <div style={{ height: 90 }} />
      </main>

      {tab === "inicio" && (
        <button className="cc-fab" onClick={() => setSheet({ mode: "escolher" })} aria-label="Adicionar conta"><Icon nome="plus" size={22} /></button>
      )}

      <nav className="cc-tabbar">
        <TabBtn ativo={tab === "inicio"} onClick={() => setTab("inicio")} nome="home" label="Início" />
        <TabBtn ativo={tab === "compras"} onClick={() => setTab("compras")} nome="cart" label="Compras" />
        <TabBtn ativo={tab === "calendario"} onClick={() => setTab("calendario")} nome="calendar" label="Calendário" />
        <TabBtn ativo={tab === "relatorios"} onClick={() => setTab("relatorios")} nome="bars" label="Relatórios" />
        <TabBtn ativo={tab === "categorias"} onClick={() => setTab("categorias")} nome="tag" label="Categorias" />
        <TabBtn ativo={tab === "senhas"} onClick={() => setTab("senhas")} nome="lock" label="Senhas" />
        <TabBtn ativo={tab === "mais"} onClick={() => setTab("mais")} nome="dots" label="Mais" />
      </nav>

      {drawerAberto && (
        <div className="cc-drawer-fundo" onClick={() => setDrawerAberto(false)}>
          <div className="cc-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cc-brand" style={{ marginBottom: 18 }}>
              <span className="cc-brand-icone"><Icon nome="home" size={16} /></span><span>CONTROLE CASA</span>
            </div>
            {[["inicio", "home", "Início"], ["compras", "cart", "Compras"], ["calendario", "calendar", "Calendário"], ["relatorios", "bars", "Relatórios"], ["categorias", "tag", "Categorias"], ["senhas", "lock", "Senhas"], ["mais", "dots", "Mais"]].map(([id, icone, label]) => (
              <button key={id} className={`cc-drawer-item ${tab === id ? "ativo" : ""}`} onClick={() => { setTab(id); setDrawerAberto(false); }}>
                <Icon nome={icone} size={18} /> {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {pickerMes && (
        <Sheet onClose={() => setPickerMes(false)}><SeletorMes cursor={cursor} onEscolher={irParaMes} /></Sheet>
      )}

      {sheet && (
        <Sheet onClose={() => setSheet(null)}>
          {sheet.mode === "escolher" && <EscolhaTipo onFixa={() => setSheet({ mode: "novaConta" })} onAvulsa={() => setSheet({ mode: "novaAvulsa" })} />}
          {sheet.mode === "novaConta" && <FormConta onSalvar={salvarNovaConta} onCancelar={() => setSheet(null)} />}
          {sheet.mode === "editarConta" && <FormConta inicial={sheet.data} onSalvar={(f) => salvarEdicaoConta(sheet.data.id, f)} onCancelar={() => setSheet(null)} />}
          {sheet.mode === "novaAvulsa" && <FormAvulsa onSalvar={salvarNovaAvulsa} onCancelar={() => setSheet(null)} mesAtual={mKey} />}
          {sheet.mode === "editarAvulsa" && <FormAvulsa inicial={sheet.data} onSalvar={(f) => salvarEdicaoAvulsa(sheet.data.id, f)} onCancelar={() => setSheet(null)} mesAtual={mKey} />}
        </Sheet>
      )}

      {toast && <div className="cc-toast">{toast}</div>}
    </div>
  );
}

/* ---------- Compras: lista, despensa e essenciais ---------- */
const CESTA_BASICA = [
  ["Arroz", "pacote 5 kg", 3, "pct"], ["Feijão", "pacote 1 kg", 18, "pct"], ["Carne", "kg", 24, "kg"],
  ["Leite", "caixa 1 L", 30, "cx"], ["Farinha de trigo", "pacote 1 kg", 6, "pct"], ["Batata", "kg", 24, "kg"],
  ["Tomate", "kg", 36, "kg"], ["Pão francês", "kg", 24, "kg"], ["Café", "pacote 500 g", 5, "pct"],
  ["Banana", "dúzia", 30, "dz"], ["Açúcar", "pacote 1 kg", 12, "pct"], ["Óleo de soja", "garrafa 900 ml", 4, "un"],
  ["Manteiga", "pote 500 g", 6, "un"],
];
const cestaPadrao = () => CESTA_BASICA.map(([nome, emb, q, un]) => ({ id: uid(), nome, emb, q, un }));
const UNIDADES = ["un", "kg", "g", "L", "ml", "pct", "cx", "dz"];
const passoDe = (u) => (u === "kg" || u === "L" ? 0.5 : u === "g" || u === "ml" ? 100 : 1);
const arred = (n) => Math.round((Number(n) || 0) * 100) / 100;
const fmtQ = (n) => (Number.isInteger(n) ? String(n) : String(arred(n)).replace(".", ","));
const lerNumero = (s) => { const n = parseFloat(String(s).replace(",", ".")); return isNaN(n) ? 0 : n; };
const lerPreco = (s) => {
  let t = String(s).trim().replace(/[^\d,.]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  const n = parseFloat(t);
  return n > 0 ? arred(n) : 0;
};
const chaveNome = (n) => String(n).trim().toLowerCase();
const mesmoNome = (a, b) => chaveNome(a) === chaveNome(b);
const subtotal = (i) => arred((i.preco || 0) * (i.q || 0));
const hojeLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };

function Contador({ valor, onChange, passo = 1, rotulo, inteiro, tom }) {
  const [txt, setTxt] = useState(null);
  const confirmar = () => {
    if (txt === null) return;
    const n = Math.max(0, lerNumero(txt));
    onChange(inteiro ? Math.round(n) : arred(n));
    setTxt(null);
  };
  return (
    <div className={`cp-qtd ${tom || ""}`}>
      <button type="button" aria-label={`Menos: ${rotulo}`} onClick={() => onChange(Math.max(0, arred(valor - passo)))}>−</button>
      <input inputMode={inteiro ? "numeric" : "decimal"} value={txt !== null ? txt : fmtQ(valor)} aria-label={rotulo}
        onChange={(e) => setTxt(e.target.value)} onBlur={confirmar} onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }} />
      <button type="button" aria-label={`Mais: ${rotulo}`} onClick={() => onChange(arred(valor + passo))}>+</button>
    </div>
  );
}

function CampoPreco({ valor, onChange, rotulo, placeholder }) {
  const [txt, setTxt] = useState(null);
  const confirmar = () => { if (txt !== null) { onChange(lerPreco(txt)); setTxt(null); } };
  return (
    <label className="cp-rs">
      <span>R$</span>
      <input inputMode="decimal" placeholder={placeholder || "0,00"} aria-label={rotulo}
        value={txt !== null ? txt : valor ? valor.toFixed(2).replace(".", ",") : ""}
        onChange={(e) => setTxt(e.target.value)} onBlur={confirmar} onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }} />
    </label>
  );
}

function TabCompras({ compras, setCompras, despensa, setDespensa, essenciais, setEssenciais, precos, setPrecos, onLancar, avisar }) {
  const [sub, setSub] = useState(() => storage.get("controle-casa:compras-aba") || "lista");
  useEffect(() => { storage.set("controle-casa:compras-aba", sub); }, [sub]);

  const achaDesp = (nome) => despensa.find((d) => mesmoNome(d.nome, nome));
  const naLista = (nome) => compras.find((i) => !i.ok && mesmoNome(i.nome, nome));
  const precoLembrado = (nome) => precos[chaveNome(nome)] || 0;
  const lembrar = (nome, p) => { if (p > 0) setPrecos((m) => ({ ...m, [chaveNome(nome)]: p })); };
  const emCasa = (e) => { const d = achaDesp(e.nome); return d ? d.f + d.a : 0; };
  const falta = (e) => Math.max(0, arred(e.q - emCasa(e)));
  const estado = (e) => { const fl = falta(e); if (!fl) return "ok"; const l = naLista(e.nome); return l && l.q >= fl ? "lista" : "comprar"; };

  const novoItem = (nome, q, un, preco) => ({ id: uid(), nome: nome.trim(), q, un, ok: false, preco: preco || precoLembrado(nome) });
  const addLista = (nome, q, un, preco) => setCompras((list) => {
    const igual = list.find((i) => !i.ok && mesmoNome(i.nome, nome) && i.un === un);
    if (igual) return list.map((i) => (i === igual ? { ...i, q: arred(i.q + q), preco: preco || i.preco } : i));
    return [novoItem(nome, q, un, preco), ...list];
  });
  const garantirNaLista = (list, nome, q, un) => {
    const i = list.find((x) => !x.ok && mesmoNome(x.nome, nome));
    if (i) return i.q >= q ? list : list.map((x) => (x === i ? { ...x, q } : x));
    return [novoItem(nome, q, un), ...list];
  };
  const mudarItem = (id, patch) => setCompras((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const mudarDesp = (nome, fn) => setDespensa((list) => {
    const d = list.find((x) => mesmoNome(x.nome, nome));
    if (d) return list.map((x) => (x === d ? { ...x, ...fn(x) } : x));
    const novo = { id: uid(), nome: nome.trim(), f: 0, a: 0 };
    return [{ ...novo, ...fn(novo) }, ...list];
  });
  const abrirUm = (nome) => { const d = achaDesp(nome); if (d && d.f > 0) { mudarDesp(nome, (x) => ({ f: x.f - 1, a: x.a + 1 })); avisar(`Abriu um ${d.nome}`); } };

  const pend = compras.filter((i) => !i.ok);
  const noCarrinho = compras.filter((i) => i.ok);
  const totalCarrinho = arred(noCarrinho.reduce((s, i) => s + subtotal(i), 0));
  const totalLista = arred(compras.reduce((s, i) => s + subtotal(i), 0));
  const semPreco = noCarrinho.filter((i) => !i.preco).length;

  /* formulários */
  const [fNome, setFNome] = useState(""); const [fQ, setFQ] = useState(1); const [fUn, setFUn] = useState("un"); const [fPreco, setFPreco] = useState(0);
  const [dNome, setDNome] = useState(""); const [dF, setDF] = useState(1); const [dA, setDA] = useState(0);
  const [eNome, setENome] = useState(""); const [eEmb, setEEmb] = useState(""); const [eQ, setEQ] = useState(1); const [eUn, setEUn] = useState("un");
  const [buscaD, setBuscaD] = useState(""); const [filtroE, setFiltroE] = useState("todos");

  const enviarLista = (ev) => {
    ev.preventDefault(); const nome = fNome.trim(); if (!nome) return;
    lembrar(nome, fPreco); addLista(nome, fQ || 1, fUn, fPreco);
    setFNome(""); setFQ(1); setFPreco(0);
  };
  const enviarDesp = (ev) => {
    ev.preventDefault(); const nome = dNome.trim(); if (!nome) return;
    if (achaDesp(nome)) avisar(`Somei em ${nome}`);
    mudarDesp(nome, (x) => ({ f: x.f + dF, a: x.a + dA }));
    setDNome(""); setDF(1); setDA(0);
  };
  const enviarEss = (ev) => {
    ev.preventDefault(); const nome = eNome.trim(); if (!nome) return;
    setEssenciais((list) => {
      const ex = list.find((e) => mesmoNome(e.nome, nome));
      if (ex) return list.map((e) => (e === ex ? { ...e, q: eQ, un: eUn, emb: eEmb.trim() || e.emb } : e));
      return [...list, { id: uid(), nome, emb: eEmb.trim(), q: eQ, un: eUn }];
    });
    setENome(""); setEEmb(""); setEQ(1);
  };

  const copiar = async () => {
    if (!pend.length) { avisar("Não há itens pendentes"); return; }
    const tot = arred(pend.reduce((s, i) => s + subtotal(i), 0));
    const txt = "Lista de compras:\n" + pend.map((i) => `- ${i.nome}: ${fmtQ(i.q)} ${i.un}${i.preco ? ` (${fmtBRL(subtotal(i))})` : ""}`).join("\n") + (tot ? `\nEstimativa: ${fmtBRL(tot)}` : "");
    try { await navigator.clipboard.writeText(txt); avisar("Lista copiada"); } catch (e) { avisar("Não consegui copiar"); }
  };
  const guardarNaDespensa = () => {
    if (!noCarrinho.length) { avisar("Marque os itens que pegou primeiro"); return; }
    setDespensa((list) => {
      let nova = [...list];
      noCarrinho.forEach((i) => {
        const n = ["un", "pct", "cx", "dz"].includes(i.un) ? Math.max(1, Math.round(i.q)) : 1;
        const d = nova.find((x) => mesmoNome(x.nome, i.nome));
        nova = d ? nova.map((x) => (x === d ? { ...x, f: x.f + n } : x)) : [{ id: uid(), nome: i.nome, f: n, a: 0 }, ...nova];
      });
      return nova;
    });
    setCompras((list) => list.filter((i) => !i.ok));
    avisar(`${noCarrinho.length} item(ns) guardado(s) na despensa`);
  };
  const lancar = () => {
    if (!totalCarrinho) { avisar("Coloque preço nos itens do carrinho"); return; }
    if (window.confirm(`Lançar ${fmtBRL(totalCarrinho)} como despesa paga hoje (categoria Mercado)?`)) onLancar(totalCarrinho);
  };
  const mandarFaltando = () => {
    const f = essenciais.filter((e) => falta(e) > 0);
    if (!f.length) { avisar("Não falta nada. Casa completa!"); return; }
    setCompras((list) => f.reduce((l, e) => garantirNaLista(l, e.nome, falta(e), e.un), list));
    avisar(`${f.length} item(ns) na lista de compras`);
  };
  const mandarAcabados = () => {
    const z = despensa.filter((d) => d.f + d.a === 0);
    if (!z.length) { avisar("Nenhum item acabou"); return; }
    setCompras((list) => z.reduce((l, d) => garantirNaLista(l, d.nome, 1, "un"), list));
    avisar(`${z.length} item(ns) na lista de compras`);
  };

  const itemLista = (it) => {
    const d = achaDesp(it.nome);
    return (
      <article key={it.id} className={`cp-item ${it.ok ? "ok" : ""}`}>
        <div className="cp-linha">
          <button className="cp-check" aria-label={`Marcar ${it.nome}`} onClick={() => mudarItem(it.id, { ok: !it.ok })}><span>{it.ok && <Icon nome="check" size={14} />}</span></button>
          <span className="cp-nome">{it.nome}{d && <small className="cp-tag">Em casa: {d.f} fechado(s), {d.a} aberto(s)</small>}</span>
          <button className="cc-icon-btn cp-x" aria-label={`Remover ${it.nome}`} onClick={() => setCompras((l) => l.filter((x) => x.id !== it.id))}><Icon nome="trash" size={16} /></button>
        </div>
        <div className="cp-linha cp-recuo">
          <Contador valor={it.q} passo={passoDe(it.un)} rotulo={`quantidade de ${it.nome}`} onChange={(q) => mudarItem(it.id, { q })} />
          <span className="cp-un">{it.un}</span>
          <CampoPreco valor={it.preco} rotulo={`preço de ${it.nome}`} onChange={(p) => { mudarItem(it.id, { preco: p }); lembrar(it.nome, p); }} />
          <span className={`cp-sub ${it.preco ? "" : "vazio"}`}>{it.preco ? fmtBRL(subtotal(it)) : "sem preço"}</span>
        </div>
      </article>
    );
  };

  const contFiltro = { todos: essenciais.length, comprar: 0, lista: 0, ok: 0 };
  essenciais.forEach((e) => { contFiltro[estado(e)]++; });
  const completos = contFiltro.ok;
  const despVisivel = despensa.filter((d) => !buscaD.trim() || chaveNome(d.nome).includes(chaveNome(buscaD)));
  const essVisivel = essenciais.filter((e) => filtroE === "todos" || estado(e) === filtroE);

  return (
    <section className="cc-secao">
      <div className="cp-abas" role="tablist">
        {[["lista", "Lista"], ["despensa", "Despensa"], ["essenciais", "Essenciais"]].map(([id, nome]) => (
          <button key={id} role="tab" aria-selected={sub === id} className={sub === id ? "ativo" : ""} onClick={() => setSub(id)}>{nome}</button>
        ))}
      </div>

      {sub === "lista" && (<>
        <form className="cp-form" onSubmit={enviarLista}>
          <input className="cp-input" value={fNome} onChange={(e) => setFNome(e.target.value)} placeholder="O que você precisa? Ex.: arroz" />
          <div className="cp-linha">
            <Contador valor={fQ} passo={passoDe(fUn)} rotulo="quantidade" onChange={setFQ} />
            <select className="cp-select" value={fUn} onChange={(e) => setFUn(e.target.value)} aria-label="Unidade">{UNIDADES.map((u) => <option key={u}>{u}</option>)}</select>
            <CampoPreco valor={fPreco} rotulo="preço por unidade" placeholder="Preço" onChange={setFPreco} />
          </div>
          <button type="submit" className="cc-btn cc-btn-primario" disabled={!fNome.trim()}><Icon nome="plus" size={15} /> Adicionar</button>
        </form>

        <div className="cc-secao-topo cp-titulo"><h2>Para comprar</h2><span className="cp-conta">{pend.length || ""}</span></div>
        {pend.length ? pend.map(itemLista) : <div className="cc-vazio"><p className="cc-vazio-sub">Nada pendente. Adicione um item acima.</p></div>}

        <div className="cc-secao-topo cp-titulo"><h2>No carrinho</h2><span className="cp-conta">{noCarrinho.length || ""}</span></div>
        {noCarrinho.length ? noCarrinho.map(itemLista) : <div className="cc-vazio"><p className="cc-vazio-sub">Toque no quadradinho quando pegar um item.</p></div>}

        <section className="cc-resumo-card cp-total">
          <p className="cc-resumo-rotulo">Total no carrinho</p>
          <p className="cc-resumo-valor">{fmtBRL(totalCarrinho)}</p>
          <p className="cc-resumo-sub">{noCarrinho.length ? (semPreco ? `${semPreco} item(ns) no carrinho sem preço` : `${noCarrinho.length} item(ns) somados`) : "Marque os itens que pegou"}{totalLista ? ` · Lista toda: ${fmtBRL(totalLista)}` : ""}</p>
          <button className="cc-btn cc-btn-primario" style={{ width: "100%", marginTop: 12 }} onClick={lancar} disabled={!totalCarrinho}>Lançar nas despesas do mês</button>
        </section>

        <div className="cp-acoes">
          <button className="cc-btn cc-btn-secundario" onClick={copiar}>Copiar lista</button>
          <button className="cc-btn cc-btn-secundario" onClick={guardarNaDespensa}>Guardar pegos na despensa</button>
          <button className="cc-btn cc-btn-secundario" onClick={() => { const n = noCarrinho.length; setCompras((l) => l.filter((i) => !i.ok)); avisar(n ? `${n} item(ns) tirado(s)` : "Nenhum item marcado"); }}>Tirar itens já pegos</button>
          <button className="cc-btn cc-btn-secundario cc-btn-perigo" onClick={() => { if (compras.length && window.confirm("Apagar a lista de compras inteira?")) setCompras([]); }}>Apagar lista</button>
        </div>
      </>)}

      {sub === "despensa" && (<>
        <form className="cp-form" onSubmit={enviarDesp}>
          <input className="cp-input" value={dNome} onChange={(e) => setDNome(e.target.value)} placeholder="O que tem em casa? Ex.: leite" />
          <div className="cp-linha">
            <div className="cp-cx"><span className="cp-rot fechado">Fechados</span><Contador valor={dF} inteiro tom="fechado" rotulo="fechados" onChange={setDF} /></div>
            <div className="cp-cx"><span className="cp-rot aberto">Abertos</span><Contador valor={dA} inteiro tom="aberto" rotulo="abertos" onChange={setDA} /></div>
          </div>
          <button type="submit" className="cc-btn cc-btn-primario" disabled={!dNome.trim()}><Icon nome="plus" size={15} /> Adicionar</button>
        </form>
        <input className="cc-busca-input" style={{ marginTop: 14 }} value={buscaD} onChange={(e) => setBuscaD(e.target.value)} placeholder="Procurar na despensa…" />
        <div className="cc-secao-topo cp-titulo"><h2>Na despensa</h2><span className="cp-conta">{despensa.length || ""}</span></div>
        {!despVisivel.length && <div className="cc-vazio"><p className="cc-vazio-sub">{despensa.length ? "Nada encontrado." : "Sua despensa está vazia. Adicione o que tem em casa."}</p></div>}
        {despVisivel.map((d) => {
          const total = d.f + d.a;
          return (
            <article key={d.id} className={`cp-item ${total === 0 ? "acabou" : ""}`}>
              <div className="cp-linha">
                <span className="cp-nome">{d.nome}</span>
                <span className={`cc-status ${total === 0 ? "cc-status-atrasado" : "cc-status-pago"}`}>{total === 0 ? "ACABOU" : `TOTAL ${total}`}</span>
                <button className="cc-icon-btn cp-x" aria-label={`Remover ${d.nome}`} onClick={() => setDespensa((l) => l.filter((x) => x.id !== d.id))}><Icon nome="trash" size={16} /></button>
              </div>
              <div className="cp-linha">
                <div className="cp-cx"><span className="cp-rot fechado">Fechados</span><Contador valor={d.f} inteiro tom="fechado" rotulo={`fechados de ${d.nome}`} onChange={(v) => mudarDesp(d.nome, () => ({ f: v }))} /></div>
                <div className="cp-cx"><span className="cp-rot aberto">Abertos</span><Contador valor={d.a} inteiro tom="aberto" rotulo={`abertos de ${d.nome}`} onChange={(v) => mudarDesp(d.nome, () => ({ a: v }))} /></div>
              </div>
              <div className="cp-linha cp-fim">
                {d.f > 0 && <button className="cc-btn cp-abrir" onClick={() => abrirUm(d.nome)}>Abri um</button>}
                <button className="cc-btn cp-comprar" onClick={() => { addLista(d.nome, 1, "un"); avisar(`${d.nome} foi pra lista`); }}><Icon nome="plus" size={14} /> Lista</button>
              </div>
            </article>
          );
        })}
        <div className="cp-acoes">
          <button className="cc-btn cc-btn-secundario" onClick={mandarAcabados}>Mandar os que acabaram pra lista</button>
          <button className="cc-btn cc-btn-secundario cc-btn-perigo" onClick={() => { if (despensa.length && window.confirm("Apagar a despensa inteira?")) setDespensa([]); }}>Apagar despensa</button>
        </div>
      </>)}

      {sub === "essenciais" && (<>
        <section className="cc-resumo-card">
          <p className="cc-resumo-rotulo">Essenciais completos em casa</p>
          <p className="cc-resumo-valor">{completos} de {essenciais.length}</p>
          <div className="cp-barra"><i style={{ width: `${essenciais.length ? Math.round((completos / essenciais.length) * 100) : 0}%` }} /></div>
          <button className="cc-btn cc-btn-primario" style={{ width: "100%", marginTop: 12 }} onClick={mandarFaltando}>Mandar tudo que falta pra lista</button>
        </section>

        <div className="cp-filtros">
          {[["todos", "Todos"], ["comprar", "Comprar"], ["lista", "Na lista"], ["ok", "Completos"]].map(([id, nome]) => (
            <button key={id} className={`cp-filtro ${id} ${filtroE === id ? "ativo" : ""}`} onClick={() => setFiltroE(id)}>{nome} <span>{contFiltro[id]}</span></button>
          ))}
        </div>

        {!essVisivel.length && <div className="cc-vazio"><p className="cc-vazio-sub">{essenciais.length ? "Nenhum item neste filtro." : "Nenhum essencial. Adicione abaixo ou restaure a cesta básica."}</p></div>}
        {essVisivel.map((e) => {
          const d = achaDesp(e.nome); const f = d ? d.f : 0; const a = d ? d.a : 0; const c = f + a;
          const fl = falta(e); const st = estado(e); const l = naLista(e.nome);
          const pct = e.q ? Math.min(100, Math.round((c / e.q) * 100)) : 100;
          return (
            <article key={e.id} className={`cp-item cp-ess ${st}`}>
              <div className="cp-linha">
                <span className="cp-nome">{e.nome}{e.emb && <small className="cp-emb">{e.emb}</small>}</span>
                <span className={`cc-status ${st === "ok" ? "cc-status-pago" : st === "lista" ? "cc-status-pendente" : "cc-status-atrasado"}`}>
                  {st === "ok" ? "NÃO PRECISA COMPRAR" : st === "lista" ? `NA LISTA (${fmtQ(l.q)} ${e.un})` : `COMPRAR ${fmtQ(fl)} ${e.un}`}
                </span>
              </div>
              <div className="cp-barra fina"><i className={fl && c ? "parcial" : ""} style={{ width: `${pct}%` }} /></div>
              <div className="cp-linha">
                <div className="cp-cx"><span className="cp-rot fechado">Fechados em casa</span><Contador valor={f} inteiro tom="fechado" rotulo={`fechados de ${e.nome}`} onChange={(v) => mudarDesp(e.nome, () => ({ f: v }))} /></div>
                <div className="cp-cx"><span className="cp-rot aberto">Abertos em casa</span><Contador valor={a} inteiro tom="aberto" rotulo={`abertos de ${e.nome}`} onChange={(v) => mudarDesp(e.nome, () => ({ a: v }))} /></div>
                <div className="cp-cx"><span className="cp-rot">Tem que ter</span><Contador valor={e.q} inteiro rotulo={`meta de ${e.nome}`} onChange={(v) => setEssenciais((list) => list.map((x) => (x.id === e.id ? { ...x, q: v } : x)))} /></div>
              </div>
              <div className="cp-linha cp-fim">
                {f > 0 && <button className="cc-btn cp-abrir" onClick={() => abrirUm(e.nome)}>Abri um</button>}
                {st === "comprar" && <button className="cc-btn cp-comprar" onClick={() => { setCompras((list) => garantirNaLista(list, e.nome, fl, e.un)); avisar(`${fmtQ(fl)} ${e.un} de ${e.nome} na lista`); }}><Icon nome="plus" size={14} /> Lista</button>}
                <button className="cc-icon-btn cp-x" aria-label={`Remover ${e.nome} dos essenciais`} onClick={() => setEssenciais((list) => list.filter((x) => x.id !== e.id))}><Icon nome="trash" size={16} /></button>
              </div>
            </article>
          );
        })}

        <form className="cp-form" style={{ marginTop: 14 }} onSubmit={enviarEss}>
          <div className="cp-linha">
            <input className="cp-input" value={eNome} onChange={(ev) => setENome(ev.target.value)} placeholder="Outro item que não pode faltar" />
            <input className="cp-input" value={eEmb} onChange={(ev) => setEEmb(ev.target.value)} placeholder="Embalagem (opcional)" />
          </div>
          <div className="cp-linha">
            <span className="cp-rot">Ter em casa</span>
            <Contador valor={eQ} inteiro rotulo="quanto ter" onChange={setEQ} />
            <select className="cp-select" value={eUn} onChange={(ev) => setEUn(ev.target.value)} aria-label="Unidade">{UNIDADES.map((u) => <option key={u}>{u}</option>)}</select>
          </div>
          <button type="submit" className="cc-btn cc-btn-primario" disabled={!eNome.trim()}><Icon nome="plus" size={15} /> Adicionar essencial</button>
        </form>
        <div className="cc-mais-dica">Já vem com a cesta básica para 4 adultos por mês (base aproximada: cesta do DIEESE para o Sudeste × 4, arredondada para embalagens comuns). Fechados e abertos são os mesmos da aba Despensa. Itens abertos contam como "em casa".</div>
        <div className="cp-acoes">
          <button className="cc-btn cc-btn-secundario" onClick={() => { if (window.confirm("Voltar os essenciais para a cesta básica? Itens que você adicionou serão apagados.")) setEssenciais(cestaPadrao()); }}>Restaurar cesta básica</button>
          <button className="cc-btn cc-btn-secundario cc-btn-perigo" onClick={() => { if (essenciais.length && window.confirm("Apagar todos os essenciais?")) setEssenciais([]); }}>Apagar essenciais</button>
        </div>
      </>)}
    </section>
  );
}

function TabInicio(props) {
  const { resumo, serieMeses, proximosVencimentos, listaVisivel, totalFiltrado, mostrarTudo, setMostrarTudo,
    expanded, setExpanded, statusDe, marcarPago, desmarcarPago, excluirItem, editar,
    filtroCategoria, setFiltroCategoria, filtroStatus, setFiltroStatus,
    buscaAberta, setBuscaAberta, busca, setBusca, mesLabel, verTodosVencimentos } = props;

  return (
    <>
      <section className="cc-resumo-card">
        <div className="cc-resumo-topo">
          <div>
            <p className="cc-resumo-rotulo">Total do mês</p>
            <p className="cc-resumo-valor">{fmtBRL(resumo.total)}</p>
            <p className="cc-resumo-sub">Despesas de {mesLabel}</p>
          </div>
          <Sparkline valores={serieMeses.map((s) => s.total)} />
        </div>
      </section>

      <section className="cc-chips">
        <div className="cc-chip">
          <span className="cc-chip-rotulo">Pago</span>
          <span className="cc-chip-valor pago">{fmtBRL(resumo.pago)}</span>
          <span className="cc-chip-icone pago"><Icon nome="check" size={13} /></span>
        </div>
        <div className="cc-chip">
          <span className="cc-chip-rotulo">A pagar</span>
          <span className="cc-chip-valor pendente">{fmtBRL(resumo.pendente)}</span>
          <span className="cc-chip-icone pendente"><Icon nome="clock" size={13} /></span>
        </div>
        <div className="cc-chip">
          <span className="cc-chip-rotulo">Atrasado</span>
          <span className="cc-chip-valor atrasado">{fmtBRL(resumo.atrasado)}</span>
          <span className="cc-chip-icone atrasado"><Icon nome="alert" size={13} /></span>
        </div>
      </section>

      {proximosVencimentos.length > 0 && (
        <section className="cc-secao">
          <div className="cc-secao-topo"><h2>Próximos vencimentos</h2><button className="cc-link" onClick={verTodosVencimentos}>Ver todos</button></div>
          <div className="cc-vencimentos-scroll">
            {proximosVencimentos.map((item) => {
              const cat = catById(item.categoria);
              return (
                <div key={item.key} className="cc-vencimento-card" onClick={() => setExpanded(item.key)}>
                  <span className="cc-icone-badge sm" style={{ "--cor": cat.cor }}>{cat.emoji}</span>
                  <span className="cc-vencimento-dia">{rotuloRelativo(item.vencimento)}</span>
                  <span className="cc-vencimento-nome">{cat.nome}</span>
                  <span className="cc-vencimento-valor">{fmtBRL(item.valor)}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="cc-secao">
        <div className="cc-secao-topo"><h2>Todas as contas</h2></div>
        <div className="cc-filtros">
          <Dropdown valor={filtroCategoria} onChange={setFiltroCategoria} opcoes={[{ id: "todas", nome: "Todas" }, ...CATEGORIAS]} />
          <Dropdown valor={filtroStatus} onChange={setFiltroStatus} opcoes={[{ id: "todos", nome: "Status" }, { id: "pendente", nome: "A pagar" }, { id: "pago", nome: "Pago" }, { id: "atrasado", nome: "Atrasado" }]} />
          <button className="cc-icon-btn bordado" aria-label="Buscar" onClick={() => setBuscaAberta((v) => !v)}><Icon nome="search" size={15} /></button>
        </div>
        {buscaAberta && <input className="cc-busca-input" autoFocus placeholder="Buscar por categoria ou empresa…" value={busca} onChange={(e) => setBusca(e.target.value)} />}

        {listaVisivel.length === 0 && (
          <div className="cc-vazio"><p>Nenhuma conta encontrada.</p><p className="cc-vazio-sub">Toque em "+" para adicionar uma conta fixa ou uma despesa avulsa.</p></div>
        )}

        {listaVisivel.map((item) => (
          <ContaCard key={item.key} item={item} status={statusDe(item)} aberto={expanded === item.key}
            onToggle={() => setExpanded(expanded === item.key ? null : item.key)}
            onMarcarPago={() => marcarPago(item, todayISO())} onDesmarcarPago={() => desmarcarPago(item)}
            onEditar={() => editar(item)} onExcluir={() => excluirItem(item)} />
        ))}

        {!mostrarTudo && totalFiltrado > listaVisivel.length && (
          <button className="cc-ver-todas" onClick={() => setMostrarTudo(true)}>Ver todas as contas</button>
        )}
      </section>
    </>
  );
}

function ContaCard({ item, status, aberto, onToggle, onMarcarPago, onDesmarcarPago, onEditar, onExcluir }) {
  const cat = catById(item.categoria);
  return (
    <article className={`cc-card ${aberto ? "aberto" : ""}`}>
      <button className="cc-card-topo" onClick={onToggle} aria-expanded={aberto}>
        <span className="cc-icone-badge" style={{ "--cor": cat.cor }}>{cat.emoji}</span>
        <span className="cc-card-corpo">
          <span className="cc-card-linha">
            <span className="cc-card-titulo">{cat.nome}</span>
            <span className={`cc-status cc-status-${status}`}>{status === "pago" ? "PAGO" : status === "atrasado" ? "ATRASADO" : "A PAGAR"}</span>
          </span>
          <span className="cc-card-linha">
            <span className="cc-card-subtitulo">{item.empresa || "—"}</span>
            <span className="cc-card-valor">{fmtBRL(item.valor)}</span>
          </span>
          <span className="cc-card-linha">
            <span></span>
            <span className="cc-card-data">{item.pago ? `Pago em: ${item.dataPagamento.split("-").reverse().join("/")}` : `Vencimento: ${item.vencimento.split("-").reverse().join("/")}`}</span>
          </span>
        </span>
        <span className="cc-card-chevron"><Icon nome="chevronRight" size={16} /></span>
      </button>
      {aberto && (
        <div className="cc-card-detalhe">
          <div className="cc-detalhe-acoes">
            {!item.pago ? (
              <button className="cc-btn cc-btn-primario" onClick={onMarcarPago}><Icon nome="check" size={15} /> Marcar como pago</button>
            ) : (
              <button className="cc-btn cc-btn-secundario" onClick={onDesmarcarPago}>Desfazer pagamento</button>
            )}
            <button className="cc-btn cc-btn-icone" aria-label="Editar" onClick={onEditar}><Icon nome="pencil" size={15} /></button>
            <button className="cc-btn cc-btn-icone cc-btn-perigo" aria-label="Excluir" onClick={onExcluir}><Icon nome="trash" size={15} /></button>
          </div>
        </div>
      )}
    </article>
  );
}

function TabCalendario({ cursor, itensDoMes, statusDe, diaSelecionado, setDiaSelecionado }) {
  const dim = daysInMonth(cursor.y, cursor.m);
  const primeiroDiaSemana = new Date(cursor.y, cursor.m, 1).getDay();
  const porDia = useMemo(() => {
    const mapa = {};
    itensDoMes.forEach((i) => { const dia = Number(i.vencimento.split("-")[2]); (mapa[dia] = mapa[dia] || []).push(i); });
    return mapa;
  }, [itensDoMes]);
  const celulas = [];
  for (let i = 0; i < primeiroDiaSemana; i++) celulas.push(null);
  for (let d = 1; d <= dim; d++) celulas.push(d);
  const itensDoDia = diaSelecionado ? (porDia[diaSelecionado] || []) : [];

  return (
    <section className="cc-secao">
      <h2 style={{ marginBottom: 10 }}>{MESES[cursor.m]} {cursor.y}</h2>
      <div className="cc-cal-semana">{DIAS_SEMANA.map((d, i) => <span key={i}>{d}</span>)}</div>
      <div className="cc-cal-grid">
        {celulas.map((d, i) => {
          if (!d) return <span key={i} className="cc-cal-vazio" />;
          const itens = porDia[d] || [];
          let pior = "";
          itens.forEach((it) => {
            const s = statusDe(it);
            if (s === "atrasado") pior = "atrasado";
            else if (s === "pendente" && pior !== "atrasado") pior = "pendente";
            else if (s === "pago" && pior === "") pior = "pago";
          });
          const isHoje = `${cursor.y}-${pad2(cursor.m + 1)}-${pad2(d)}` === todayISO();
          return (
            <button key={i} className={`cc-cal-dia ${diaSelecionado === d ? "selecionado" : ""} ${isHoje ? "hoje" : ""}`} onClick={() => setDiaSelecionado(diaSelecionado === d ? null : d)}>
              <span>{d}</span>{pior && <span className={`cc-cal-dot ${pior}`} />}
            </button>
          );
        })}
      </div>
      {diaSelecionado && (
        <div className="cc-cal-lista">
          <p className="cc-cal-lista-titulo">Dia {diaSelecionado}</p>
          {itensDoDia.length === 0 && <p className="cc-vazio-sub">Nenhuma conta neste dia.</p>}
          {itensDoDia.map((item) => {
            const cat = catById(item.categoria); const status = statusDe(item);
            return (
              <div key={item.key} className="cc-vencimento-card estatica">
                <span className="cc-icone-badge sm" style={{ "--cor": cat.cor }}>{cat.emoji}</span>
                <span className="cc-vencimento-nome">{cat.nome}</span>
                <span className={`cc-status cc-status-${status}`} style={{ marginLeft: "auto" }}>{status === "pago" ? "PAGO" : status === "atrasado" ? "ATRASADO" : "A PAGAR"}</span>
                <span className="cc-vencimento-valor">{fmtBRL(item.valor)}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function TabRelatorios({ serieMeses, itensDoMes, cursor }) {
  const max = Math.max(1, ...serieMeses.map((s) => s.total));
  const porCategoria = useMemo(() => {
    const mapa = {};
    itensDoMes.forEach((i) => { mapa[i.categoria] = (mapa[i.categoria] || 0) + Number(i.valor); });
    const total = Object.values(mapa).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(mapa).map(([id, valor]) => ({ cat: catById(id), valor, pct: (valor / total) * 100 })).sort((a, b) => b.valor - a.valor);
  }, [itensDoMes]);

  return (
    <>
      <section className="cc-secao">
        <h2>Últimos 6 meses</h2>
        <div className="cc-barras">
          {serieMeses.map((s, i) => (
            <div key={i} className="cc-barra-col">
              <div className="cc-barra-trilho"><div className="cc-barra-fill" style={{ height: `${(s.total / max) * 100}%` }} /></div>
              <span className="cc-barra-label">{MESES_ABREV[s.m]}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="cc-secao">
        <h2>Por categoria em {MESES[cursor.m].toLowerCase()}</h2>
        {porCategoria.length === 0 && <p className="cc-vazio-sub">Nenhuma despesa neste mês.</p>}
        {porCategoria.map(({ cat, valor, pct }) => (
          <div key={cat.id} className="cc-cat-linha">
            <span className="cc-icone-badge sm" style={{ "--cor": cat.cor }}>{cat.emoji}</span>
            <span className="cc-cat-nome">{cat.nome}</span>
            <span className="cc-cat-barra-trilho"><span className="cc-cat-barra-fill" style={{ width: `${pct}%`, background: cat.cor }} /></span>
            <span className="cc-cat-valor">{fmtBRL(valor)}</span>
          </div>
        ))}
      </section>
    </>
  );
}

function TabCategorias({ itensDoMes, onAbrirCategoria }) {
  const dados = useMemo(() => CATEGORIAS.map((cat) => {
    const itens = itensDoMes.filter((i) => i.categoria === cat.id);
    return { cat, total: itens.reduce((s, i) => s + Number(i.valor), 0), qtd: itens.length };
  }), [itensDoMes]);
  return (
    <section className="cc-secao">
      <h2>Categorias</h2>
      {dados.map(({ cat, total, qtd }) => (
        <button key={cat.id} className="cc-cat-card" onClick={() => onAbrirCategoria(cat.id)}>
          <span className="cc-icone-badge" style={{ "--cor": cat.cor }}>{cat.emoji}</span>
          <span className="cc-cat-card-info">
            <span className="cc-card-titulo">{cat.nome}</span>
            <span className="cc-card-subtitulo">{qtd} {qtd === 1 ? "conta" : "contas"} este mês</span>
          </span>
          <span className="cc-card-valor">{fmtBRL(total)}</span>
          <span className="cc-card-chevron"><Icon nome="chevronRight" size={16} /></span>
        </button>
      ))}
    </section>
  );
}

/* ---------- Senhas: cofre criptografado, guardado só neste aparelho ---------- */
const COFRE_KEY = "controle-casa:cofre";
const COFRE_ITER = 310000;
const BLOQUEIO_MS = 3 * 60 * 1000; // bloqueia sozinho depois de 3 min sem mexer
const paraB64 = (buf) => { const b = new Uint8Array(buf); let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
const deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derivarChave(senha, sal, iter) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function trancarCofre(chave, sal, iter, itens) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, chave, new TextEncoder().encode(JSON.stringify(itens)));
  return { v: 1, iter, sal: paraB64(sal), iv: paraB64(iv), dados: paraB64(dados) };
}
async function abrirCofre(senha, cofre) {
  const sal = deB64(cofre.sal);
  const chave = await derivarChave(senha, sal, cofre.iter);
  const txt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deB64(cofre.iv) }, chave, deB64(cofre.dados));
  return { chave, sal, itens: JSON.parse(new TextDecoder().decode(txt)) };
}
function gerarSenha(tam = 14) {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?";
  const r = crypto.getRandomValues(new Uint32Array(tam));
  return Array.from(r, (n) => letras[n % letras.length]).join("");
}

function TabSenhas({ avisar }) {
  const [cofre, setCofre] = useState(() => storage.get(COFRE_KEY));
  const [sessao, setSessao] = useState(null); // { chave, sal, iter } quando desbloqueado
  const [itens, setItens] = useState([]);
  const [visiveis, setVisiveis] = useState({});
  const [busca, setBusca] = useState("");
  const [sheet, setSheet] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [s1, setS1] = useState(""); const [s2, setS2] = useState("");
  const arquivoRef = useRef(null);

  const bloquear = useCallback(() => { setSessao(null); setItens([]); setVisiveis({}); setSheet(null); setS1(""); setS2(""); }, []);

  // bloqueia ao sair do app e depois de um tempo parado
  useEffect(() => {
    if (!sessao) return;
    let t = setTimeout(bloquear, BLOQUEIO_MS);
    const mexeu = () => { clearTimeout(t); t = setTimeout(bloquear, BLOQUEIO_MS); };
    const sumiu = () => { if (document.hidden) bloquear(); };
    ["pointerdown", "keydown", "scroll"].forEach((e) => window.addEventListener(e, mexeu, true));
    document.addEventListener("visibilitychange", sumiu);
    return () => {
      clearTimeout(t);
      ["pointerdown", "keydown", "scroll"].forEach((e) => window.removeEventListener(e, mexeu, true));
      document.removeEventListener("visibilitychange", sumiu);
    };
  }, [sessao, bloquear]);

  const salvar = async (novos, s = sessao) => {
    const c = await trancarCofre(s.chave, s.sal, s.iter, novos);
    storage.set(COFRE_KEY, c); setCofre(c); setItens(novos);
  };

  if (!window.crypto || !crypto.subtle) {
    return <section className="cc-secao"><h2>Senhas</h2><div className="cc-mais-dica">Este navegador não tem a proteção necessária. Abra o app pelo endereço https:// do GitHub Pages.</div></section>;
  }

  /* ----- primeira vez: criar a senha de acesso ----- */
  if (!cofre) {
    const criar = async (e) => {
      e.preventDefault(); setErro("");
      if (s1.length < 4) return setErro("Use pelo menos 4 caracteres.");
      if (s1 !== s2) return setErro("As duas senhas não estão iguais.");
      setOcupado(true);
      try {
        const sal = crypto.getRandomValues(new Uint8Array(16));
        const chave = await derivarChave(s1, sal, COFRE_ITER);
        const s = { chave, sal, iter: COFRE_ITER };
        await salvar([], s); setSessao(s); setS1(""); setS2(""); avisar("Cofre criado");
      } catch (err) { setErro("Não deu para criar o cofre."); }
      setOcupado(false);
    };
    return (
      <section className="cc-secao">
        <div className="cs-cadeado"><Icon nome="lock" size={30} /></div>
        <h2 style={{ textAlign: "center" }}>Crie sua senha de acesso</h2>
        <form className="cc-form" onSubmit={criar}>
          <div className="cc-campo"><label htmlFor="cs1">Senha de acesso</label><input id="cs1" type="password" autoComplete="new-password" value={s1} onChange={(e) => setS1(e.target.value)} /></div>
          <div className="cc-campo"><label htmlFor="cs2">Repita a senha</label><input id="cs2" type="password" autoComplete="new-password" value={s2} onChange={(e) => setS2(e.target.value)} /></div>
          {erro && <div className="cs-erro">{erro}</div>}
          <button type="submit" className="cc-btn cc-btn-primario" style={{ width: "100%", marginTop: 6 }} disabled={ocupado}>{ocupado ? "Criando…" : "Criar cofre"}</button>
        </form>
        <div className="cc-mais-dica">Pode ser a mesma senha ou PIN que você usa no tablet — é só digitar ela aqui. <b>Se esquecer essa senha, não tem como recuperar</b> as senhas guardadas.</div>
      </section>
    );
  }

  /* ----- bloqueado: pedir a senha ----- */
  if (!sessao) {
    const entrar = async (e) => {
      e.preventDefault(); if (!s1) return; setErro(""); setOcupado(true);
      try {
        const r = await abrirCofre(s1, cofre);
        setSessao({ chave: r.chave, sal: r.sal, iter: cofre.iter }); setItens(r.itens); setS1("");
      } catch (err) { setErro("Senha errada."); setS1(""); }
      setOcupado(false);
    };
    return (
      <section className="cc-secao">
        <div className="cs-cadeado"><Icon nome="lock" size={30} /></div>
        <h2 style={{ textAlign: "center" }}>Senhas bloqueadas</h2>
        <form className="cc-form" onSubmit={entrar}>
          <div className="cc-campo"><label htmlFor="csE">Senha de acesso</label><input id="csE" type="password" autoComplete="current-password" autoFocus value={s1} onChange={(e) => setS1(e.target.value)} /></div>
          {erro && <div className="cs-erro">{erro}</div>}
          <button type="submit" className="cc-btn cc-btn-primario" style={{ width: "100%", marginTop: 6 }} disabled={ocupado || !s1}>{ocupado ? "Abrindo…" : "Desbloquear"}</button>
        </form>
      </section>
    );
  }

  /* ----- desbloqueado ----- */
  const copiar = async (txt, oque) => {
    try { await navigator.clipboard.writeText(txt); avisar(`${oque} copiado`); } catch (e) { avisar("Não deu para copiar"); }
  };
  const salvarItem = async (f) => {
    const novos = sheet.item ? itens.map((i) => (i.id === sheet.item.id ? { ...i, ...f } : i)) : [...itens, { id: uid(), ...f }];
    novos.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    await salvar(novos); setSheet(null); avisar("Salvo");
  };
  const excluir = async (it) => {
    if (!window.confirm(`Apagar a senha de "${it.nome}"?`)) return;
    await salvar(itens.filter((i) => i.id !== it.id)); avisar("Apagada");
  };
  const exportar = () => {
    const blob = new Blob([JSON.stringify({ app: "controle-casa-senhas", ...cofre })], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `senhas-backup-${hojeLocal()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    avisar("Cópia baixada (protegida pela sua senha)");
  };
  const importar = (e) => {
    const arq = e.target.files && e.target.files[0]; e.target.value = ""; if (!arq) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      try {
        const c = JSON.parse(leitor.result);
        if (c.app !== "controle-casa-senhas" || !c.dados) throw new Error();
        if (!window.confirm("Trocar as senhas deste aparelho pelas da cópia? Para abrir, vai pedir a senha de acesso da cópia.")) return;
        const { app, ...resto } = c; storage.set(COFRE_KEY, resto); setCofre(resto); bloquear();
      } catch (err) { avisar("Arquivo inválido"); }
    };
    leitor.readAsText(arq);
  };

  const q = chaveNome(busca);
  const lista = q ? itens.filter((i) => chaveNome(`${i.nome} ${i.usuario} ${i.obs || ""}`).includes(q)) : itens;

  return (
    <section className="cc-secao">
      <div className="cc-secao-topo">
        <h2>Senhas</h2>
        <button className="cc-btn" onClick={bloquear}><Icon nome="lock" size={15} /> Bloquear</button>
      </div>
      {itens.length > 3 && <div className="cc-campo" style={{ marginBottom: 12 }}><input placeholder="Buscar…" value={busca} onChange={(e) => setBusca(e.target.value)} /></div>}

      {!itens.length && <div className="cc-vazio"><p>Nenhuma senha guardada ainda.</p><p className="cc-vazio-sub">Toque em "Adicionar senha".</p></div>}
      {itens.length > 0 && !lista.length && <div className="cc-vazio"><p className="cc-vazio-sub">Nada encontrado.</p></div>}

      {lista.map((it) => {
        const ver = !!visiveis[it.id];
        return (
          <div key={it.id} className="cc-card cs-item">
            <div className="cs-item-topo">
              <strong className="cc-card-titulo">{it.nome}</strong>
              <div className="cs-acoes">
                <button className="cs-mini" aria-label="Editar" onClick={() => setSheet({ item: it })}><Icon nome="pencil" size={15} /></button>
                <button className="cs-mini perigo" aria-label="Apagar" onClick={() => excluir(it)}><Icon nome="trash" size={15} /></button>
              </div>
            </div>
            {it.usuario && <div className="cs-linha">
              <span className="cs-rotulo">E-mail</span><span className="cs-valor">{it.usuario}</span>
              <button className="cs-mini" aria-label="Copiar e-mail" onClick={() => copiar(it.usuario, "E-mail")}><Icon nome="copy" size={15} /></button>
            </div>}
            <div className="cs-linha">
              <span className="cs-rotulo">Senha</span><span className="cs-valor cs-mono">{ver ? it.senha : "••••••••"}</span>
              <button className="cs-mini" aria-label={ver ? "Esconder senha" : "Mostrar senha"} onClick={() => setVisiveis((v) => ({ ...v, [it.id]: !ver }))}><Icon nome={ver ? "eyeOff" : "eye"} size={15} /></button>
              <button className="cs-mini" aria-label="Copiar senha" onClick={() => copiar(it.senha, "Senha")}><Icon nome="copy" size={15} /></button>
            </div>
            {it.obs && <div className="cs-obs">{it.obs}</div>}
          </div>
        );
      })}

      <button className="cc-btn cc-btn-primario" style={{ width: "100%", marginTop: 6 }} onClick={() => setSheet({})}><Icon nome="plus" size={16} /> Adicionar senha</button>

      <div className="cs-extras">
        <button className="cc-btn" onClick={() => setSheet({ trocar: true })}><Icon nome="lock" size={14} /> Trocar senha de acesso</button>
        <button className="cc-btn" onClick={exportar}>Baixar cópia de segurança</button>
        <button className="cc-btn" onClick={() => arquivoRef.current && arquivoRef.current.click()}>Restaurar cópia</button>
        <input ref={arquivoRef} type="file" accept=".json,application/json" style={{ display: "none" }} onChange={importar} />
      </div>
      <div className="cc-mais-dica">As senhas ficam só neste tablet, trancadas com a sua senha de acesso (nada vai pro GitHub). Bloqueia sozinho quando você sai do app ou fica 3 minutos sem mexer. Se limpar os dados do navegador, elas somem — por isso baixe a cópia de segurança de vez em quando.</div>

      {sheet && (
        <Sheet onClose={() => setSheet(null)}>
          {sheet.trocar
            ? <FormTrocarSenha cofre={cofre} onSalvar={async (nova) => {
                const sal = crypto.getRandomValues(new Uint8Array(16));
                const chave = await derivarChave(nova, sal, COFRE_ITER);
                const s = { chave, sal, iter: COFRE_ITER };
                await salvar(itens, s); setSessao(s); setSheet(null); avisar("Senha de acesso trocada");
              }} onCancelar={() => setSheet(null)} />
            : <FormSenha inicial={sheet.item} onSalvar={salvarItem} onCancelar={() => setSheet(null)} />}
        </Sheet>
      )}
    </section>
  );
}

function FormSenha({ inicial, onSalvar, onCancelar }) {
  const [nome, setNome] = useState(inicial ? inicial.nome : "");
  const [usuario, setUsuario] = useState(inicial ? inicial.usuario : "");
  const [senha, setSenha] = useState(inicial ? inicial.senha : "");
  const [obs, setObs] = useState((inicial && inicial.obs) || "");
  const [ver, setVer] = useState(false);
  const valido = nome.trim() && senha;
  return (
    <form className="cc-form" onSubmit={(e) => { e.preventDefault(); if (valido) onSalvar({ nome: nome.trim(), usuario: usuario.trim(), senha, obs: obs.trim() }); }}>
      <h2 className="cc-sheet-titulo">{inicial ? "Editar senha" : "Nova senha"}</h2>
      <div className="cc-campo"><label htmlFor="fsN">Nome (site ou app)</label><input id="fsN" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Gmail, Nubank, Netflix" autoComplete="off" /></div>
      <div className="cc-campo"><label htmlFor="fsU">E-mail ou usuário</label><input id="fsU" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="off" autoCapitalize="none" /></div>
      <div className="cc-campo">
        <label htmlFor="fsS">Senha</label>
        <div className="cs-senha-campo">
          <input id="fsS" type={ver ? "text" : "password"} value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" autoCapitalize="none" />
          <button type="button" className="cs-mini" aria-label={ver ? "Esconder" : "Mostrar"} onClick={() => setVer((v) => !v)}><Icon nome={ver ? "eyeOff" : "eye"} size={16} /></button>
        </div>
        <button type="button" className="cs-gerar" onClick={() => { setSenha(gerarSenha()); setVer(true); }}>Gerar senha forte</button>
      </div>
      <div className="cc-campo"><label htmlFor="fsO">Observação (opcional)</label><input id="fsO" value={obs} onChange={(e) => setObs(e.target.value)} autoComplete="off" /></div>
      <div className="cc-sheet-acoes">
        <button type="button" className="cc-btn cc-btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="cc-btn cc-btn-primario" disabled={!valido}>Salvar</button>
      </div>
    </form>
  );
}

function FormTrocarSenha({ cofre, onSalvar, onCancelar }) {
  const [atual, setAtual] = useState(""); const [nova, setNova] = useState(""); const [rep, setRep] = useState("");
  const [erro, setErro] = useState(""); const [ocupado, setOcupado] = useState(false);
  const enviar = async (e) => {
    e.preventDefault(); setErro("");
    if (nova.length < 4) return setErro("A nova senha precisa ter pelo menos 4 caracteres.");
    if (nova !== rep) return setErro("As novas senhas não estão iguais.");
    setOcupado(true);
    try { await abrirCofre(atual, cofre); } catch (err) { setOcupado(false); return setErro("A senha atual está errada."); }
    try { await onSalvar(nova); } catch (err) { setErro("Não deu para trocar."); }
    setOcupado(false);
  };
  return (
    <form className="cc-form" onSubmit={enviar}>
      <h2 className="cc-sheet-titulo">Trocar senha de acesso</h2>
      <div className="cc-campo"><label htmlFor="ftA">Senha atual</label><input id="ftA" type="password" value={atual} onChange={(e) => setAtual(e.target.value)} /></div>
      <div className="cc-campo"><label htmlFor="ftN">Nova senha</label><input id="ftN" type="password" autoComplete="new-password" value={nova} onChange={(e) => setNova(e.target.value)} /></div>
      <div className="cc-campo"><label htmlFor="ftR">Repita a nova senha</label><input id="ftR" type="password" autoComplete="new-password" value={rep} onChange={(e) => setRep(e.target.value)} /></div>
      {erro && <div className="cs-erro">{erro}</div>}
      <div className="cc-sheet-acoes">
        <button type="button" className="cc-btn cc-btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="cc-btn cc-btn-primario" disabled={ocupado}>{ocupado ? "Trocando…" : "Trocar"}</button>
      </div>
    </form>
  );
}

function TabMais({ tema, setTema, onLimpar, totalContas }) {
  const escuro = tema === "escuro";
  return (
    <section className="cc-secao">
      <h2>Mais</h2>
      <div className="cc-mais-linha">
        <span>Modo noturno</span>
        <button className={`cc-switch ${escuro ? "on" : ""}`} onClick={() => setTema(escuro ? "claro" : "escuro")} aria-label="Alternar modo noturno"><span className="cc-switch-bolinha" /></button>
      </div>
      <div className="cc-mais-info"><Icon nome="info" size={14} /> {totalContas} conta{totalContas === 1 ? "" : "s"} cadastrada{totalContas === 1 ? "" : "s"} neste dispositivo.</div>
      <button className="cc-btn cc-btn-secundario" style={{ width: "100%", justifyContent: "center", marginTop: 18 }} onClick={onLimpar}><Icon nome="shield" size={15} /> Apagar todos os dados</button>
      <div className="cc-mais-dica">Os dados ficam salvos neste navegador/aparelho. Se limpar os dados do navegador ou trocar de celular, eles não são transferidos automaticamente.</div>
    </section>
  );
}

function TabBtn({ ativo, onClick, nome, label }) {
  return <button className={`cc-tab-btn ${ativo ? "ativo" : ""}`} onClick={onClick}><Icon nome={nome} size={20} /><span>{label}</span></button>;
}

function Sparkline({ valores }) {
  const w = 110, h = 40;
  const max = Math.max(...valores, 1), min = Math.min(...valores, 0);
  const range = max - min || 1;
  const pontos = valores.map((v, i) => {
    const x = (i / (valores.length - 1 || 1)) * w;
    const y = h - ((v - min) / range) * (h - 6) - 3;
    return `${x},${y}`;
  });
  const ultimo = pontos[pontos.length - 1] ? pontos[pontos.length - 1].split(",") : [0, 0];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="cc-sparkline">
      <polyline points={pontos.join(" ")} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={ultimo[0]} cy={ultimo[1]} r="3" fill="var(--accent)" />
    </svg>
  );
}

function Dropdown({ valor, onChange, opcoes }) {
  const [aberto, setAberto] = useState(false);
  const atual = opcoes.find((o) => o.id === valor) || opcoes[0];
  return (
    <div className="cc-dropdown">
      <button className="cc-dropdown-btn" onClick={() => setAberto((v) => !v)}>{atual.nome} <Icon nome="chevronDown" size={13} /></button>
      {aberto && (
        <>
          <div className="cc-dropdown-fundo" onClick={() => setAberto(false)} />
          <div className="cc-dropdown-menu">
            {opcoes.map((o) => (
              <button key={o.id} className={`cc-dropdown-item ${o.id === valor ? "selecionado" : ""}`} onClick={() => { onChange(o.id); setAberto(false); }}>{o.nome}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Sheet({ children, onClose }) {
  return (
    <div className="cc-sheet-fundo" onClick={onClose}>
      <div className="cc-sheet" onClick={(e) => e.stopPropagation()}><div className="cc-sheet-alca" />{children}</div>
    </div>
  );
}

function SeletorMes({ cursor, onEscolher }) {
  const [ano, setAno] = useState(cursor.y);
  return (
    <div>
      <h2 className="cc-sheet-titulo">Escolher mês</h2>
      <div className="cc-picker-ano">
        <button onClick={() => setAno((a) => a - 1)}><Icon nome="chevronLeft" size={16} /></button>
        <span>{ano}</span>
        <button onClick={() => setAno((a) => a + 1)}><Icon nome="chevronRight" size={16} /></button>
      </div>
      <div className="cc-picker-meses">
        {MESES_ABREV.map((m, i) => (
          <button key={i} className={`cc-picker-mes ${ano === cursor.y && i === cursor.m ? "selecionado" : ""}`} onClick={() => onEscolher(ano, i)}>{m}</button>
        ))}
      </div>
    </div>
  );
}

function EscolhaTipo({ onFixa, onAvulsa }) {
  return (
    <div className="cc-escolha">
      <h2 className="cc-sheet-titulo">O que você quer adicionar?</h2>
      <button className="cc-opcao" onClick={onFixa}>
        <span className="cc-opcao-icone"><Icon nome="clock" size={18} /></span>
        <span><strong>Conta fixa</strong><small>Energia, água, internet… se repete todo mês</small></span>
      </button>
      <button className="cc-opcao" onClick={onAvulsa}>
        <span className="cc-opcao-icone">📄</span>
        <span><strong>Despesa avulsa</strong><small>Um gasto pontual, fora da rotina</small></span>
      </button>
    </div>
  );
}

function SeletorCategoria({ valor, onChange }) {
  return (
    <div className="cc-campo">
      <label>Categoria</label>
      <div className="cc-categorias">
        {CATEGORIAS.map((c) => (
          <button key={c.id} type="button" className={`cc-categoria-chip ${valor === c.id ? "selecionada" : ""}`} style={{ "--cor": c.cor }} onClick={() => onChange(c.id)}>
            <span>{c.emoji}</span><span>{c.nome}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FormConta({ inicial, onSalvar, onCancelar }) {
  const [categoria, setCategoria] = useState((inicial && inicial.categoria) || "energia");
  const [empresa, setEmpresa] = useState(inicial ? inicial.empresa : catById("energia").empresaPadrao);
  const [valor, setValor] = useState(inicial ? inicial.valor : "");
  const [dia, setDia] = useState(inicial ? inicial.diaVencimento : 10);

  useEffect(() => { if (!inicial) setEmpresa(catById(categoria).empresaPadrao); }, [categoria]);
  const valido = empresa.trim() && Number(valor) > 0 && dia >= 1 && dia <= 31;

  return (
    <form className="cc-form" onSubmit={(e) => { e.preventDefault(); onSalvar({ categoria, empresa: empresa.trim(), valor: Number(valor), diaVencimento: Number(dia) }); }}>
      <h2 className="cc-sheet-titulo">{inicial ? "Editar conta fixa" : "Nova conta fixa"}</h2>
      <SeletorCategoria valor={categoria} onChange={setCategoria} />
      <div className="cc-campo"><label htmlFor="empresa">Empresa / fornecedor</label><input id="empresa" value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Ex.: Enel, Comgás…" /></div>
      <div className="cc-campo-linha">
        <div className="cc-campo"><label htmlFor="valor">Valor médio</label><input id="valor" type="number" min="0" step="0.01" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" /></div>
        <div className="cc-campo"><label htmlFor="dia">Dia do vencimento</label><input id="dia" type="number" min="1" max="31" value={dia} onChange={(e) => setDia(e.target.value)} /></div>
      </div>
      <div className="cc-sheet-acoes">
        <button type="button" className="cc-btn cc-btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="cc-btn cc-btn-primario" disabled={!valido}>Salvar</button>
      </div>
    </form>
  );
}

function FormAvulsa({ inicial, onSalvar, onCancelar, mesAtual }) {
  const [categoria, setCategoria] = useState((inicial && inicial.categoria) || "outros");
  const [empresa, setEmpresa] = useState((inicial && inicial.empresa) || "");
  const [valor, setValor] = useState(inicial ? inicial.valor : "");
  const [vencimento, setVencimento] = useState((inicial && inicial.vencimento) || `${mesAtual}-10`);
  const valido = empresa.trim() && Number(valor) > 0 && vencimento;

  return (
    <form className="cc-form" onSubmit={(e) => { e.preventDefault(); onSalvar({ categoria, empresa: empresa.trim(), valor: Number(valor), vencimento }); }}>
      <h2 className="cc-sheet-titulo">{inicial ? "Editar despesa avulsa" : "Nova despesa avulsa"}</h2>
      <SeletorCategoria valor={categoria} onChange={setCategoria} />
      <div className="cc-campo"><label htmlFor="empresaA">Descrição</label><input id="empresaA" value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Ex.: Conserto do chuveiro" /></div>
      <div className="cc-campo-linha">
        <div className="cc-campo"><label htmlFor="valorA">Valor</label><input id="valorA" type="number" min="0" step="0.01" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" /></div>
        <div className="cc-campo"><label htmlFor="vencA">Vencimento</label><input id="vencA" type="date" value={vencimento} onChange={(e) => setVencimento(e.target.value)} /></div>
      </div>
      <div className="cc-sheet-acoes">
        <button type="button" className="cc-btn cc-btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="cc-btn cc-btn-primario" disabled={!valido}>Salvar</button>
      </div>
    </form>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<ControleCasa />);
