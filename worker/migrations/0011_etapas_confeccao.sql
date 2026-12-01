-- Quantidade de etapas concluídas com o fluxo por peça.
ALTER TABLE trabalhos_municipais ADD COLUMN etapas_feitas INTEGER NOT NULL DEFAULT 0 CHECK(etapas_feitas BETWEEN 0 AND 5);
ALTER TABLE trabalhos_municipais ADD COLUMN etapa_ativa INTEGER NOT NULL DEFAULT 0 CHECK(etapa_ativa IN (0,1));
