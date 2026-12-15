import test from "node:test";
import assert from "node:assert/strict";
import { handleFluxoIaRoutes, parseObjMeshText, parseStlMesh, renderFluxoIaViewerPage } from "../worker/modules/fluxo-ia.js";
import { handleStlStorageRoutesV49 } from "../worker/routes/stl-storage.js";

function dependencies(overrides = {}) {
  return {
    obterUsuarioLogado: async () => ({ id: 7, perfil: "GERENCIA" }),
    clausulaVisibilidadeTrabalhoDigitalV345: () => ({ sql: " AND t.responsavel_id = ? ", args: [7] }),
    usuarioPodeVerTrabalhoDigitalV345: async () => true,
    obterTrabalho: async (_env, id) => ({ id, codigo: "TESTE-1", paciente: "Caso sintético", municipio: "Treino", excluido: 0 }),
    layout: (body) => body,
    htmlResponse: (body) => ({ kind: "html", body }),
    jsonResponseV32: (body, status = 200) => ({ kind: "json", body, status }),
    redirect: (url) => ({ kind: "redirect", url }),
    textResponse: (body, status) => ({ kind: "text", body, status }),
    ...overrides,
  };
}

test("a aba Fluxo IA apresenta visualizador, arcadas e conferência FDI sem simular fila ativa", () => {
  const page = renderFluxoIaViewerPage();
  assert.match(page, /Fluxo IA/);
  assert.match(page, /UPPER/);
  assert.match(page, /LOWER/);
  assert.match(page, /data-tooth="17"/);
  assert.match(page, /data-tooth="27"/);
  assert.match(page, /data-tooth="18"/);
  assert.match(page, /data-tooth="28"/);
  assert.match(page, /disabled aria-disabled="true"/);
  assert.match(page, /não estão conectados/);
  assert.match(page, /multiple accept="\.stl,\.obj,\.mtl/);
  assert.match(page, /Solte arquivos STL\/OBJ aqui/);
  assert.match(page, /OBJ colorido/);
  const script = page.split("<script>")[1]?.split("</script>")[0];
  assert.ok(script);
  assert.doesNotThrow(() => new Function(script));
});

test("o leitor OBJ triangula polígonos e resolve índices negativos", () => {
  const mesh = parseObjMeshText([
    "# quad simples",
    "v 0 0 0",
    "v 2 0 0",
    "v 2 1 0",
    "v 0 1 0",
    "f -4 -3 -2 -1",
  ].join("\n"));
  assert.equal(mesh.triangles, 2);
  assert.deepEqual(mesh.dimensions, [2, 1, 0]);
  assert.equal(mesh.positions.length, 18);
  assert.equal(mesh.normals.length, 18);
  assert.ok(Array.from(mesh.positions).every(Number.isFinite));
});

test("o leitor OBJ interpreta índices com UV/normais e rejeita faces inválidas", () => {
  const mesh = parseObjMeshText("v 0 0 0\nv 1 0 0\nv 0 1 0\nvt 0 0\nvt 1 0\nvt 0 1\nvn 0 0 1\nf 1/1/1 2/2/1 3/3/1");
  assert.equal(mesh.triangles, 1);
  assert.throws(() => parseObjMeshText("v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 9"), /vértice inexistente/);
});

test("o OBJ aplica cores MTL, coordenadas UV e a textura referenciada", () => {
  const mesh = parseObjMeshText([
    "mtllib tooth.mtl", "v 0 0 0", "v 1 0 0", "v 0 1 0",
    "vt 0 0", "vt 1 0", "vt 0 1", "usemtl esmalte", "f 1/1 2/2 3/3",
  ].join("\n"), [{ name: "tooth.mtl", text: "newmtl esmalte\nKd 0.8 0.7 0.6\nmap_Kd textures/tooth.png" }]);
  assert.ok(Array.from(mesh.colors.slice(0, 3)).every((value, i) => Math.abs(value - [0.8, 0.7, 0.6][i]) < 1e-6));
  assert.deepEqual(Array.from(mesh.uvs), [0, 0, 1, 0, 0, 1]);
  assert.equal(mesh.groups[0].materialName, "esmalte");
  assert.equal(mesh.materials.esmalte.textureName, "tooth.png");
});

test("o parser lê cores de vértice OBJ e o atributo VisCAM de STL binário", () => {
  const obj = parseObjMeshText("v 0 0 0 255 0 0\nv 1 0 0 0 255 0\nv 0 1 0 0 0 255\nf 1 2 3");
  assert.deepEqual(Array.from(obj.colors.slice(0, 9)), [1,0,0,0,1,0,0,0,1]);

  const buffer = new ArrayBuffer(134), bytes = new Uint8Array(buffer), view = new DataView(buffer);
  view.setUint32(80, 1, true);
  view.setFloat32(96, 0, true); view.setFloat32(100, 0, true); view.setFloat32(104, 0, true);
  view.setFloat32(108, 1, true); view.setFloat32(112, 0, true); view.setFloat32(116, 0, true);
  view.setFloat32(120, 0, true); view.setFloat32(124, 1, true); view.setFloat32(128, 0, true);
  view.setUint16(132, 0xFC00, true);
  const stl = parseStlMesh(buffer);
  assert.deepEqual(Array.from(stl.colors.slice(0, 3)), [1, 0, 0]);
});

test("o parser reconhece a cor geral do cabeçalho Magics em STL binário", () => {
  const buffer = new ArrayBuffer(134), bytes = new Uint8Array(buffer), view = new DataView(buffer);
  bytes.set([67,79,76,79,82,61,32,128,255,255], 0);
  view.setUint32(80, 1, true);
  view.setFloat32(96, 0, true); view.setFloat32(100, 0, true); view.setFloat32(104, 0, true);
  view.setFloat32(108, 1, true); view.setFloat32(112, 0, true); view.setFloat32(116, 0, true);
  view.setFloat32(120, 0, true); view.setFloat32(124, 1, true); view.setFloat32(128, 0, true);
  view.setUint16(132, 0x8000, true);
  const stl = parseStlMesh(buffer);
  assert.ok(Array.from(stl.colors.slice(0, 3)).every((value, i) => Math.abs(value - [32 / 255, 128 / 255, 1][i]) < 1e-6));
});

test("o Fluxo IA exige sessão de Administrador ou Gerência na página e nas APIs", async () => {
  const requisitar = (path, usuario) => {
    const url = new URL(path, "https://lab.test");
    return handleFluxoIaRoutes(new Request(url), {}, url, url.pathname, "GET", dependencies({
      obterUsuarioLogado: async () => usuario,
    }));
  };
  const pagina = "/digital/fluxo-ia";
  const apis = ["/api/digital/fluxo-ia/pacientes?q=treino", "/api/digital/fluxo-ia/trabalhos/42"];

  assert.deepEqual(await requisitar(pagina, null), { kind: "redirect", url: "/" });
  for (const path of apis) assert.equal((await requisitar(path, null)).status, 401);

  for (const perfil of ["FUNCIONARIO", "CADASTRO", "COORDENADOR"]) {
    for (const path of [pagina, ...apis]) {
      const resposta = await requisitar(path, { perfil, areas_v31: "DIGITAL" });
      assert.equal(resposta.status, 403);
    }
  }

  for (const perfil of ["ADMINISTRADOR", "GERENCIA"]) {
    assert.equal((await requisitar(pagina, { perfil })).kind, "html");
  }
});

test("a busca de paciente aplica a cláusula de visibilidade do trabalho", async () => {
  let capturedSql = "";
  let capturedArgs = [];
  const env = { db: { prepare(sql) { capturedSql = sql; return { bind(...args) { capturedArgs = args; return { async all() { return { results: [{ id: 3, paciente: "Caso sintético" }] }; } }; } }; } } };
  const url = new URL("https://lab.test/api/digital/fluxo-ia/pacientes?q=treino");
  const response = await handleFluxoIaRoutes(new Request(url), env, url, "/api/digital/fluxo-ia/pacientes", "GET", dependencies());
  assert.equal(response.status, 200);
  assert.match(capturedSql, /t\.responsavel_id = \?/);
  assert.deepEqual(capturedArgs, ["%treino%", "%treino%", "%treino%", 7]);
  assert.equal(response.body.itens[0].id, 3);
});

test("o endpoint de STL esconde trabalhos fora da permissão do usuário", async () => {
  const url = new URL("https://lab.test/api/digital/fluxo-ia/trabalhos/42");
  const response = await handleFluxoIaRoutes(new Request(url), {}, url, "/api/digital/fluxo-ia/trabalhos/42", "GET", dependencies({ usuarioPodeVerTrabalhoDigitalV345: async () => false }));
  assert.equal(response.status, 404);
  assert.equal(response.body.mensagem, "Paciente/trabalho não encontrado.");
});

test("o endpoint retorna só os STL ativos do trabalho permitido", async () => {
  let capturedSql = "";
  let capturedId = 0;
  const env = { db: { prepare(sql) { capturedSql = sql; return { bind(id) { capturedId = id; return { async all() { return { results: [{ id: 81, arcada: "SUPERIOR", status: "ATIVO" }] }; } }; } }; } } };
  const url = new URL("https://lab.test/api/digital/fluxo-ia/trabalhos/42");
  const response = await handleFluxoIaRoutes(new Request(url), env, url, "/api/digital/fluxo-ia/trabalhos/42", "GET", dependencies());
  assert.equal(response.status, 200);
  assert.equal(capturedId, 42);
  assert.match(capturedSql, /status='ATIVO'/);
  assert.equal(response.body.arquivos[0].arcada, "SUPERIOR");
});

test("o download STL também respeita a permissão do usuário no trabalho", async () => {
  let fetchedFromBucket = false;
  const env = { STL_BUCKET: { async get() { fetchedFromBucket = true; return null; } } };
  const deps = {
    obterUsuarioLogado: async () => ({ id: 7 }),
    usuarioTemAreaDigital: () => true,
    obterArquivoStlV32: async () => ({ id: 81, trabalho_id: 42, status: "ATIVO", chave_r2: "private/test.stl" }),
    usuarioPodeVerTrabalhoDigitalV345: async () => false,
    redirect: (url) => ({ kind: "redirect", url }),
    textResponse: (body, status) => ({ kind: "text", body, status }),
  };
  const url = new URL("https://lab.test/stl/81/download");
  const response = await handleStlStorageRoutesV49(new Request(url), env, url, "/stl/81/download", "GET", deps);
  assert.equal(response.status, 404);
  assert.equal(fetchedFromBucket, false);
});
