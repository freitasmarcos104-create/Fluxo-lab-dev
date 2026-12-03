import { resumoProgressoRemessaV362DomainV45 as progressoRemessa } from "./remittance-progress.js";
export const ROTA = "/cronograma-municipios";
const tipos = {ESCANEAMENTO:"Escaneamento",ENTREGA:"Entrega",RETORNO:"Retorno"};
const unidades = {NAO_DEFINIDA:"Não definida",PACIENTES:"Pacientes",PROTESES:"Próteses"};
const h = v => String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rows = async (db,sql,...args) => (await db.prepare(sql).bind(...args).all()).results || [];
const one = (db,sql,...args) => db.prepare(sql).bind(...args).first();
const resposta = (msg,status=400) => new Response(msg,{status,headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}});
const hoje = () => new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
export function dataValida(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;}
export function somarDia(s,n){const d=new Date(s+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function permissoesCronograma(u){
 const perfil=u?.perfil, areas=String(u?.areas_v31||"").split("|");
 const digital=areas.includes("DIGITAL")||(!u?.areas_v31&&["DIGITAL","AMBOS"].includes(String(u?.area_producao|| (perfil==="FUNCIONARIO"?"DIGITAL":"")).toUpperCase()));
 const gestao=["ADMINISTRADOR","COORDENADOR"].includes(perfil)||(perfil==="GERENCIA"&&digital);
 return {ler:gestao||perfil==="FUNCIONARIO"||perfil==="CADASTRO",editar:gestao,producao:gestao};
}
export function periodo(data,modo){
 const inicioMes=data.slice(0,7)+"-01",d=new Date(inicioMes+"T00:00:00Z");d.setUTCMonth(d.getUTCMonth()+1);
 const fimMes=somarDia(d.toISOString().slice(0,10),-1);
 if(modo==="semanal"){const dia=new Date(data+"T00:00:00Z").getUTCDay();const inicio=somarDia(data,-((dia+6)%7));return {inicio,fim:somarDia(inicio,6),anterior:somarDia(data,-7),proximo:somarDia(data,7)};}
 return {inicio:inicioMes,fim:fimMes,anterior:somarDia(inicioMes,-1).slice(0,7)+"-01",proximo:somarDia(fimMes,1)};
}
export function situacao(e,atual=hoje()){
 if(!e.remessa_id)return e.tipo==="ENTREGA"&&e.data<atual?"Atrasado":e.reagendado?"Reagendado":"Programado";
 if(e.data_entrega_real||e.data_finalizacao||(Number(e.total)>0&&Number(e.prontos)===Number(e.total)))return "Concluído";
 if((e.data_prevista_entrega&&e.data_prevista_entrega.slice(0,10)<atual)||(e.tipo==="ENTREGA"&&e.data<atual))return "Atrasado";
 return Number(e.total)>0?"Em produção":"Recebido";
}
export function quantidadeValida(v){return v===""?null:/^\d+$/.test(v)&&Number.isSafeInteger(Number(v))&&Number(v)<=100000?Number(v):undefined;}
const link=(data,modo,municipio="",dentista="")=>ROTA+"?"+new URLSearchParams({data,modo,municipio,dentista});
const redirect=(data,modo="mensal")=>new Response(null,{status:303,headers:{Location:link(data,modo),"cache-control":"no-store"}});
const municipiosSql="SELECT MIN(municipio) AS municipio FROM (SELECT trim(municipio) AS municipio FROM remessas UNION ALL SELECT trim(municipio) FROM trabalhos WHERE excluido=0) WHERE municipio<>'' GROUP BY lower(trim(municipio)) ORDER BY municipio COLLATE NOCASE";
const select=(nome,opcoes,atual="",vazio="Selecione",extra="")=>'<select name="'+nome+'" '+extra+'>'+ (vazio===null?"":'<option value="">'+h(vazio)+'</option>')+opcoes.map(([v,l])=>'<option value="'+h(v)+'" '+(String(v)===String(atual)?"selected":"")+'>'+h(l)+'</option>').join("")+'</select>';
const rotuloData=d=>d.slice(8,10)+"/"+d.slice(5,7);
const cor=c=>/^#[0-9a-f]{6}$/i.test(c)?c:"#808080";
const hidden=(n,v)=>'<input type="hidden" name="'+n+'" value="'+h(v)+'">';
const label=(l,x)=>'<label>'+l+x+'</label>';
const campo=(n,v,t="text",extra="")=>'<input name="'+n+'" type="'+t+'" value="'+h(v)+'" '+extra+'>';
const btn=(t)=>'<button class="botao" type="submit">'+t+'</button>';
const est= `<style>
.cronograma .cr-grid{display:grid;grid-template-columns:repeat(7,minmax(120px,1fr));gap:6px;min-width:860px}
.cronograma .cr-scroll{overflow-x:auto}.cronograma .cr-dia{min-height:100px;padding:8px;border:1px solid var(--borda,#aaa);border-radius:8px}
.cronograma .cr-evento{display:block;border-left:5px solid;padding:6px;margin:5px 0;background:var(--superficie-suave,#e9eeee);border-radius:5px;overflow-wrap:anywhere;color:var(--texto,#233)}
.cronograma .cr-toolbar,.cronograma .cr-stats,.cronograma .cr-legenda{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:10px 0}
.cronograma .cr-stats>div{min-width:130px;flex:1;padding:12px;border:1px solid var(--borda,#aaa);border-radius:9px}
.cronograma .cr-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}
.cronograma .cr-semana{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}
.cronograma .cr-evento small{display:block}.cronograma .cr-status{font-weight:bold}.cronograma details{margin:8px 0}
@media print{@page{size:A4 landscape;margin:8mm} .sidebar,.topbar,.overlay-mobile,.cronograma .cr-no-print,header,nav,button{display:none!important} main.container{margin:0!important;padding:0!important;width:100%!important;max-width:none!important}.cronograma .cr-grid{min-width:0;grid-template-columns:repeat(7,minmax(0,1fr))}.cronograma .cr-scroll{overflow:visible}.cronograma .cr-dia{break-inside:avoid;min-height:50px;padding:4px}.cronograma .cr-evento{font-size:10px;print-color-adjust:exact}.cronograma .card{box-shadow:none}}
</style>`;
function formEvento(municipios,dentistas,remessas,data,modo,e=null,copia=false){
 const valor=e||{}, editar=e&&!copia, dia=valor.data||data;
 const municipiosOptions=municipios.map(x=>[x.municipio,x.municipio]);
 if(editar&&!municipiosOptions.some(x=>x[0]===e.municipio))municipiosOptions.push([e.municipio,e.municipio]);
 const municipioSelect=select("municipio",municipiosOptions,valor.municipio,editar?"Selecione":null,editar||copia?"required":"multiple required size=6");
 const remessaOptions=remessas.map(r=>[r.id,r.municipio+" · Remessa "+r.numero+" · "+(r.data_recebimento||"")]);
 return '<form class="cr-no-print" method="post" action="'+ROTA+'">'+hidden("acao",editar?"editar":"criar")+hidden("modo",modo)+hidden("voltar",data)+(editar?hidden("id",e.id)+hidden("versao",e.versao):"")+
 '<div class="cr-form">'+label(editar||copia?"Município":"Municípios (selecione um ou vários)",municipioSelect)+
 label("Dentista",select("dentista_id",dentistas.filter(d=>d.ativo||Number(d.id)===Number(valor.dentista_id)).map(d=>[d.id,d.nome]),valor.dentista_id,"Selecione","required"))+
 label("Data",campo("data",dia,"date","required"))+label("Tipo",select("tipo",Object.entries(tipos),valor.tipo,"Selecione","required"))+
 label("Quantidade prevista",campo("quantidade",valor.quantidade,"number",'min="0" max="100000"'))+
 label("Unidade",select("unidade",Object.entries(unidades),valor.unidade||"NAO_DEFINIDA",null))+
 label("Remessa (opcional, somente um município)",select("remessa_id",remessaOptions,copia?"":valor.remessa_id,"Sem vínculo"))+
 label("Observações",'<textarea name="observacao" maxlength="1000">'+h(valor.observacao)+'</textarea>')+'</div>'+btn(editar?"Salvar alterações":copia?"Salvar cópia":"Adicionar programação")+'</form>';
}
export async function handleCronograma(request,env,url,usuario){
 const p=permissoesCronograma(usuario);
 if(!usuario)return new Response(null,{status:302,headers:{Location:"/"}});
 if(!p.ler)return resposta("Acesso negado.",403);
 const db=env.db;
 if(request.method==="POST"){
  if(!p.editar)return resposta("Acesso negado.",403);
  const origin=request.headers.get("origin");
  if(origin!==url.origin)return resposta("Origem inválida.",403);
  const f=await request.formData(), acao=String(f.get("acao")||""), modo=["mensal","semanal","lista"].includes(f.get("modo"))?f.get("modo"):"mensal";
  const voltar=dataValida(String(f.get("voltar")))?String(f.get("voltar")):hoje(), agora=new Date().toISOString();
  try{
   if(acao==="dentista"){
    const id=Number(f.get("id")),nome=String(f.get("nome")||"").trim(),c=String(f.get("cor")||"");
    if(!nome||nome.length>100||!/^#[0-9a-f]{6}$/i.test(c))return resposta("Dentista inválido.");
    if(id>0)await db.prepare("UPDATE cronograma_dentistas SET nome=?,cor=?,ativo=? WHERE id=?").bind(nome,c,f.get("ativo")==="1"?1:0,id).run();
    else await db.prepare("INSERT INTO cronograma_dentistas(nome,cor) VALUES(?,?)").bind(nome,c).run();
    return redirect(voltar,modo);
   }
   if(acao==="excluir"){
    const r=await db.prepare("UPDATE cronograma_municipios SET excluido=1,versao=versao+1,alterado_por=?,alterado_em=? WHERE id=? AND versao=? AND excluido=0").bind(usuario.id,agora,Number(f.get("id")),Number(f.get("versao"))).run();
    return r.meta?.changes===1?redirect(voltar,modo):resposta("Registro alterado. Atualize a página.",409);
   }
   if(!["criar","editar"].includes(acao))return resposta("Ação inválida.");
   const data=String(f.get("data")||""),tipo=String(f.get("tipo")||""),unidade=String(f.get("unidade")||""),dentista=Number(f.get("dentista_id")),q=quantidadeValida(String(f.get("quantidade")||"")),obs=String(f.get("observacao")||"").trim(),remessa=Number(f.get("remessa_id")||0)||null;
   const nomes=[...new Set(f.getAll("municipio").map(x=>String(x).trim()))];
   if(!dataValida(data)||!Object.hasOwn(tipos,tipo)||!Object.hasOwn(unidades,unidade)||q===undefined||obs.length>1000||!nomes.length||nomes.length>50||(acao==="editar"&&nomes.length!==1)||(remessa&&nomes.length!==1))return resposta("Preencha os campos corretamente.");
   const d=await one(db,"SELECT id FROM cronograma_dentistas WHERE id=? AND ativo=1",dentista);if(!d)return resposta("Dentista inativo ou inválido.");
   const municipios=await rows(db,municipiosSql), validos=new Set(municipios.map(m=>m.municipio));
   if(nomes.some(n=>!validos.has(n)))return resposta("Selecione municípios cadastrados.");
   if(remessa&&!await one(db,"SELECT id FROM remessas WHERE id=? AND lower(trim(municipio))=lower(trim(?))",remessa,nomes[0]))return resposta("A remessa precisa pertencer ao município.");
   if(acao==="editar"){
    const r=await db.prepare("UPDATE cronograma_municipios SET municipio=?,dentista_id=?,data=?,tipo=?,quantidade=?,unidade=?,remessa_id=?,observacao=?,versao=versao+1,alterado_por=?,alterado_em=? WHERE id=? AND versao=? AND excluido=0").bind(nomes[0],dentista,data,tipo,q,unidade,remessa,obs,usuario.id,agora,Number(f.get("id")),Number(f.get("versao"))).run();
    if(r.meta?.changes!==1)return resposta("Registro alterado. Atualize a página.",409);
   }else await db.batch(nomes.map(n=>db.prepare("INSERT INTO cronograma_municipios(municipio,dentista_id,data,tipo,quantidade,unidade,remessa_id,observacao,criado_por,alterado_por,alterado_em) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(n,dentista,data,tipo,q,unidade,remessa,obs,usuario.id,usuario.id,agora)));
   return redirect(data,modo);
  }catch(e){if(/unique constraint/i.test(String(e)))return resposta("Já existe uma programação equivalente. Nenhum registro duplicado foi criado.",409);throw e;}
 }
 if(request.method!=="GET")return resposta("Método não permitido.",405);
 const data=dataValida(url.searchParams.get("data")||"")?url.searchParams.get("data"):hoje();
 const modo=["mensal","semanal","lista"].includes(url.searchParams.get("modo"))?url.searchParams.get("modo"):"mensal";
 const municipio=url.searchParams.get("municipio")||"",dentista=url.searchParams.get("dentista")||"",periodoAtual=periodo(data,modo);
 const municipios=await rows(db,municipiosSql),dentistas=await rows(db,"SELECT * FROM cronograma_dentistas ORDER BY nome");
 const remessas=p.editar?await rows(db,"SELECT id,municipio,numero,data_recebimento FROM remessas ORDER BY data_recebimento DESC,id DESC"):[];
 const eventos=await rows(db,`SELECT c.*,d.nome AS dentista,d.cor,r.data_finalizacao,r.data_entrega_real,r.data_prevista_entrega,
 EXISTS(SELECT 1 FROM cronograma_historico ch WHERE ch.evento_id=c.id AND ch.acao='REAGENDADO') AS reagendado,
 (SELECT COUNT(*) FROM trabalhos t WHERE t.remessa_id=r.id AND t.excluido=0) AS total,
 (SELECT COUNT(*) FROM trabalhos t WHERE t.remessa_id=r.id AND t.excluido=0 AND (t.entregue=1 OR (NOT EXISTS(SELECT 1 FROM etapas e WHERE e.trabalho_id=t.id AND e.status!='CONCLUIDO') AND NOT EXISTS(SELECT 1 FROM trabalhos_municipais tm WHERE tm.trabalho_id=t.id AND tm.concluido_em IS NULL)))) AS prontos
 FROM cronograma_municipios c JOIN cronograma_dentistas d ON d.id=c.dentista_id LEFT JOIN remessas r ON r.id=c.remessa_id
 WHERE c.excluido=0 AND c.data BETWEEN ? AND ? AND (?='' OR c.municipio=?) AND (?='' OR c.dentista_id=?) ORDER BY c.data,c.municipio COLLATE NOCASE,c.id`,periodoAtual.inicio,periodoAtual.fim,municipio,municipio,dentista,dentista);
 const totais={PACIENTES:0,PROTESES:0,NAO_DEFINIDA:0};for(const e of eventos)if(e.quantidade!==null)totais[e.unidade]+=Number(e.quantidade);
 const detalheId=Number(url.searchParams.get("evento")||0);
 const detalhe=eventos.find(e=>e.id===detalheId);
 const base=link(data,modo,municipio,dentista);
 const renderEvento=e=>'<a class="cr-evento" style="border-left-color:'+cor(e.cor)+'" href="'+h(base+"&evento="+e.id)+'"><strong>'+h(e.municipio)+'</strong><small>'+h(e.dentista)+' · '+h(tipos[e.tipo])+'</small><small>'+ (e.quantidade===null?"Quantidade não informada":h(e.quantidade)+" "+h(e.unidade==="NAO_DEFINIDA"?"(unidade não definida)":unidades[e.unidade]))+'</small><small class="cr-status">'+h(p.producao?situacao(e):e.reagendado?"Reagendado":"Programado")+'</small></a>';
 const dias=[];let ini=periodoAtual.inicio,fim=periodoAtual.fim;
 if(modo==="mensal"){ini=somarDia(ini,-((new Date(ini+"T00:00:00Z").getUTCDay()+6)%7));fim=somarDia(fim,(7-new Date(fim+"T00:00:00Z").getUTCDay())%7);}
 for(let d=ini;d<=fim;d=somarDia(d,1)){const es=eventos.filter(e=>e.data===d);const soma=Object.entries(unidades).map(([u,l])=>{const a=es.filter(e=>e.unidade===u&&e.quantidade!==null);return a.length?a.reduce((n,e)=>n+Number(e.quantidade),0)+" "+l.toLowerCase():"";}).filter(Boolean).join(" · ");const dia=new Date(d+"T00:00:00Z").getUTCDay();dias.push('<div class="cr-dia" style="'+(d===hoje()?"outline:2px solid #0d9488":"")+'"><strong>'+rotuloData(d)+(modo==="semanal"?" · "+["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"][dia]:"")+'</strong>'+(soma?'<small style="display:block">'+h(soma)+'</small>':"")+es.map(renderEvento).join("")+(p.editar?'<div class="cr-no-print"><a href="'+h(link(d,modo))+'#cr-adicionar">+ Adicionar</a></div>':"")+'</div>');}
 let painel=modo==="lista"?'<div class="tabela-wrap"><table><thead><tr><th>Data</th><th>Programação</th></tr></thead><tbody>'+eventos.map(e=>'<tr><td>'+rotuloData(e.data)+'</td><td>'+renderEvento(e)+'</td></tr>').join("")+'</tbody></table></div>':modo==="semanal"?'<div class="cr-semana">'+dias.join("")+'</div>':'<div class="cr-scroll"><div class="cr-grid">'+["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"].map(d=>'<strong>'+d+'</strong>').join("")+dias.join("")+'</div></div>';
 let ficha="";
 if(detalhe){
  const e=detalhe;let producao="";
  if(p.producao&&e.remessa_id){
   const pecas=await one(db,`WITH itens AS (
    SELECT tm.id AS id,CASE WHEN t.entregue=1 OR tm.concluido_em IS NOT NULL THEN 1 ELSE 0 END AS pronto FROM trabalhos_municipais tm JOIN trabalhos t ON t.id=tm.trabalho_id WHERE t.remessa_id=? AND t.excluido=0
    UNION ALL SELECT t.id,CASE WHEN t.entregue=1 OR NOT EXISTS(SELECT 1 FROM etapas ep WHERE ep.trabalho_id=t.id AND ep.status!='CONCLUIDO') THEN 1 ELSE 0 END FROM trabalhos t WHERE t.remessa_id=? AND t.excluido=0 AND upper(COALESCE(t.superior_tipo,'')) IN('PT','PPR','TOTAL') AND NOT EXISTS(SELECT 1 FROM trabalhos_municipais tm WHERE tm.trabalho_id=t.id)
    UNION ALL SELECT t.id,CASE WHEN t.entregue=1 OR NOT EXISTS(SELECT 1 FROM etapas ep WHERE ep.trabalho_id=t.id AND ep.status!='CONCLUIDO') THEN 1 ELSE 0 END FROM trabalhos t WHERE t.remessa_id=? AND t.excluido=0 AND upper(COALESCE(t.inferior_tipo,'')) IN('PT','PPR','TOTAL') AND NOT EXISTS(SELECT 1 FROM trabalhos_municipais tm WHERE tm.trabalho_id=t.id)
   ) SELECT COUNT(*) AS total,COALESCE(SUM(pronto),0) AS prontos FROM itens`,e.remessa_id,e.remessa_id,e.remessa_id);
   const pr=await progressoRemessa(env,e.remessa_id);const pct=pecas.total?Math.round(100*pecas.prontos/pecas.total):0;
   producao='<p>Pacientes cadastrados: <b>'+Number(e.total)+'</b> · Pacientes com trabalhos prontos: <b>'+Number(e.prontos)+'</b></p><p>Peças registradas: <b>'+Number(pecas.total)+'</b> · Peças prontas: <b>'+Number(pecas.prontos)+'</b> · '+pct+'%</p><progress max="100" value="'+pct+'"></progress><p class="mini">Nos registros legados, a conclusão das arcadas segue o estado do trabalho do paciente.</p><h4>Etapas (pacientes com etapa concluída)</h4>'+Object.entries(pr?.setores||{}).map(([s,v])=>'<p>'+h(s)+': '+Number(v.concluidos)+'</p>').join("")+'<a href="/municipios/detalhe?nome='+encodeURIComponent(e.municipio)+'">Abrir município</a>';
  }else if(p.producao)producao='<p>Vincule a remessa para consultar a produção real.</p>';
  const hist=p.editar?await rows(db,"SELECT ch.*,u.nome FROM cronograma_historico ch LEFT JOIN usuarios u ON u.id=ch.usuario_id WHERE ch.evento_id=? ORDER BY ch.id DESC",e.id):[];
  ficha='<section class="card"><h3>'+h(e.municipio)+' · '+rotuloData(e.data)+'</h3><p>'+h(e.dentista)+' · '+h(tipos[e.tipo])+' · '+h(e.observacao)+'</p>'+producao+(p.editar?'<details class="cr-no-print"><summary>Editar / reagendar / vincular remessa</summary>'+formEvento(municipios,dentistas,remessas,data,modo,e)+'</details><details class="cr-no-print"><summary>Copiar programação</summary>'+formEvento(municipios,dentistas,remessas,data,modo,e,true)+'</details><form class="cr-no-print" method="post" action="'+ROTA+'" onsubmit="return confirm(\'Excluir esta programação? A remessa será preservada.\')">'+hidden("acao","excluir")+hidden("id",e.id)+hidden("versao",e.versao)+hidden("voltar",data)+hidden("modo",modo)+btn("Excluir programação")+'</form><details><summary>Histórico</summary>'+hist.map(x=>'<p>'+h(x.acao)+' · '+h(x.nome||x.usuario_id)+' · '+h(x.criado_em)+'<br><small>'+h(x.antes||"")+' → '+h(x.depois||"")+'</small></p>').join("")+'</details>':"")+'</section>';
 }
 const legenda=dentistas.filter(d=>d.ativo).map(d=>'<span style="border-left:5px solid '+cor(d.cor)+';padding-left:6px">'+h(d.nome)+'</span>').join("");
 const config=p.editar?'<details class="card cr-no-print"><summary>Configurar dentistas e cores</summary>'+[...dentistas,{id:0,nome:"",cor:"#548557",ativo:1}].map(d=>'<form method="post" action="'+ROTA+'" class="cr-form">'+hidden("acao","dentista")+hidden("id",d.id)+hidden("voltar",data)+hidden("modo",modo)+label("Nome",campo("nome",d.nome,"text","required maxlength=100"))+label("Cor",campo("cor",cor(d.cor),"color"))+label("Ativo",select("ativo",[[1,"Sim"],[0,"Não"]],d.ativo,null))+btn(d.id?"Salvar":"Adicionar dentista")+'</form>').join("")+'</details>':"";
 const html='<section class="cronograma">'+est+'<div class="cabecalho-pagina"><div><h2>Cronograma de Municípios</h2><p class="nota">Planejamento de atendimentos e acompanhamento das remessas digitais.</p></div></div><div class="cr-toolbar cr-no-print">'+["mensal","semanal","lista"].map(m=>'<a class="botao '+(m===modo?"":"botao-sec")+'" href="'+h(link(data,m,municipio,dentista))+'">'+h(m[0].toUpperCase()+m.slice(1))+'</a>').join("")+'<button class="botao botao-sec" onclick="window.print()">Imprimir / PDF</button></div><form class="cr-toolbar cr-no-print" method="get" action="'+ROTA+'">'+hidden("modo",modo)+label("Data",campo("data",data,"date"))+label("Município",select("municipio",municipios.map(x=>[x.municipio,x.municipio]),municipio,"Todos"))+label("Dentista",select("dentista",dentistas.map(d=>[d.id,d.nome]),dentista,"Todos"))+btn("Filtrar")+'</form><div class="cr-toolbar"><a class="botao botao-sec cr-no-print" href="'+h(link(periodoAtual.anterior,modo,municipio,dentista))+'">←</a><strong>'+h(periodoAtual.inicio)+' a '+h(periodoAtual.fim)+'</strong><a class="botao botao-sec cr-no-print" href="'+h(link(periodoAtual.proximo,modo,municipio,dentista))+'">→</a></div><div class="cr-stats"><div>Municípios<br><b>'+new Set(eventos.map(e=>e.municipio)).size+'</b></div><div>Programações<br><b>'+eventos.length+'</b></div>'+Object.entries(totais).map(([u,n])=>'<div>'+h(unidades[u])+' previstos<br><b>'+n+'</b></div>').join("")+'</div><div class="cr-legenda">'+legenda+'</div>'+painel+ficha+(p.editar?'<section id="cr-adicionar" class="card cr-no-print"><h3>Adicionar programação</h3>'+formEvento(municipios,dentistas,remessas,data,modo)+'</section>':"")+config+'</section>';
 return new Response(html,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"private, no-store"}});
}
export async function integrarCronograma(response,usuario,{conteudo=null,ativo=false}={}){
 if(!response||response.status!==200||!response.headers.get("content-type")?.includes("text/html")||!permissoesCronograma(usuario).ler)return response;
 let body=await response.text();
 if(conteudo!==null){const tag='<main class="container">',start=body.indexOf(tag),end=body.indexOf("</main>",start);if(start<0||end<0)return resposta("Layout indisponível.",500);body=body.slice(0,start+tag.length)+conteudo+body.slice(end);}
 if(body.includes('class="sidebar-nav"')&&!body.includes('href="'+ROTA+'"')){
  const nav='<a href="'+ROTA+'"'+(ativo?' class="active" aria-current="page"':'')+'><span class="nav-icone">▦</span><span>Cronograma de Municípios</span></a>';
  const re=/<a\b[^>]*href="\/municipios"[^>]*>[\s\S]*?<\/a>/;
  body=re.test(body)?body.replace(re,m=>m+nav):body.replace('<div class="nav-bloco-itens-v325">','<div class="nav-bloco-itens-v325">'+nav);
 }
 const headers=new Headers(response.headers);for(const n of ["content-length","content-encoding","etag"])headers.delete(n);headers.set("cache-control","private, no-store");
 return new Response(body,{status:response.status,headers});
}
