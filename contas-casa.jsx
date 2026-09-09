import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Zap, Droplet, Flame, Wifi, Phone, Tv, Building2, Home as HomeIcon,
  FileText, Plus, Moon, Sun, Check, X, ChevronLeft, ChevronRight,
  Trash2, Pencil, CalendarCheck, CalendarClock, CircleAlert, Loader2
} from "lucide-react";

/* ---------- Categorias (ícone + cor imitam a identidade das concessionárias, sem usar logos reais) ---------- */
const CATEGORIAS = [
  { id: "energia",     nome: "Energia",              Icon: Zap,        cor: "#D9542F" },
  { id: "agua",        nome: "Água",                 Icon: Droplet,    cor: "#2B6CB0" },
  { id: "gas",         nome: "Gás",                  Icon: Flame,      cor: "#3D7A99" },
  { id: "internet",    nome: "Internet",             Icon: Wifi,       cor: "#6B4FA0" },
  { id: "telefone",    nome: "Telefone/Celular",     Icon: Phone,      cor: "#4F7A4F" },
  { id: "tv",          nome: "TV/Streaming",         Icon: Tv,         cor: "#A0522D" },
  { id: "condominio",  nome: "Condomínio",           Icon: Building2,  cor: "#5A6B57" },
  { id: "aluguel",     nome: "Aluguel/Financiamento",Icon: HomeIcon,   cor: "#8A5A3B" },
  { id: "outros",      nome: "Outra despesa",        Icon: FileText,   cor: "#6B6459" },
];
const catById = (id) => CATEGORIAS.find((c) => c.id === id) || CATEGORIAS[CATEGORIAS.length - 1];

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const pad2 = (n) => String(n).padStart(2, "0");
const monthKey = (y, m) => `${y}-${pad2(m + 1)}`;
const fmtBRL = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtDataCurta = (iso) => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}`;
};
const todayISO = () => new Date().toISOString().slice(0, 10);

function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }

/* ---------- App ---------- */
export default function ContasCasa() {
  const [ready, setReady] = useState(false);
  const [tema, setTema] = useState("claro");
  const [bills, setBills] = useState([]);     // contas fixas/recorrentes (templates)
  const [avulsas, setAvulsas] = useState([]); // despesas fora da rotina
  const [payments, setPayments] = useState({}); // { "billId:YYYY-MM": {pago, dataPagamento, valorPago} }
  const [hoje] = useState(new Date());
  const [cursor, setCursor] = useState({ y: hoje.getFullYear(), m: hoje.getMonth() });
  const [sheet, setSheet] = useState(null); // { mode: 'novaConta'|'novaAvulsa'|'editarConta'|'editarAvulsa', data }
  const [expanded, setExpanded] = useState(null);
  const [saving, setSaving] = useState(false);

  const mKey = monthKey(cursor.y, cursor.m);

  /* ---- carregar dados persistidos ---- */
  useEffect(() => {
    (async () => {
      try {
        const [b, a, p, t] = await Promise.allSettled([
          window.storage.get("contas-casa:bills"),
          window.storage.get("contas-casa:avulsas"),
          window.storage.get("contas-casa:payments"),
          window.storage.get("contas-casa:tema"),
        ]);
        if (b.status === "fulfilled" && b.value) setBills(JSON.parse(b.value.value));
        if (a.status === "fulfilled" && a.value) setAvulsas(JSON.parse(a.value.value));
        if (p.status === "fulfilled" && p.value) setPayments(JSON.parse(p.value.value));
        if (t.status === "fulfilled" && t.value) setTema(JSON.parse(t.value.value));
      } catch (e) { /* primeira vez usando o app, sem dados ainda */ }
      setReady(true);
    })();
  }, []);

  const persist = useCallback(async (key, value) => {
    try { await window.storage.set(key, JSON.stringify(value)); }
    catch (e) { console.error("Falha ao salvar", key, e); }
  }, []);

  useEffect(() => { if (ready) persist("contas-casa:bills", bills); }, [bills, ready, persist]);
  useEffect(() => { if (ready) persist("contas-casa:avulsas", avulsas); }, [avulsas, ready, persist]);
  useEffect(() => { if (ready) persist("contas-casa:payments", payments); }, [payments, ready, persist]);
  useEffect(() => { if (ready) persist("contas-casa:tema", tema); }, [tema, ready, persist]);

  /* ---- instâncias do mês selecionado ---- */
  const itensDoMes = useMemo(() => {
    const dim = daysInMonth(cursor.y, cursor.m);
    const fixas = bills.map((b) => {
      const dia = Math.min(b.diaVencimento, dim);
      const vencimento = `${cursor.y}-${pad2(cursor.m + 1)}-${pad2(dia)}`;
      const pKey = `${b.id}:${mKey}`;
      const pag = payments[pKey];
      return {
        tipo: "fixa", billId: b.id, key: pKey,
        categoria: b.categoria, nome: b.nome,
        valor: pag?.valorPago ?? b.valor,
        vencimento,
        pago: !!pag?.pago,
        dataPagamento: pag?.dataPagamento || null,
      };
    });
    const soltas = avulsas
      .filter((a) => a.vencimento.slice(0, 7) === mKey)
      .map((a) => ({
        tipo: "avulsa", billId: a.id, key: a.id,
        categoria: a.categoria, nome: a.nome,
        valor: a.valor, vencimento: a.vencimento,
        pago: !!a.pago, dataPagamento: a.dataPagamento || null,
      }));
    return [...fixas, ...soltas].sort((x, y) => x.vencimento.localeCompare(y.vencimento));
  }, [bills, avulsas, payments, cursor, mKey]);

  const statusDe = (item) => {
    if (item.pago) return "pago";
    return item.vencimento < todayISO() ? "atrasado" : "pendente";
  };

  const resumo = useMemo(() => {
    let pago = 0, pendente = 0;
    itensDoMes.forEach((i) => (i.pago ? (pago += Number(i.valor)) : (pendente += Number(i.valor))));
    return { pago, pendente, total: pago + pendente };
  }, [itensDoMes]);

  /* ---- ações ---- */
  const marcarPago = (item, dataPagamento) => {
    if (item.tipo === "fixa") {
      setPayments((p) => ({ ...p, [item.key]: { pago: true, dataPagamento, valorPago: item.valor } }));
    } else {
      setAvulsas((list) => list.map((a) => (a.id === item.billId ? { ...a, pago: true, dataPagamento } : a)));
    }
  };
  const desmarcarPago = (item) => {
    if (item.tipo === "fixa") {
      setPayments((p) => ({ ...p, [item.key]: { pago: false, dataPagamento: null, valorPago: item.valor } }));
    } else {
      setAvulsas((list) => list.map((a) => (a.id === item.billId ? { ...a, pago: false, dataPagamento: null } : a)));
    }
  };
  const excluirItem = (item) => {
    if (item.tipo === "fixa") setBills((list) => list.filter((b) => b.id !== item.billId));
    else setAvulsas((list) => list.filter((a) => a.id !== item.billId));
    setExpanded(null);
  };

  const salvarNovaConta = (form) => {
    setSaving(true);
    setBills((list) => [...list, { id: crypto.randomUUID(), ...form }]);
    setTimeout(() => setSaving(false), 250);
    setSheet(null);
  };
  const salvarNovaAvulsa = (form) => {
    setSaving(true);
    setAvulsas((list) => [...list, { id: crypto.randomUUID(), pago: false, dataPagamento: null, ...form }]);
    setTimeout(() => setSaving(false), 250);
    setSheet(null);
  };
  const salvarEdicaoConta = (id, form) => {
    setBills((list) => list.map((b) => (b.id === id ? { ...b, ...form } : b)));
    setSheet(null);
  };
  const salvarEdicaoAvulsa = (id, form) => {
    setAvulsas((list) => list.map((a) => (a.id === id ? { ...a, ...form } : a)));
    setSheet(null);
  };

  const mudarMes = (delta) => {
    let m = cursor.m + delta, y = cursor.y;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setCursor({ y, m });
    setExpanded(null);
  };

  const escuro = tema === "escuro";

  return (
    <div className={`cc-root ${escuro ? "escuro" : "claro"}`}>
      <style>{CSS}</style>

      <header className="cc-header">
        <div className="cc-header-top">
          <div>
            <p className="cc-eyebrow">Casa</p>
            <h1 className="cc-titulo">Contas</h1>
          </div>
          <button
            className="cc-tema-toggle"
            aria-label={escuro ? "Ativar modo claro" : "Ativar modo noturno"}
            onClick={() => setTema(escuro ? "claro" : "escuro")}
          >
            {escuro ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="cc-mes-nav">
          <button aria-label="Mês anterior" onClick={() => mudarMes(-1)}><ChevronLeft size={20} /></button>
          <span className="cc-mes-label">{MESES[cursor.m]} <span className="cc-ano">{cursor.y}</span></span>
          <button aria-label="Próximo mês" onClick={() => mudarMes(1)}><ChevronRight size={20} /></button>
        </div>

        <div className="cc-resumo">
          <div className="cc-resumo-num">
            <span className="cc-resumo-valor">{fmtBRL(resumo.pendente)}</span>
            <span className="cc-resumo-rotulo">a pagar</span>
          </div>
          <div className="cc-resumo-barra">
            <div
              className="cc-resumo-barra-fill"
              style={{ width: resumo.total ? `${(resumo.pago / resumo.total) * 100}%` : "0%" }}
            />
          </div>
          <div className="cc-resumo-num alinhar-direita">
            <span className="cc-resumo-valor pago">{fmtBRL(resumo.pago)}</span>
            <span className="cc-resumo-rotulo">já pago</span>
          </div>
        </div>
      </header>

      <main className="cc-lista">
        {!ready && (
          <div className="cc-carregando"><Loader2 className="cc-spin" size={18} /> Carregando…</div>
        )}

        {ready && itensDoMes.length === 0 && (
          <div className="cc-vazio">
            <p>Nenhuma conta neste mês.</p>
            <p className="cc-vazio-sub">Toque em “+” para adicionar uma conta fixa ou uma despesa avulsa.</p>
          </div>
        )}

        {itensDoMes.map((item) => {
          const cat = catById(item.categoria);
          const status = statusDe(item);
          const aberto = expanded === item.key;
          return (
            <article key={item.key} className={`cc-card ${aberto ? "aberto" : ""}`}>
              <button
                className="cc-card-topo"
                onClick={() => setExpanded(aberto ? null : item.key)}
                aria-expanded={aberto}
              >
                <span className="cc-icone" style={{ "--cor": cat.cor }}>
                  <cat.Icon size={18} />
                </span>
                <span className="cc-card-info">
                  <span className="cc-card-nome">{item.nome}</span>
                  <span className="cc-card-categoria">{cat.nome}</span>
                </span>
                <span className="cc-card-perfuracao" aria-hidden="true" />
                <span className="cc-card-direita">
                  <span className="cc-card-valor">{fmtBRL(item.valor)}</span>
                  <span className={`cc-status cc-status-${status}`}>
                    {status === "pago" && <><Check size={12} /> Pago {fmtDataCurta(item.dataPagamento)}</>}
                    {status === "pendente" && <><CalendarClock size={12} /> Vence {fmtDataCurta(item.vencimento)}</>}
                    {status === "atrasado" && <><CircleAlert size={12} /> Venceu {fmtDataCurta(item.vencimento)}</>}
                  </span>
                </span>
              </button>

              {aberto && (
                <div className="cc-card-detalhe">
                  <div className="cc-detalhe-linha">
                    <span>Vencimento</span>
                    <strong>{item.vencimento.split("-").reverse().join("/")}</strong>
                  </div>
                  <div className="cc-detalhe-linha">
                    <span>Pagamento</span>
                    <strong>{item.dataPagamento ? item.dataPagamento.split("-").reverse().join("/") : "não pago"}</strong>
                  </div>

                  <div className="cc-detalhe-acoes">
                    {!item.pago ? (
                      <button
                        className="cc-btn cc-btn-primario"
                        onClick={() => marcarPago(item, todayISO())}
                      >
                        <CalendarCheck size={15} /> Marcar como pago
                      </button>
                    ) : (
                      <button className="cc-btn cc-btn-secundario" onClick={() => desmarcarPago(item)}>
                        Desfazer pagamento
                      </button>
                    )}
                    <button
                      className="cc-btn cc-btn-icone"
                      aria-label="Editar"
                      onClick={() =>
                        setSheet({
                          mode: item.tipo === "fixa" ? "editarConta" : "editarAvulsa",
                          data: item.tipo === "fixa"
                            ? bills.find((b) => b.id === item.billId)
                            : avulsas.find((a) => a.id === item.billId),
                        })
                      }
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="cc-btn cc-btn-icone cc-btn-perigo"
                      aria-label="Excluir"
                      onClick={() => excluirItem(item)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
        <div style={{ height: 96 }} />
      </main>

      <button className="cc-fab" onClick={() => setSheet({ mode: "escolher" })} aria-label="Adicionar conta">
        <Plus size={24} />
      </button>

      {sheet && (
        <Sheet onClose={() => setSheet(null)}>
          {sheet.mode === "escolher" && (
            <EscolhaTipo
              onFixa={() => setSheet({ mode: "novaConta" })}
              onAvulsa={() => setSheet({ mode: "novaAvulsa" })}
            />
          )}
          {sheet.mode === "novaConta" && (
            <FormConta onSalvar={salvarNovaConta} onCancelar={() => setSheet(null)} />
          )}
          {sheet.mode === "editarConta" && (
            <FormConta
              inicial={sheet.data}
              onSalvar={(f) => salvarEdicaoConta(sheet.data.id, f)}
              onCancelar={() => setSheet(null)}
            />
          )}
          {sheet.mode === "novaAvulsa" && (
            <FormAvulsa onSalvar={salvarNovaAvulsa} onCancelar={() => setSheet(null)} mesAtual={mKey} />
          )}
          {sheet.mode === "editarAvulsa" && (
            <FormAvulsa
              inicial={sheet.data}
              onSalvar={(f) => salvarEdicaoAvulsa(sheet.data.id, f)}
              onCancelar={() => setSheet(null)}
              mesAtual={mKey}
            />
          )}
        </Sheet>
      )}
      {saving && <div className="cc-toast">Conta adicionada</div>}
    </div>
  );
}

/* ---------- Folha inferior (bottom sheet) ---------- */
function Sheet({ children, onClose }) {
  return (
    <div className="cc-sheet-fundo" onClick={onClose}>
      <div className="cc-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="cc-sheet-alca" />
        {children}
      </div>
    </div>
  );
}

function EscolhaTipo({ onFixa, onAvulsa }) {
  return (
    <div className="cc-escolha">
      <h2 className="cc-sheet-titulo">O que você quer adicionar?</h2>
      <button className="cc-opcao" onClick={onFixa}>
        <span className="cc-opcao-icone"><CalendarClock size={20} /></span>
        <span>
          <strong>Conta fixa</strong>
          <small>Energia, água, internet… se repete todo mês</small>
        </span>
      </button>
      <button className="cc-opcao" onClick={onAvulsa}>
        <span className="cc-opcao-icone"><FileText size={20} /></span>
        <span>
          <strong>Despesa avulsa</strong>
          <small>Um gasto pontual, fora da rotina</small>
        </span>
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
          <button
            key={c.id}
            type="button"
            className={`cc-categoria-chip ${valor === c.id ? "selecionada" : ""}`}
            style={{ "--cor": c.cor }}
            onClick={() => onChange(c.id)}
          >
            <c.Icon size={16} />
            <span>{c.nome}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FormConta({ inicial, onSalvar, onCancelar }) {
  const [categoria, setCategoria] = useState(inicial?.categoria || "energia");
  const [nome, setNome] = useState(inicial?.nome ?? catById(inicial?.categoria || "energia").nome);
  const [valor, setValor] = useState(inicial?.valor ?? "");
  const [dia, setDia] = useState(inicial?.diaVencimento ?? 10);

  useEffect(() => {
    if (!inicial) setNome(catById(categoria).nome);
  }, [categoria, inicial]);

  const valido = nome.trim() && Number(valor) > 0 && dia >= 1 && dia <= 31;

  return (
    <form
      className="cc-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSalvar({ categoria, nome: nome.trim(), valor: Number(valor), diaVencimento: Number(dia) });
      }}
    >
      <h2 className="cc-sheet-titulo">{inicial ? "Editar conta fixa" : "Nova conta fixa"}</h2>
      <SeletorCategoria valor={categoria} onChange={setCategoria} />

      <div className="cc-campo">
        <label htmlFor="nome">Nome da conta</label>
        <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Enel, Comgás…" />
      </div>

      <div className="cc-campo-linha">
        <div className="cc-campo">
          <label htmlFor="valor">Valor médio</label>
          <input id="valor" type="number" min="0" step="0.01" inputMode="decimal"
            value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
        </div>
        <div className="cc-campo">
          <label htmlFor="dia">Dia do vencimento</label>
          <input id="dia" type="number" min="1" max="31"
            value={dia} onChange={(e) => setDia(e.target.value)} />
        </div>
      </div>

      <div className="cc-sheet-acoes">
        <button type="button" className="cc-btn cc-btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="cc-btn cc-btn-primario" disabled={!valido}>Salvar</button>
      </div>
    </form>
  );
}

function FormAvulsa({ inicial, onSalvar, onCancelar, mesAtual }) {
  const [categoria, setCategoria] = useState(inicial?.categoria || "outros");
  const [nome, setNome] = useState(inicial?.nome || "");
  const [valor, setValor] = useState(inicial?.valor ?? "");
  const [vencimento, setVencimento] = useState(inicial?.vencimento || `${mesAtual}-10`);

  const valido = nome.trim() && Number(valor) > 0 && vencimento;

  return (
    <form
      className="cc-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSalvar({ categoria, nome: nome.trim(), valor: Number(valor), vencimento });
      }}
    >
      <h2 className="cc-sheet-titulo">{inicial ? "Editar despesa avulsa" : "Nova despesa avulsa"}</h2>
      <SeletorCategoria valor={categoria} onChange={setCategoria} />

      <div className="cc-campo">
        <label htmlFor="nomeA">Descrição</label>
        <input id="nomeA" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Conserto do chuveiro" />
      </div>

      <div className="cc-campo-linha">
        <div className="cc-campo">
          <label htmlFor="valorA">Valor</label>
          <input id="valorA" type="number" min="0" step="0.01" inputMode="decimal"
            value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
        </div>
        <div className="cc-campo">
          <label htmlFor="vencA">Vencimento</label>
          <input id="vencA" type="date" value={vencimento} onChange={(e) => setVencimento(e.target.value)} />
        </div>
      </div>

      <div className="cc-sheet-acoes">
        <button type="button" className="cc-btn cc-btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="cc-btn cc-btn-primario" disabled={!valido}>Salvar</button>
      </div>
    </form>
  );
}

/* ---------- Estilo ---------- */
const CSS = `
.cc-root{
  --paper:#EEEAE0; --paper-alt:#E4DFD1; --ink:#20281F; --ink-dim:#5C6156;
  --line:#C9C1A9; --accent:#2F6F5E; --accent-ink:#F4F1E6;
  --warn:#B8873D; --danger:#B4483A;
  --shadow: 0 10px 24px rgba(32,40,31,0.14);
  font-family: "Source Serif 4","Iowan Old Style",Georgia,serif;
  background:var(--paper); color:var(--ink);
  min-height:100vh; max-width:480px; margin:0 auto; position:relative;
  padding-bottom:8px; transition:background .25s ease, color .25s ease;
}
.cc-root.escuro{
  --paper:#14181A; --paper-alt:#1B211F; --ink:#EDE7D8; --ink-dim:#9AA096;
  --line:#333C36; --accent:#5FB89A; --accent-ink:#0E1512;
  --warn:#E0A85C; --danger:#E17862;
  --shadow: 0 10px 28px rgba(0,0,0,0.45);
}
.cc-root *{ box-sizing:border-box; }
.cc-root .cc-spin{ animation: cc-spin 1s linear infinite; }
@keyframes cc-spin{ to{ transform:rotate(360deg);} }

.cc-header{ padding:22px 20px 16px; border-bottom:1px solid var(--line); }
.cc-header-top{ display:flex; align-items:flex-start; justify-content:space-between; }
.cc-eyebrow{ margin:0; font-size:13px; color:var(--ink-dim); letter-spacing:.02em; }
.cc-titulo{ margin:2px 0 0; font-size:32px; font-weight:600; letter-spacing:-.01em; }
.cc-tema-toggle{
  border:1px solid var(--line); background:var(--paper-alt); color:var(--ink);
  width:38px; height:38px; border-radius:10px; display:flex; align-items:center; justify-content:center;
  cursor:pointer; transition:transform .15s ease;
}
.cc-tema-toggle:active{ transform:scale(0.92); }

.cc-mes-nav{ display:flex; align-items:center; justify-content:center; gap:18px; margin-top:18px; }
.cc-mes-nav button{ background:none; border:none; color:var(--ink-dim); cursor:pointer; padding:4px; }
.cc-mes-label{ font-size:17px; font-weight:600; min-width:150px; text-align:center; }
.cc-ano{ color:var(--ink-dim); font-weight:400; }

.cc-resumo{ display:flex; align-items:center; gap:12px; margin-top:16px; }
.cc-resumo-num{ display:flex; flex-direction:column; min-width:78px; }
.cc-resumo-num.alinhar-direita{ align-items:flex-end; text-align:right; }
.cc-resumo-valor{ font-family:"IBM Plex Mono",ui-monospace,monospace; font-size:15px; font-weight:600; color:var(--danger); }
.cc-resumo-valor.pago{ color:var(--accent); }
.cc-resumo-rotulo{ font-size:11px; color:var(--ink-dim); margin-top:2px; }
.cc-resumo-barra{ flex:1; height:6px; border-radius:99px; background:var(--paper-alt); overflow:hidden; border:1px solid var(--line); }
.cc-resumo-barra-fill{ height:100%; background:var(--accent); transition:width .4s ease; }

.cc-lista{ padding:16px 16px 0; }
.cc-carregando{ display:flex; align-items:center; gap:8px; color:var(--ink-dim); font-size:14px; padding:24px 4px; }
.cc-vazio{ text-align:center; padding:48px 20px; color:var(--ink-dim); }
.cc-vazio p{ margin:4px 0; }
.cc-vazio-sub{ font-size:13px; }

.cc-card{
  background:var(--paper-alt); border:1px solid var(--line); border-radius:14px;
  margin-bottom:10px; overflow:hidden; transition:border-color .2s ease;
}
.cc-card.aberto{ border-color:var(--accent); }
.cc-card-topo{
  width:100%; display:flex; align-items:center; gap:12px; padding:14px;
  background:none; border:none; cursor:pointer; text-align:left; color:var(--ink); position:relative;
}
.cc-icone{
  width:36px; height:36px; border-radius:10px; flex-shrink:0;
  display:flex; align-items:center; justify-content:center;
  background:color-mix(in srgb, var(--cor) 16%, transparent); color:var(--cor);
}
.cc-card-info{ display:flex; flex-direction:column; flex:1; min-width:0; }
.cc-card-nome{ font-weight:600; font-size:15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cc-card-categoria{ font-size:12px; color:var(--ink-dim); }
.cc-card-perfuracao{
  align-self:stretch; width:0; border-left:1.5px dashed var(--line); margin:0 2px;
}
.cc-card-direita{ display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0; }
.cc-card-valor{ font-family:"IBM Plex Mono",ui-monospace,monospace; font-weight:600; font-size:14px; }
.cc-status{ font-size:11px; display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:99px; }
.cc-status-pago{ color:var(--accent); background:color-mix(in srgb, var(--accent) 14%, transparent); }
.cc-status-pendente{ color:var(--warn); background:color-mix(in srgb, var(--warn) 16%, transparent); }
.cc-status-atrasado{ color:var(--danger); background:color-mix(in srgb, var(--danger) 16%, transparent); }

.cc-card-detalhe{ padding:0 14px 14px; border-top:1px dashed var(--line); }
.cc-detalhe-linha{ display:flex; justify-content:space-between; font-size:13px; padding:8px 0; color:var(--ink-dim); }
.cc-detalhe-linha strong{ color:var(--ink); font-family:"IBM Plex Mono",ui-monospace,monospace; font-weight:600; font-size:13px; }
.cc-detalhe-acoes{ display:flex; gap:8px; margin-top:6px; }

.cc-btn{
  border-radius:10px; border:1px solid var(--line); font-family:inherit; font-size:13px;
  padding:9px 12px; display:inline-flex; align-items:center; gap:6px; cursor:pointer;
  background:var(--paper); color:var(--ink); transition:transform .1s ease, opacity .15s ease;
}
.cc-btn:active{ transform:scale(0.97); }
.cc-btn-primario{ background:var(--accent); border-color:var(--accent); color:var(--accent-ink); flex:1; justify-content:center; font-weight:600; }
.cc-btn-primario:disabled{ opacity:.45; cursor:not-allowed; }
.cc-btn-secundario{ flex:1; justify-content:center; }
.cc-btn-icone{ padding:9px; }
.cc-btn-perigo{ color:var(--danger); border-color:var(--danger); }

.cc-fab{
  position:absolute; right:20px; bottom:24px; width:56px; height:56px; border-radius:16px;
  background:var(--accent); color:var(--accent-ink); border:none; box-shadow:var(--shadow);
  display:flex; align-items:center; justify-content:center; cursor:pointer;
  transition:transform .15s ease;
}
.cc-fab:active{ transform:scale(0.92) rotate(8deg); }

.cc-sheet-fundo{ position:fixed; inset:0; background:rgba(10,12,10,0.45); display:flex; align-items:flex-end; z-index:50; }
.cc-sheet{
  background:var(--paper); width:100%; max-width:480px; margin:0 auto; border-radius:20px 20px 0 0;
  padding:10px 20px 24px; max-height:86vh; overflow-y:auto; box-shadow:var(--shadow); color:var(--ink);
  animation: cc-sobe .22s ease;
}
@keyframes cc-sobe{ from{ transform:translateY(24px); opacity:.4;} to{ transform:translateY(0); opacity:1;} }
.cc-sheet-alca{ width:36px; height:4px; background:var(--line); border-radius:99px; margin:6px auto 14px; }
.cc-sheet-titulo{ font-size:19px; font-weight:600; margin:0 0 14px; }

.cc-escolha{ display:flex; flex-direction:column; gap:10px; }
.cc-opcao{
  display:flex; align-items:center; gap:12px; text-align:left; padding:14px; border-radius:14px;
  border:1px solid var(--line); background:var(--paper-alt); color:var(--ink); cursor:pointer;
}
.cc-opcao strong{ display:block; font-size:14px; }
.cc-opcao small{ display:block; font-size:12px; color:var(--ink-dim); margin-top:2px; }
.cc-opcao-icone{ width:38px; height:38px; border-radius:10px; background:var(--paper); display:flex; align-items:center; justify-content:center; flex-shrink:0; }

.cc-form{ display:flex; flex-direction:column; gap:14px; }
.cc-campo{ display:flex; flex-direction:column; gap:6px; flex:1; }
.cc-campo label{ font-size:12px; color:var(--ink-dim); }
.cc-campo input{
  border:1px solid var(--line); border-radius:10px; padding:10px 12px; font-size:15px;
  background:var(--paper-alt); color:var(--ink); font-family:inherit;
}
.cc-campo input:focus{ outline:2px solid var(--accent); outline-offset:1px; }
.cc-campo-linha{ display:flex; gap:12px; }

.cc-categorias{ display:flex; flex-wrap:wrap; gap:8px; }
.cc-categoria-chip{
  display:flex; align-items:center; gap:6px; padding:7px 11px; border-radius:99px;
  border:1px solid var(--line); background:var(--paper-alt); color:var(--ink-dim); font-size:12.5px; cursor:pointer;
}
.cc-categoria-chip.selecionada{ border-color:var(--cor); color:var(--cor); background:color-mix(in srgb, var(--cor) 14%, transparent); }

.cc-sheet-acoes{ display:flex; gap:10px; margin-top:4px; }

.cc-toast{
  position:fixed; left:50%; bottom:100px; transform:translateX(-50%);
  background:var(--ink); color:var(--paper); font-size:13px; padding:9px 16px; border-radius:99px;
  box-shadow:var(--shadow); z-index:60;
}
`;
