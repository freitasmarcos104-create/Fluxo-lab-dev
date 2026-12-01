export async function resumoProgressoRemessaV362DomainV45(env, remessaId) {
  const id = Math.max(0, Number(remessaId) || 0);
  if (!id) return null;
  const setores = [
    { nome: "CAD/CAM", legado: "CAD/CAM", indice: 0, tipos: ["PT","PPR","PLACA_BRUXISMO","COROA","FACETA"] },
    { nome: "FATIAMENTO", legado: "FATIAMENTO", indice: 1, tipos: ["PT","PPR","PLACA_BRUXISMO","COROA","FACETA"] },
    { nome: "IMPRESSAO", legado: "IMPRESSAO", indice: 2, tipos: ["PT","PPR","PLACA_BRUXISMO","COROA","FACETA"] },
    { nome: "ACABAMENTO", legado: "ACABAMENTO", indice: 3, tipos: ["PT","PPR","PLACA_BRUXISMO","COROA","FACETA"] },
    { nome: "MAQUIAGEM", legado: null, indice: 4, tipos: ["COROA","FACETA"] }
  ];
  const totalRow = await env.db.prepare(`
    SELECT COUNT(*) AS total FROM trabalhos
    WHERE remessa_id=? AND excluido=0
  `).bind(id).first();
  const resultado = { total: Number(totalRow?.total || 0), setores: {} };
  for (const setor of setores) {
    const marks = setor.tipos.map(()=>"?").join(",");
    const legadoConcluido = setor.legado
      ? `(NOT EXISTS(SELECT 1 FROM etapas e WHERE e.trabalho_id=t.id AND e.setor=?)
          OR NOT EXISTS(SELECT 1 FROM etapas ep WHERE ep.trabalho_id=t.id AND ep.setor=? AND ep.status!='CONCLUIDO'))`
      : "1=1";
    const row=await env.db.prepare(`
      SELECT COUNT(*) AS concluidos FROM trabalhos t
      WHERE t.remessa_id=? AND t.excluido=0
        AND (
          EXISTS(SELECT 1 FROM etapas e WHERE e.trabalho_id=t.id AND e.setor ${setor.legado?"=?":"IS NULL"})
          OR EXISTS(SELECT 1 FROM trabalhos_municipais tm WHERE tm.trabalho_id=t.id AND tm.tipo IN (${marks}))
        )
        AND ${legadoConcluido}
        AND NOT EXISTS(
          SELECT 1 FROM trabalhos_municipais tm
          WHERE tm.trabalho_id=t.id AND tm.tipo IN (${marks})
            AND tm.concluido_em IS NULL AND tm.etapas_feitas<=?
        )
    `).bind(...(setor.legado?[id,setor.legado,...setor.tipos,setor.legado,setor.legado,...setor.tipos,setor.indice]:[id,...setor.tipos,...setor.tipos,setor.indice])).first();
    const concluidos=Number(row?.concluidos||0);
    resultado.setores[setor.nome]={concluidos,faltam:Math.max(0,resultado.total-concluidos)};
  }
  return resultado;
}
