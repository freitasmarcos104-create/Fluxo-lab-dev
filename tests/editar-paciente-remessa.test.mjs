import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { renderPainelProtesesRemessaV515 } from "../worker/modules/remessas-proteses.js";
import { handleRemittanceCrudRoutesV46 } from "../worker/routes/remittances.js";

test("O painel oferece edição do nome apenas quando habilitada e escapa o cadastro", () => {
  const pacientes = [{ id: 7, paciente: 'Pessoa <teste> "A"', codigo: "FL-007" }];
  const leitura = renderPainelProtesesRemessaV515(pacientes, 3);
  const edicao = renderPainelProtesesRemessaV515(pacientes, 3, { permitirEdicao: true });
  assert.doesNotMatch(leitura, /Editar paciente/);
  assert.match(edicao, /\/remessas\/3\/pacientes\/7\/editar/);
  assert.match(edicao, /value="Pessoa &lt;teste&gt; &quot;A&quot;"/);
  assert.doesNotMatch(edicao, /<teste>/);
});

test("Correção preserva o trabalho e rejeita acesso, remessa e nome desatualizados", async () => {
  const sql = new DatabaseSync(":memory:");
  sql.exec(`CREATE TABLE remessas(id INTEGER PRIMARY KEY, ciclo_digital_id, data_finalizacao, data_entrega_real);
    CREATE TABLE trabalhos(id INTEGER PRIMARY KEY, remessa_id, paciente, codigo, excluido DEFAULT 0);
    CREATE TABLE historico(trabalho_id,usuario_id,acao,detalhes,criado_em);
    INSERT INTO remessas VALUES(3, 2, NULL, NULL),(4, 2, '2026-01-01', NULL),(5, 2, NULL, NULL);
    INSERT INTO trabalhos VALUES(7, 3, 'Nome anterior', 'FL-007', 0);`);
  const db = {
    prepare(query) {
      const statement = sql.prepare(query);
      return { bind(...args) { return {
        first: () => statement.get(...args),
        run: () => ({ meta: statement.run(...args) })
      }; } };
    },
    batch(statements) {
      sql.exec("BEGIN");
      try {
        const resultados = statements.map(statement => statement.run());
        sql.exec("COMMIT");
        return resultados;
      } catch (erro) {
        sql.exec("ROLLBACK");
        throw erro;
      }
    }
  };
  const origem = "https://example.test";
  const deps = {
    obterUsuarioLogado: async () => ({ id: 1, perfil: "CADASTRO" }),
    podeCadastrarDigitalV3418: usuario => usuario.perfil === "CADASTRO",
    isCadastro: usuario => usuario.perfil === "CADASTRO",
    obterRemessa: (_, id) => sql.prepare("SELECT * FROM remessas WHERE id=?").get(id),
    redirect: destino => new Response(null, { status: 303, headers: { Location: destino } }),
    textResponse: (texto, status) => new Response(texto, { status }),
    registrarAuditoriaSistemaV31: async () => {}
  };
  const chamar = (remessa = 3, dados = {}, origin = origem) => {
    const caminho = `/remessas/${remessa}/pacientes/7/editar`;
    const request = new Request(origem + caminho, {
      method: "POST", headers: { Origin: origin },
      body: new URLSearchParams({ nome_anterior: "Nome anterior", paciente: "Nome corrigido", ...dados })
    });
    return handleRemittanceCrudRoutesV46(request, { db }, new URL(request.url), caminho, deps);
  };
  assert.equal((await chamar(3, {}, "https://outro.test")).status, 403);
  deps.podeCadastrarDigitalV3418 = () => false;
  assert.equal((await chamar()).status, 403);
  deps.podeCadastrarDigitalV3418 = () => true;
  assert.match((await chamar(4)).headers.get("Location"), /erro=/);
  assert.match((await chamar(5)).headers.get("Location"), /erro=/);
  assert.match((await chamar(3, { paciente: " " })).headers.get("Location"), /erro=/);
  assert.match((await chamar()).headers.get("Location"), /ok=/);
  assert.match((await chamar()).headers.get("Location"), /erro=/);
  assert.equal(sql.prepare("SELECT paciente FROM trabalhos WHERE id=7").get().paciente, "Nome corrigido");
  assert.equal(sql.prepare("SELECT codigo FROM trabalhos WHERE id=7").get().codigo, "FL-007");
  assert.equal(sql.prepare("SELECT count(*) AS total FROM historico").get().total, 1);
  sql.close();
});
