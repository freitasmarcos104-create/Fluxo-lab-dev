import test from "node:test";
import assert from "node:assert/strict";
import { dataValida, periodo, permissoesCronograma, situacao, quantidadeValida, handleCronograma, integrarCronograma } from "../worker/modules/cronograma-municipios.js";
test("datas reais e semana de segunda a domingo",()=>{
 assert.equal(dataValida("2026-02-30"),false);assert.equal(dataValida("2028-02-29"),true);
 assert.deepEqual(periodo("2026-12-03","semanal"),{inicio:"2026-11-30",fim:"2026-12-06",anterior:"2026-11-26",proximo:"2026-12-10"});
 assert.equal(periodo("2026-12-03","mensal").fim,"2026-12-31");
});
test("gestão e acesso de funcionário",async()=>{
 assert.equal(permissoesCronograma({perfil:"ADMINISTRADOR"}).editar,true);
 assert.equal(permissoesCronograma({perfil:"GERENCIA",areas_v31:"DIGITAL"}).editar,true);
 assert.equal(permissoesCronograma({perfil:"GERENCIA",areas_v31:"CONVENCIONAL"}).editar,false);
 assert.deepEqual(permissoesCronograma({perfil:"FUNCIONARIO",areas_v31:"DIGITAL"}),{ler:true,editar:false,producao:false});
 const url=new URL("https://example.com/cronograma-municipios");
 const req=new Request(url,{method:"POST"});
 assert.equal((await handleCronograma(req,{},url,{perfil:"FUNCIONARIO"})).status,403);
 assert.equal((await handleCronograma(req,{},url,{perfil:"ADMINISTRADOR"})).status,403);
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