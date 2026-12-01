import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { gravarResina, painelResinas } from '../worker/modules/resinas.js';

test('apura consumo entre conferências e dá baixa em cada pote uma única vez',async()=>{
  const sql=new DatabaseSync(':memory:');
  sql.exec('CREATE TABLE usuarios(id INTEGER PRIMARY KEY); INSERT INTO usuarios VALUES(1)');
  for(const arquivo of ['0002_v5100_almoxarifado','0005_v5140_estoque_impressao','0010_resinas']) {
    sql.exec(readFileSync(new URL('../worker/migrations/'+arquivo+'.sql',import.meta.url),'utf8'));
  }
  sql.exec(`INSERT INTO almoxarifado_itens(id,codigo,nome,tipo,tipo_catalogo,unidade,local_padrao,criado_por)
    VALUES(1,'R','Teste','CONSUMIVEL','RESINA','un','ALMOXARIFADO',1);
    INSERT INTO almoxarifado_lotes(id,item_id,codigo_lote,localizacao,estoque,criado_por) VALUES(1,1,'L','Impressão','IMPRESSAO',1);
    INSERT INTO almoxarifado_movimentos(item_id,lote_id,tipo,quantidade,usuario_id) VALUES(1,1,'ENTRADA',1,1);
    CREATE TABLE componentes_impressao(id INTEGER PRIMARY KEY,componente,arcada,status,concluido_em);
    INSERT INTO componentes_impressao VALUES(1,'BASE','SUPERIOR','CONCLUIDO',CURRENT_TIMESTAMP),(2,'DENTES','SUPERIOR','CONCLUIDO',CURRENT_TIMESTAMP);`);
  const db={prepare(query){const st=sql.prepare(query);return {bind(...args){return {
    run:()=>st.run(...args),all:()=>({results:st.all(...args)})};}};}};
  const evento=(tipo,extra={},admin=true)=>gravarResina(db,{id:1},new URLSearchParams({tipo,item:1,chave:crypto.randomUUID(),...extra}),admin);
  await assert.rejects(evento('CONFIG',{capacidade:833,reserva:1},false));
  await evento('CONFIG',{capacidade:833,reserva:1});
  await evento('CONFERIR',{ml:0,cubas:0});
  const abertura={lote:1,chave:crypto.randomUUID()};
  await evento('ABRIR',abertura);
  await evento('ABRIR',abertura);
  await assert.rejects(evento('ABRIR',{lote:1}));
  assert.equal(sql.prepare('SELECT saldo FROM almoxarifado_saldos_lotes').get().saldo,0);
  await evento('PERDA',{ml:5,motivo:'Derrame'});
  await evento('CONFERIR',{ml:500,cubas:100});
  assert.equal(sql.prepare('SELECT consumo_ml FROM resina_apuracao ORDER BY id DESC').get().consumo_ml,233);
  await evento('VAZIO',{pote:2});
  await assert.rejects(evento('VAZIO',{pote:2}));
  const html=await painelResinas(db,[{id:1,nome:'Teste',tipo_exibicao:'RESINA',unidade:'un',saldo_impressao:0,saldo_almoxarifado:0}],[],'/digital/estoque',true);
  assert.match(html,/1 · 16 ml/);
  assert.match(html,/Mês · 233 ml/);
  sql.close();
});
