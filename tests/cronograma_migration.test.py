import sqlite3
from pathlib import Path
db=sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys=ON")
db.execute("CREATE TABLE remessas(id INTEGER PRIMARY KEY)")
db.executescript((Path(__file__).resolve().parents[1]/"worker/migrations/0012_cronograma_municipios.sql").read_text())
assert db.execute("SELECT COUNT(*) FROM cronograma_dentistas").fetchone()[0]==7
db.execute("INSERT INTO remessas VALUES(1)")
def insert():
    db.execute("INSERT INTO cronograma_municipios(municipio,dentista_id,data,tipo,remessa_id,criado_por,alterado_por,alterado_em) VALUES('Irará',1,'2026-12-01','ESCANEAMENTO',1,1,1,'2026-12-01')")
insert()
try:
    insert()
    raise AssertionError("duplicidade aceita")
except sqlite3.IntegrityError:
    pass
db.execute("UPDATE cronograma_municipios SET data='2026-12-02',alterado_por=2 WHERE id=1")
db.execute("UPDATE cronograma_municipios SET excluido=1,alterado_por=3 WHERE id=1")
assert db.execute("SELECT acao,usuario_id FROM cronograma_historico ORDER BY id").fetchall()==[('CRIADO',1),('REAGENDADO',2),('EXCLUIDO',3)]
assert db.execute("SELECT COUNT(*) FROM remessas").fetchone()[0]==1
db.executescript((Path(__file__).resolve().parents[1]/"worker/migrations/0012_cronograma_municipios.sql").read_text())
assert db.execute("SELECT COUNT(*) FROM cronograma_dentistas").fetchone()[0]==7
print("Migração do cronograma validada.")
