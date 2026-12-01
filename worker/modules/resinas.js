import { escaparHtmlAlmox as esc } from "./almoxarifado.js";

const numero = n => Number(n).toLocaleString("pt-BR",{maximumFractionDigits:2});
function quantidade(f,key,min) {
  const raw=f.get(key), valor=Number(raw);
  if (!String(raw??"").trim() || !Number.isFinite(valor) || valor<min) throw Error("Confira a quantidade informada.");
  return valor;
}
export async function gravarResina(db,user,f,admin) {
  const tipo=f.get("tipo"), item=Number(f.get("item"));
  if(tipo==="CONFIG") {
    if(!admin) throw Error("Apenas a gestão configura materiais.");
    const cap=quantidade(f,"capacidade",0.01), reserva=quantidade(f,"reserva",0);
    if(!Number.isSafeInteger(reserva)) throw Error("A reserva deve ser inteira.");
    await db.prepare(`INSERT INTO resina_material(item_id,capacidade,reserva)
      SELECT id,?,? FROM almoxarifado_itens WHERE id=? AND ativo=1 AND tipo_catalogo='RESINA' AND unidade='un'
      ON CONFLICT(item_id) DO UPDATE SET reserva=excluded.reserva`).bind(cap,reserva,item).run();
    return;
  }
  if(!["ABRIR","VAZIO","CONFERIR","PERDA","REIMPRESSAO"].includes(tipo)) throw Error("Operação inválida.");
  const chave=f.get("chave"), motivo=String(f.get("motivo")||"").trim().slice(0,300);
  if(!/^[a-f0-9-]{36}$/i.test(chave)) throw Error("Reabra o formulário.");
  if(["PERDA","REIMPRESSAO"].includes(tipo) && !motivo) throw Error("Informe o motivo.");
  const ml=tipo==="PERDA"?quantidade(f,"ml",0.01):tipo==="CONFERIR"?quantidade(f,"ml",0):0;
  const cubas=tipo==="CONFERIR"?quantidade(f,"cubas",0):0;
  await db.prepare(`INSERT INTO resina_evento(chave,item_id,tipo,usuario_id,lote_id,abertura_id,potes_ml,cubas_ml,motivo)
    SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM resina_evento WHERE chave=?)`)
    .bind(chave,item,tipo,user.id,tipo==="ABRIR"?Number(f.get("lote")):null,tipo==="VAZIO"?Number(f.get("pote")):null,ml,cubas,motivo,chave).run();
}
function campo(name,label,min=0,step="0.01",value="") {
  return `<label>${label}<input required type="number" name="${name}" min="${min}" step="${step}" value="${value}"></label>`;
}
function formulario(rota,item,tipo,campos,botao) {
  return `<form class="form-grid panel" method="post" action="${rota}"><input type="hidden" name="acao" value="resinas"><input type="hidden" name="item" value="${Number(item)}"><input type="hidden" name="tipo" value="${tipo}"><input type="hidden" name="chave" value="${crypto.randomUUID()}">${campos}<div class="acoes"><button>${botao}</button></div></form>`;
}
const periodos=`WITH hoje AS (SELECT date('now','-3 hours') dia),
 periodos AS (SELECT 1 pos,'Hoje' nome,dia inicio FROM hoje UNION ALL SELECT 2,'Mês',date(dia,'start of month') FROM hoje
 UNION ALL SELECT 3,'Trimestre',date(dia,'start of month','-'||((CAST(strftime('%m',dia) AS integer)-1)%3)||' months') FROM hoje
 UNION ALL SELECT 4,'Ano',date(dia,'start of year') FROM hoje)`;
export async function painelResinas(db,itens,lotes,rota,admin) {
  const lista=async(sql,...args)=>(await db.prepare(sql).bind(...args).all()).results;
  const producao=await lista(periodos+` SELECT nome,count(c.id) bases,count(case when arcada='SUPERIOR' then 1 end) superiores,
    count(case when arcada='INFERIOR' then 1 end) inferiores FROM periodos LEFT JOIN componentes_impressao c ON
    c.componente='BASE' AND c.status='CONCLUIDO' AND date(c.concluido_em,'-3 hours') BETWEEN inicio AND (SELECT dia FROM hoje)
    GROUP BY pos ORDER BY pos`);
  let html='<section class="panel"><h2>Bases protéticas impressas</h2><p>Estimativa global de 16 ml por base, incluindo perdas habituais.</p><div class="grid">'+producao.filter(p=>admin||p.nome==="Hoje").map(p=>
    `<div class="card"><small>${p.nome}</small><strong>${p.bases} · ${numero(p.bases*16)} ml</strong>${p.superiores} superiores · ${p.inferiores} inferiores</div>`).join("")+'</div></section>';
  if(admin) html+='<p>Projeção a 300 bases por mês · 4,8 L/mês · 14,4 L/trimestre · 57,6 L/ano.</p>';
  if(rota.startsWith("/almox")) html+='<p><a href="/almoxarifado?view=entrada">Receber pote</a> · <a href="/almoxarifado?view=movimentos">Transferir para Impressão</a></p>';
  const configs=await lista("SELECT * FROM resina_material");
  const materiais=itens.filter(i=>i.tipo_exibicao==="RESINA" && i.unidade==="un");
  if(!materiais.length) return html+'<p>Cadastre a resina em Itens com unidade un (pote).</p>';
  for(const i of materiais) {
    const cfg=configs.find(c=>c.item_id===i.id);
    const form=(tipo,campos,botao)=>formulario(rota,i.id,tipo,campos,botao);
    html+=`<section class="panel"><h2>${esc(i.nome)}</h2><p>${i.saldo_almoxarifado} potes no almoxarifado · ${i.saldo_impressao} fechados na Impressão</p>`;
    if(admin) html+=form("CONFIG",(cfg?`<input type="hidden" name="capacidade" value="${cfg.capacidade}">`:campo("capacidade","Volume por pote (ml)",0.01,"0.01",833))+campo("reserva","Estoque de segurança (potes)",0,1,cfg?.reserva??0),"Salvar parâmetros");
    if(!cfg) {html+='<p>Aguardando configuração pela gestão.</p></section>';continue;}
    const abertos=await lista("SELECT id,lote_id FROM resina_evento a WHERE tipo='ABRIR' AND item_id=? AND NOT EXISTS(SELECT 1 FROM resina_evento v WHERE v.abertura_id=a.id) ORDER BY id",i.id);
    const medicoes=await lista("SELECT *,strftime('%Y-%m',instante,'-3 hours')=strftime('%Y-%m','now','-3 hours') atual FROM resina_apuracao WHERE item_id=? ORDER BY id DESC LIMIT 12",i.id);
    html+=`<p>${abertos.length} potes em uso · ${numero(cfg.capacidade)} ml por pote · ${medicoes[0]?.atual?"Conferência do mês registrada":"Conferência de sobras pendente"}</p>`;
    if(i.saldo_almoxarifado_disponivel<=cfg.reserva) html+='<p>Reposição indicada pelo estoque de segurança.</p>';
    const disponiveis=lotes.filter(l=>l.item_id===i.id && l.estoque==="IMPRESSAO" && l.status_exibicao==="DISPONIVEL" && l.saldo>=1);
    if(disponiveis.length) html+=form("ABRIR",'<label>Lote<select name="lote">'+disponiveis.map(l=>`<option value="${l.lote_id}">${esc(l.codigo_lote_exibicao||l.lote_id)}</option>`).join("")+'</select></label>',"Abrir pote");
    if(abertos.length) html+=form("VAZIO",'<label>Pote aberto<select name="pote">'+abertos.map(a=>`<option value="${a.id}">Pote ${a.id} · lote ${a.lote_id}</option>`).join("")+'</select></label>',"Marcar pote vazio");
    html+=form("CONFERIR",campo("ml","Total nos potes abertos (ml)")+campo("cubas","Total nas cubas (ml)"),"Conferir sobras");
    const motivo='<label>Motivo<input name="motivo" required maxlength="300"></label>';
    html+=form("PERDA",campo("ml","Perda medida (ml)",0.01)+motivo,"Registrar perda");
    html+=form("REIMPRESSAO",motivo,"Registrar falha com reimpressão");
    html+=medicoes.map(m=>`<p>${esc(m.instante)} UTC · sobra ${numero(m.potes_ml+m.cubas_ml)} ml · ${m.consumo_ml==null?"medição inicial":m.consumo_ml<0?"revisar saldo e aberturas":"consumo desde a anterior "+numero(m.consumo_ml)+" ml"}</p>`).join("");
    if(admin) {
      const totais=await lista(periodos+` SELECT nome,sum(consumo_ml) total FROM periodos LEFT JOIN resina_apuracao a ON a.item_id=? AND a.consumo_ml>=0
        AND date(a.instante,'-3 hours') BETWEEN inicio AND (SELECT dia FROM hoje) WHERE pos>1 GROUP BY pos ORDER BY pos`,i.id);
      html+='<h3>Consumo real por encerramento da conferência</h3>'+totais.map(t=>`<p>${t.nome} · ${t.total==null?"sem apuração":numero(t.total)+" ml"}</p>`).join("");
    }
    const eventos=await lista("SELECT * FROM resina_evento WHERE item_id=? AND tipo IN ('PERDA','REIMPRESSAO') ORDER BY id DESC LIMIT 10",i.id);
    html+=eventos.map(e=>`<p>${esc(e.instante)} UTC · ${e.tipo==="PERDA"?"Perda de "+numero(e.potes_ml)+" ml":"Reimpressão"} · ${esc(e.motivo)}</p>`).join("")+'</section>';
  }
  return html;
}
