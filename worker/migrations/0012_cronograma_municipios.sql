CREATE TABLE IF NOT EXISTS cronograma_dentistas (
 id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE COLLATE NOCASE,
 cor TEXT NOT NULL CHECK(length(cor)=7), ativo INTEGER NOT NULL DEFAULT 1 CHECK(ativo IN(0,1))
);
INSERT OR IGNORE INTO cronograma_dentistas (nome,cor) VALUES
 ('Dr. Tiago','#548557'),('Dr. Leonardo','#477fb5'),('Dr. Giordano','#8966bd'),
 ('Dr. Washington','#808080'),('Dra. Laura','#d46c91'),('Dr. Pedro','#b87561'),('Dra. Gracielly','#379b9d');
CREATE TABLE IF NOT EXISTS cronograma_municipios (
 id INTEGER PRIMARY KEY, municipio TEXT NOT NULL, dentista_id INTEGER NOT NULL REFERENCES cronograma_dentistas(id),
 data TEXT NOT NULL, tipo TEXT NOT NULL CHECK(tipo IN('ESCANEAMENTO','ENTREGA','RETORNO')),
 quantidade INTEGER CHECK(quantidade IS NULL OR quantidade>=0),
 unidade TEXT NOT NULL DEFAULT 'NAO_DEFINIDA' CHECK(unidade IN('NAO_DEFINIDA','PACIENTES','PROTESES')),
 remessa_id INTEGER REFERENCES remessas(id), observacao TEXT NOT NULL DEFAULT '',
 excluido INTEGER NOT NULL DEFAULT 0 CHECK(excluido IN(0,1)), versao INTEGER NOT NULL DEFAULT 1,
 criado_por INTEGER NOT NULL, alterado_por INTEGER NOT NULL, alterado_em TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS cronograma_unico_ativo ON cronograma_municipios(lower(trim(municipio)),dentista_id,data,tipo) WHERE excluido=0;
CREATE INDEX IF NOT EXISTS cronograma_data ON cronograma_municipios(data,excluido);
CREATE TABLE IF NOT EXISTS cronograma_historico (
 id INTEGER PRIMARY KEY, evento_id INTEGER NOT NULL, acao TEXT NOT NULL, usuario_id INTEGER NOT NULL,
 criado_em TEXT NOT NULL, antes TEXT, depois TEXT
);
CREATE TRIGGER IF NOT EXISTS cronograma_insert AFTER INSERT ON cronograma_municipios BEGIN
 INSERT INTO cronograma_historico(evento_id,acao,usuario_id,criado_em,depois) VALUES
 (NEW.id,'CRIADO',NEW.criado_por,NEW.alterado_em,json_object('municipio',NEW.municipio,'dentista',NEW.dentista_id,'data',NEW.data,'tipo',NEW.tipo,'quantidade',NEW.quantidade,'unidade',NEW.unidade,'remessa',NEW.remessa_id,'observacao',NEW.observacao));
END;
CREATE TRIGGER IF NOT EXISTS cronograma_update AFTER UPDATE ON cronograma_municipios BEGIN
 INSERT INTO cronograma_historico(evento_id,acao,usuario_id,criado_em,antes,depois) VALUES
 (NEW.id,CASE WHEN NEW.excluido=1 THEN 'EXCLUIDO' WHEN OLD.data<>NEW.data THEN 'REAGENDADO' ELSE 'EDITADO' END,NEW.alterado_por,NEW.alterado_em,
 json_object('municipio',OLD.municipio,'dentista',OLD.dentista_id,'data',OLD.data,'tipo',OLD.tipo,'quantidade',OLD.quantidade,'unidade',OLD.unidade,'remessa',OLD.remessa_id,'observacao',OLD.observacao),
 json_object('municipio',NEW.municipio,'dentista',NEW.dentista_id,'data',NEW.data,'tipo',NEW.tipo,'quantidade',NEW.quantidade,'unidade',NEW.unidade,'remessa',NEW.remessa_id,'observacao',NEW.observacao));
END;
