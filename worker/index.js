// FLUXO LAB V5.15.3 — ponto de entrada único
// O Worker legado continua responsável por toda a aplicação existente.
// O Almoxarifado é interceptado aqui e compartilha autenticação, D1 e deploy oficiais.
import legado from "./legacy.js";
import { handleAlmoxarifado, handleEstoqueImpressao, integrarTelaAlmoxarifado, adaptarMeuEspacoAlmoxarife, injetarLinkAlmoxarifado, injetarGestaoEquipeAlmoxarifado, ehFuncionarioAlmoxarifado, deveBloquearRotaAlmoxarife } from "./modules/almoxarifado.js";
import { obterUsuarioLogado } from "./core/auth.js";
import { adicionarControlesTabelas } from "./modules/table-collapse.js";
import { ROTA as ROTA_CRONOGRAMA, handleCronograma, integrarCronograma } from "./modules/cronograma-municipios.js";

export default {
  ...legado,
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/digital/estoque" || url.pathname.startsWith("/digital/estoque/")) {
      const respostaEstoque = await handleEstoqueImpressao(request,env,url);
      const tipoEstoque = respostaEstoque?.headers?.get("content-type") || "";
      if (respostaEstoque?.status === 200 && tipoEstoque.includes("text/html")) {
        const shellUrl = new URL("/meu-perfil",request.url);
        const shellRequest = new Request(shellUrl,{method:"GET",headers:request.headers});
        const shellOriginal = await legado.fetch(shellRequest,env,ctx);
        const shell = await injetarLinkAlmoxarifado(shellOriginal,shellRequest,env);
        return adicionarControlesTabelas(await integrarTelaAlmoxarifado(respostaEstoque,shell,"Estoque da Impressão"));
      }
      return respostaEstoque;
    }

    const rotaAlmoxarifado = url.pathname === "/almoxarifado" || url.pathname.startsWith("/almoxarifado/");
    if (rotaAlmoxarifado) {
      const respostaAlmox = await handleAlmoxarifado(request, env, url);
      const tipoAlmox = respostaAlmox?.headers?.get("content-type") || "";
      if (respostaAlmox?.status === 200 && tipoAlmox.includes("text/html")) {
        // Usa o layout real do Fluxo Lab como moldura da área. Nenhuma janela ou
        // identidade visual paralela é criada para o Almoxarifado.
        const shellUrl = new URL("/meu-perfil", request.url);
        const shellRequest = new Request(shellUrl, {
          method: "GET",
          headers: request.headers
        });
        const shellOriginal = await legado.fetch(shellRequest, env, ctx);
        const shell = await injetarLinkAlmoxarifado(shellOriginal, shellRequest, env);
        return adicionarControlesTabelas(await integrarTelaAlmoxarifado(respostaAlmox, shell));
      }
      return respostaAlmox;
    }

    // Contas de funcionário vinculadas ao Almoxarifado entram diretamente no setor
    // e não podem acessar as páginas ou APIs gerais do laboratório.
    const usuario = await obterUsuarioLogado(request, env);
    const almoxarife = await ehFuncionarioAlmoxarifado(env, usuario);
    if (deveBloquearRotaAlmoxarife(almoxarife, url.pathname, request.method)) {
      if (url.pathname.includes("/api/")) {
        return new Response(JSON.stringify({ erro: "Acesso restrito ao setor Almoxarifado." }), {
          status: 403,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store, max-age=0",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }
      return new Response(null, {
        status: 302,
        headers: {
          "Location": "/almoxarifado",
          "Cache-Control": "no-store, max-age=0",
          "X-Content-Type-Options": "nosniff"
        }
      });
    }

    if (url.pathname === ROTA_CRONOGRAMA) {
      const resposta = await handleCronograma(request, env, url, usuario);
      if (resposta.status !== 200 || !resposta.headers.get("content-type")?.includes("text/html")) return resposta;
      const shellRequest = new Request(new URL("/meu-perfil", request.url), {method:"GET",headers:request.headers});
      const shell = await injetarLinkAlmoxarifado(await legado.fetch(shellRequest, env, ctx), shellRequest, env);
      return integrarCronograma(shell, usuario, {conteudo:await resposta.text(),ativo:true});
    }

    const response = await legado.fetch(request, env, ctx);
    if (url.pathname === "/service-worker.js") return atualizarVersaoServiceWorker(response);
    const espacoColaborador = await adaptarMeuEspacoAlmoxarife(response, request, env);
    const comNavegacao = await injetarLinkAlmoxarifado(espacoColaborador, request, env);
    const comEquipe = await injetarGestaoEquipeAlmoxarifado(comNavegacao, request, env);
    return adicionarControlesTabelas(almoxarife || request.method !== "GET" ? comEquipe : await integrarCronograma(comEquipe, usuario));
  }
};

async function atualizarVersaoServiceWorker(response) {
  const type=response?.headers?.get("content-type")||"";
  if(!response || !type.includes("javascript")) return response;
  const body=(await response.text()).replace(/fluxo-lab-v[0-9]+\.[0-9]+\.[0-9]+/g,"fluxo-lab-v5.15.1");
  const headers=new Headers(response.headers);
  for(const name of ["content-length","content-encoding","etag"]) headers.delete(name);
  return new Response(body,{status:response.status,statusText:response.statusText,headers});
}
