export async function adicionarControlesTabelas(response) {
  const contentType=response?.headers?.get("content-type")||"";
  if (!response || !contentType.includes("text/html") || response.status<200 || response.status>=300) return response;
  let html=await response.text();
  html=html.replace(/V5\.\d+\.\d+/g,"V5.15.0");
  if (!html.includes("</body>") || html.includes("data-fluxo-table-collapse")) return new Response(html,{status:response.status,statusText:response.statusText,headers:limparCabecalhos(response.headers)});
  const enhancement=`<style data-fluxo-table-collapse>
    .fluxo-tabela-seta{display:flex;justify-content:flex-end;margin:0 0 6px}
    .fluxo-tabela-seta button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:38px;min-height:34px;padding:5px 10px;border:1px solid var(--borda,#536978);border-radius:8px;background:var(--superficie,#1b3039);color:var(--texto,#e8f0f3);font:inherit;font-size:12px;font-weight:700;cursor:pointer}
    .fluxo-tabela-seta button:hover{filter:brightness(1.16)}
    .fluxo-tabela-seta button:focus-visible{outline:3px solid #21c3bd;outline-offset:2px}
    .fluxo-tabela-seta .seta{font-size:18px;line-height:1}
    .fluxo-apagar-lote{display:flex;align-items:end;gap:10px;flex-wrap:wrap;margin:12px 0;padding:12px;border:1px solid var(--borda,#536978);border-radius:10px;background:var(--superficie,#1b3039);color:var(--texto,#e8f0f3)}
    .fluxo-apagar-lote label{display:flex;align-items:center;gap:7px}
    .fluxo-apagar-lote input[type=text]{min-width:240px;padding:8px;border-radius:7px;border:1px solid var(--borda,#536978)}
    .fluxo-selecao-pacote{width:18px;height:18px;accent-color:#0e898b;cursor:pointer}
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
    form.innerHTML='<label><input type="checkbox" data-fluxo-selecionar-todos> Selecionar todos</label><span data-fluxo-contagem>0 pastas selecionadas</span><label>Motivo<input type="text" name="motivo" minlength="5" maxlength="300" required placeholder="Motivo da exclusão"></label><button type="submit">Apagar selecionadas e histórico</button>';
    form.addEventListener("submit",event=>{const n=document.querySelectorAll('input[name="pacote_id"]:checked').length;if(!n){event.preventDefault();return}if(!confirm('Apagar '+n+' pasta(s), os arquivos físicos e todo o histórico selecionado?'))event.preventDefault()});
    const alvo=table.closest(".tabela-wrap")||table;
    alvo.parentNode.insertBefore(form,alvo);
    const caixas=[];
    table.querySelectorAll("tbody tr").forEach(row=>{
      const acao=row.querySelector('form[action^="/pacotes/"][action$="/excluir"]');
      if(!acao)return;
      const id=acao.getAttribute("action").split("/")[2];
      if(!/^[0-9]+$/.test(id||""))return;
      if(!match)return;
      const th=table.querySelector("thead tr");if(th&&!th.querySelector("[data-fluxo-selecionar-todos-head]")){
        const celula=document.createElement("th");celula.setAttribute("data-fluxo-selecionar-todos-head","1");celula.textContent="Selecionar";th.insertBefore(celula,th.firstElementChild)
      }
      const input=document.createElement("input");input.type="checkbox";input.className="fluxo-selecao-pacote";input.name="pacote_id";input.value=id;input.setAttribute("form",formId);input.setAttribute("aria-label","Selecionar pasta "+id);
      input.addEventListener("change",atualizarContagem);caixas.push(input);
      const td=document.createElement("td");td.append(input);row.insertBefore(td,row.firstElementChild)
    });
    function atualizarContagem(){form.querySelector("[data-fluxo-contagem]").textContent=caixas.filter(c=>c.checked).length+" pastas selecionadas"}
    form.querySelector("[data-fluxo-selecionar-todos]").addEventListener("change",event=>{caixas.forEach(c=>c.checked=event.target.checked);atualizarContagem()});
  });};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
  new MutationObserver(setup).observe(document.documentElement,{childList:true,subtree:true})})();
  </script>`;
  return new Response(html.replace("</body>",enhancement+"</body>"),{status:response.status,statusText:response.statusText,headers:limparCabecalhos(response.headers)});
}
function limparCabecalhos(original) {
 const headers=new Headers(original);
 for(const name of ["content-length","content-encoding","etag"]) headers.delete(name);
 return headers;
}