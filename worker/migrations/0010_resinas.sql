CREATE TABLE resina_material (
 item_id INTEGER PRIMARY KEY REFERENCES almoxarifado_itens(id),
 capacidade REAL NOT NULL CHECK(capacidade>0),
 reserva INTEGER NOT NULL CHECK(reserva>=0)
);
CREATE TABLE resina_evento (
 id INTEGER PRIMARY KEY, chave TEXT NOT NULL UNIQUE,
 item_id INTEGER NOT NULL REFERENCES resina_material(item_id),
 tipo TEXT NOT NULL CHECK(tipo IN ('ABRIR','VAZIO','CONFERIR','PERDA','REIMPRESSAO')),
 usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
 instante TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 lote_id INTEGER REFERENCES almoxarifado_lotes(id),
 abertura_id INTEGER UNIQUE REFERENCES resina_evento(id),
 potes_ml REAL NOT NULL DEFAULT 0 CHECK(potes_ml>=0),
 cubas_ml REAL NOT NULL DEFAULT 0 CHECK(cubas_ml>=0),
 motivo TEXT
);
CREATE INDEX resina_historico ON resina_evento(item_id,id);
CREATE TRIGGER resina_abertura BEFORE INSERT ON resina_evento WHEN NEW.tipo='ABRIR'
BEGIN
 SELECT CASE WHEN NOT EXISTS (
 SELECT 1 FROM almoxarifado_lotes l JOIN almoxarifado_saldos_lotes s ON s.lote_id=l.id
 WHERE l.id=NEW.lote_id AND l.item_id=NEW.item_id AND l.estoque='IMPRESSAO'
 AND l.status='DISPONIVEL' AND (l.validade IS NULL OR l.validade>=date('now')) AND s.saldo>=1)
 THEN RAISE(ABORT,'Lote indisponível na Impressão') END;
END;
CREATE TRIGGER resina_baixa AFTER INSERT ON resina_evento WHEN NEW.tipo='ABRIR'
BEGIN
 INSERT INTO almoxarifado_movimentos(item_id,lote_id,tipo,quantidade,origem_tipo,origem_id,usuario_id)
 VALUES(NEW.item_id,NEW.lote_id,'SAIDA',1,'ABERTURA_RESINA',NEW.chave,NEW.usuario_id);
END;
CREATE TRIGGER resina_vazio BEFORE INSERT ON resina_evento WHEN NEW.tipo='VAZIO'
BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM resina_evento WHERE id=NEW.abertura_id AND tipo='ABRIR' AND item_id=NEW.item_id)
 THEN RAISE(ABORT,'Pote inválido') END;
END;
CREATE TRIGGER resina_consumo_generico BEFORE INSERT ON almoxarifado_movimentos
WHEN NEW.origem_tipo='CONSUMO_IMPRESSAO' AND EXISTS(SELECT 1 FROM resina_material WHERE item_id=NEW.item_id)
BEGIN
 SELECT RAISE(ABORT,'Use Gestão de resinas para abrir o pote.');
END;
CREATE VIEW resina_apuracao AS
 WITH medicoes AS (
 SELECT *,lag(id) OVER(PARTITION BY item_id ORDER BY id) anterior
 FROM resina_evento WHERE tipo='CONFERIR'
 )
 SELECT m.*,p.potes_ml+p.cubas_ml+r.capacidade*(
 SELECT count(*) FROM resina_evento a WHERE a.item_id=m.item_id AND a.tipo='ABRIR' AND a.id BETWEEN p.id AND m.id
 )-m.potes_ml-m.cubas_ml AS consumo_ml
 FROM medicoes m LEFT JOIN resina_evento p ON p.id=m.anterior JOIN resina_material r ON r.item_id=m.item_id;
