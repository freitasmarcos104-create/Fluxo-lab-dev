export async function adicionarControlesTabelas(response) {
  const contentType=response?.headers?.get("content-type")||"";
  if (!response || !contentType.includes("text/html") || response.status<200 || response.status>=300) return response;
  let html=await response.text();
  html=html.replace(/V5\.\d+\.\d+/g,"V5.15.2");
  if (!html.includes("</body>") || html.includes("data-fluxo-table-collapse")) return new Response(html,{status:response.status,statusText:response.statusText,headers:limparCabecalhos(response.headers)});
  const enhancement=`<style data-fluxo-table-collapse>
    .fluxo-tabela-seta{display:flex;justify-content:flex-end;margin:0 0 6px}
    .fluxo-tabela-seta button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:38px;min-height:34px;padding:5px 10px;border:1px solid var(--borda,#536978);border-radius:8px;background:var(--superficie,#1b3039);color:var(--texto,#e8f0f3);font:inherit;font-size:12px;font-weight:700;cursor:pointer}
    .fluxo-tabela-seta button:hover{filter:brightness(1.16)}
    .fluxo-tabela-seta button:focus-visible{outline:3px solid #21c3bd;outline-offset:2px}
    .fluxo-tabela-seta .seta{font-size:18px;line-height:1}
    .fluxo-apagar-lote{display:flex;align-items:end;gap:10px;flex-wrap:wrap;margin:12px 0;padding:12px;border:1px solid var(--borda,#536978);border-radius:10px;background:var(--superficie,#1b3039);color:var(--texto,#e8f0f3)}
    .fluxo-apagar-lote label{display:flex;align-items:center;gap:7px}
    .fluxo-selecao-pacote{width:18px;height:18px;accent-color:#0e898b;cursor:pointer}.fluxo-selecao-pacote:disabled{opacity:.4;cursor:not-allowed}
  </style><script data-fluxo-table-collapse>
  (()=>{const setup=()=>{document.querySelectorAll("table:not([data-fluxo-collapse-ready])").forEach(table=>{
    table.dataset.fluxoCollapseReady="1";
    const target=table.closest(".tabela-wrap")||table;
    const control=document.createElement("div");control.className="fluxo-tabela-seta";
    const button=document.createElement("button");button.type="button";button.setAttribute("aria-expanded","true");
    button.setAttribute("aria-label","Recolher tabela");
    button.innerHTML='<span class="seta" aria-hidden="true">▾</span><span>Recolher tabela</span>';
    button.addEventListener("click",()=>{const expandido=button.getAttribute("aria-expanded")!=="true";
      button.setAttribute("aria-expanded",String(expandido));
      button.setAttribute("aria-label",expandido?"Expandir tabela":"Recolher tabela");
      button.innerHTML='<span class="seta" aria-hidden="true">'+(expandido?"▾":"▸")+'</span><span>'+(expandido?"Recolher tabela":"Expandir tabela")+'</span>';
      target.hidden=!expandido;
    });
    control.append(button);target.parentNode.insertBefore(control,target);
  });
  if(location.pathname==="/arquivos-digitais") document.querySelectorAll("table:not([data-fluxo-bulk-ready])").forEach(table=>{
    const cabecalhos=[...table.querySelectorAll("thead th")].map(th=>th.textContent.trim().toLowerCase());
    if(!cabecalhos.some(t=>t.includes("pacote / fluxo"))) return;
    table.dataset.fluxoBulkReady="1";
    const formId="fluxo-apagar-pacotes";
    const form=document.createElement("form");form.id=formId;form.method="post";form.action="/arquivos-digitais/apagar-selecionados";
    form.className="fluxo-apagar-lote";
    form.innerHTML='<label><input type="checkbox" data-fluxo-selecionar-todos> Selecionar todos</label><span data-fluxo-contagem>0 pastas selecionadas</span><button type="submit">Apagar selecionadas e histórico</button>';
    form.addEventListener("submit",event=>{const n=document.querySelectorAll('input[name="pacote_id"]:checked').length;if(!n){event.preventDefault();return}if(!confirm('Apagar '+n+' pasta(s), os arquivos físicos e todo o histórico selecionado?'))event.preventDefault()});
    const alvo=table.closest(".tabela-wrap")||table;
    alvo.parentNode.insertBefore(form,alvo);
    const caixas=[];
    table.querySelectorAll("tbody tr").forEach(row=>{
      const acao=row.querySelector('form[action^="/pacotes/"][action$="/excluir"]');
      if(!acao)return;
      const partes=String(acao.getAttribute("action")||"").split("/");
      const indice=partes.indexOf("pacotes");
      const id=indice>=0?partes[indice+1]:"";
      if(!/^[0-9]+$/.test(id))return;
      const th=table.querySelector("thead tr");if(th&&!th.querySelector("[data-fluxo-selecionar-todos-head]")){
        const celula=document.createElement("th");celula.setAttribute("data-fluxo-selecionar-todos-head","1");celula.textContent="Selecionar";th.insertBefore(celula,th.firstElementChild)
      }
      const input=document.createElement("input");input.type="checkbox";input.className="fluxo-selecao-pacote";input.name="pacote_id";input.value=id;input.setAttribute("form",formId);input.setAttribute("aria-label","Selecionar pasta "+id);input.disabled=row.dataset.fluxoBaixado!=="1";
      input.addEventListener("change",atualizarContagem);caixas.push(input);
      const td=document.createElement("td");td.append(input);row.insertBefore(td,row.firstElementChild)
    });
    function atualizarContagem(){form.querySelector("[data-fluxo-contagem]").textContent=caixas.filter(c=>c.checked).length+" pastas selecionadas"}
    form.querySelector("[data-fluxo-selecionar-todos]").addEventListener("change",event=>{caixas.forEach(c=>{if(!c.disabled)c.checked=event.target.checked});atualizarContagem()});
  });};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
  new MutationObserver(setup).observe(document.documentElement,{childList:true,subtree:true});
  function marcarLinhaArquivo(row){
    if(!row)return;
    const form=row.querySelector("form[data-fluxo-marcar-baixado]");
    if(form){
      const id=form.querySelector('[name="arquivo_id"]')?.value||"";
      const voltar=form.querySelector('[name="voltar"]')?.value||row.dataset.fluxoVoltar||"/arquivos-digitais";
      form.remove();
      const chip=document.createElement("span");chip.className="badge ok";chip.dataset.fluxoBaixadoChip="1";chip.style.marginLeft="6px";chip.textContent="Baixado";
      row.querySelector("[data-fluxo-col-acoes]")?.append(chip);
      const apagar=document.createElement("form");apagar.method="POST";apagar.action="/arquivos-digitais/apagar";apagar.style.display="inline";apagar.style.marginLeft="6px";
      apagar.addEventListener("submit",event=>{if(!confirm("Apagar este arquivo e liberar o espaço?"))event.preventDefault()});
      const campo=document.createElement("input");campo.type="hidden";campo.name="arquivo_id";campo.value=id;
      const retorno=document.createElement("input");retorno.type="hidden";retorno.name="voltar";retorno.value=voltar;
      const botao=document.createElement("button");botao.type="submit";botao.className="botao-sec";botao.textContent="Apagar";botao.style.cssText="background:#7a2f2f;border-color:#a34646;color:#fff";
      apagar.append(campo,retorno,botao);row.querySelector("[data-fluxo-col-acoes]")?.append(apagar);
    }
    const status=row.querySelector("[data-fluxo-status-arquivo]");
    if(status){status.textContent="Baixado";status.className="mini"}
  }
  function marcarPacote(id){
    document.querySelectorAll("tr[data-fluxo-pacote-id]").forEach(row=>{
      if(row.dataset.fluxoPacoteId!==String(id))return;
      row.dataset.fluxoBaixado="1";
      const caixa=row.querySelector(".fluxo-selecao-pacote");if(caixa)caixa.disabled=false;
      const botao=row.querySelector("[data-fluxo-botao-apagar]");if(botao)botao.disabled=false;
      const estado=row.querySelector("[data-fluxo-download-status]");if(estado)estado.textContent="Você já baixou";
    });
    document.querySelectorAll("tr[data-fluxo-arquivo-pacote]").forEach(row=>{
      if(row.dataset.fluxoArquivoPacote===String(id))marcarLinhaArquivo(row);
    });
  }
  async function aguardarRegistroDownload(tipo,id,link){
    if(link.dataset.fluxoMonitorando==="1")return;
    link.dataset.fluxoMonitorando="1";
    const chave=tipo==="pacote"?"pacote_id":"arquivo_id";
    const url="/arquivos-digitais/status-download?"+chave+"="+encodeURIComponent(id);
    let tentativas=0;
    const consultar=async()=>{
      tentativas++;
      try{
        const resposta=await fetch(url,{credentials:"same-origin",headers:{"Accept":"application/json"}});
        const dado=await resposta.json();
        if(dado.ok&&dado.baixado){if(tipo==="pacote")marcarPacote(id);else{const row=link.closest("tr");marcarLinhaArquivo(row)}return}
      }catch(_){}
      if(tentativas<100)setTimeout(consultar,2500);
      else link.dataset.fluxoMonitorando="0";
    };
    setTimeout(consultar,700);
  }
  document.addEventListener("click",event=>{
    const pacote=event.target.closest("[data-fluxo-download-pacote]");
    if(pacote){aguardarRegistroDownload("pacote",pacote.dataset.fluxoDownloadPacote,pacote);return}
    const arquivo=event.target.closest("[data-fluxo-download-arquivo]");
    if(arquivo)aguardarRegistroDownload("arquivo",arquivo.dataset.fluxoDownloadArquivo,arquivo);
  });
  document.addEventListener("submit",async event=>{
    const form=event.target.closest("form[data-fluxo-marcar-baixado]");
    if(!form)return;
    event.preventDefault();
    const botao=form.querySelector("button");if(botao)botao.disabled=true;
    try{
      const resposta=await fetch(form.action,{method:"POST",body:new FormData(form),credentials:"same-origin",headers:{"x-fluxo-ajax":"1","Accept":"application/json"}});
      const dado=await resposta.json();
      if(!resposta.ok||!dado.ok)throw new Error(dado.mensagem||"Não foi possível registrar o download.");
      marcarLinhaArquivo(form.closest("tr"));
    }catch(erro){if(botao)botao.disabled=false;alert(erro.message||"Falha ao marcar como baixado.")}
  });
  })();
  </script>`;
  return new Response(html.replace("</body>",enhancement+"</body>"),{status:response.status,statusText:response.statusText,headers:limparCabecalhos(response.headers)});
}
function limparCabecalhos(original) {
 const headers=new Headers(original);
 for(const name of ["content-length","content-encoding","etag"]) headers.delete(name);
 return headers;
}