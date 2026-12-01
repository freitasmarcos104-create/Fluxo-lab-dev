export async function adicionarControlesTabelas(response) {
  const contentType=response?.headers?.get("content-type")||"";
  if (!response || !contentType.includes("text/html") || response.status<200 || response.status>=300) return response;
  const html=await response.text();
  if (!html.includes("</body>") || html.includes("data-fluxo-table-collapse")) return new Response(html,{status:response.status,statusText:response.statusText,headers:limparCabecalhos(response.headers)});
  const enhancement=`<style data-fluxo-table-collapse>
    .fluxo-tabela-seta{display:flex;justify-content:flex-end;margin:0 0 6px}
    .fluxo-tabela-seta button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:38px;min-height:34px;padding:5px 10px;border:1px solid var(--borda,#536978);border-radius:8px;background:var(--superficie,#1b3039);color:var(--texto,#e8f0f3);font:inherit;font-size:12px;font-weight:700;cursor:pointer}
    .fluxo-tabela-seta button:hover{filter:brightness(1.16)}
    .fluxo-tabela-seta button:focus-visible{outline:3px solid #21c3bd;outline-offset:2px}
    .fluxo-tabela-seta .seta{font-size:18px;line-height:1}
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
  })};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup,{once:true});else setup();
  new MutationObserver(setup).observe(document.documentElement,{childList:true,subtree:true})})();
  </script>`;
  return new Response(html.replace("</body>",enhancement+"</body>"),{status:response.status,statusText:response.statusText,headers:limparCabecalhos(response.headers)});
}
function limparCabecalhos(original) {
 const headers=new Headers(original);
 for(const name of ["content-length","content-encoding","etag"]) headers.delete(name);
 return headers;
}