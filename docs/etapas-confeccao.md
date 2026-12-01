## Fluxo municipal por confecção

A tabela trabalhos_municipais identifica cada peça por trabalho, arcada e tipo. A migração 0011 adiciona a quantidade de etapas concluídas e o indicador de etapa em execução. O histórico existente registra o operador e a etapa de cada nova ação. Conclusões antigas ficam identificadas como históricas. Uma peça já iniciada, sem etapas documentadas, retoma pelo CAD/CAM. PT e PPR cadastradas pelo fluxo tradicional continuam com suas etapas existentes.

A ficha permite iniciar e concluir a etapa atual. Entre etapas, o administrador pode trocar o responsável. A remessa só pode finalizar depois da última etapa de todas as peças. Inlay e protocolo continuam com o andamento anterior até a definição de seus percursos.

Antes da implantação, exportar o banco oficial, conferir o ponto de recuperação e validar a migração em SQLite. Aplicar a migração antes do merge. Para recuar, preservar os registros e suspender o avanço das peças parcialmente processadas antes de reverter o Worker, pois o código antigo permite concluir uma peça em uma ação.
