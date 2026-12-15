import test from "node:test";
import assert from "node:assert/strict";
import { dataValida, periodo, permissoesCronograma, situacao, quantidadeValida, handleCronograma, integrarCronograma } from "../worker/modules/cronograma-municipios.js";
test("datas reais e semana de segunda a domingo",()=>{
 assert.equal(dataValida("2026-02-30"),false);assert.equal(dataValida("2028-02-29"),true);
 assert.deepEqual(periodo("2026-12-03","semanal"),{inicio:"2026-11-30",fim:"2026-12-06",anterior:"2026-11-26",proximo:"2026-12-10"});
 assert.equal(periodo("2026-12-03","mensal").fim,"2026-12-31");
});
test("apenas Administrador e Gerência têm acesso ao Cronograma", async () => {
  const url = new URL("https://example.com/cronograma-municipios");
  const shell = '<nav class="sidebar-nav"><div class="nav-bloco-itens-v325"></div></nav>';
  const respostaHtml = () => new Response(shell, { headers: { "content-type": "text/html" } });

  for (const perfil of ["ADMINISTRADOR", "GERENCIA"]) {
    const usuario = { perfil, areas_v31: "CONVENCIONAL" };
    assert.deepEqual(permissoesCronograma(usuario), { ler: true, editar: true, producao: true });
    assert.match(await (await integrarCronograma(respostaHtml(), usuario)).text(), /Cronograma de Municípios/);
    const resposta = await handleCronograma(new Request(url, { method: "POST" }), {}, url, usuario);
    assert.equal(resposta.status, 403);
    assert.equal(await resposta.text(), "Origem inválida.");
  }

  for (const perfil of ["FUNCIONARIO", "CADASTRO", "COORDENADOR"]) {
    const usuario = { perfil, areas_v31: "DIGITAL" };
    assert.deepEqual(permissoesCronograma(usuario), { ler: false, editar: false, producao: false });
    assert.equal(await (await integrarCronograma(respostaHtml(), usuario)).text(), shell);
    for (const method of ["GET", "POST"]) {
      assert.equal((await handleCronograma(new Request(url, { method }), {}, url, usuario)).status, 403);
    }
  }
  assert.equal((await handleCronograma(new Request(url), {}, url, null)).status, 302);
});
test("quantidade não informada não é zero",()=>{
 assert.equal(quantidadeValida(""),null);assert.equal(quantidadeValida("0"),0);
 assert.equal(quantidadeValida("-1"),undefined);assert.equal(quantidadeValida("2.5"),undefined);
});
test("situação depende do vínculo e do prazo",()=>{
 assert.equal(situacao({data:"2026-12-01",tipo:"ESCANEAMENTO"},"2026-12-03"),"Programado");
 assert.equal(situacao({data:"2026-12-01",tipo:"ENTREGA"},"2026-12-03"),"Atrasado");
 assert.equal(situacao({remessa_id:5,total:2,prontos:1},"2026-12-03"),"Em produção");
 assert.equal(situacao({remessa_id:5,total:2,prontos:2},"2026-12-03"),"Concluído");
});
test("menu e página usam a moldura oficial",async()=>{
 const shell=new Response('<nav class="sidebar-nav"><div class="nav-bloco-itens-v325"><a href="/municipios">Municípios</a></div></nav><main class="container">antigo</main>',{headers:{"content-type":"text/html"}});
 const r=await integrarCronograma(shell,{perfil:"ADMINISTRADOR"},{conteudo:"novo",ativo:true});
 const html=await r.text();assert.match(html,/Cronograma de Municípios/);assert.match(html,/>novo<\/main>/);assert.doesNotMatch(html,/antigo/);
});