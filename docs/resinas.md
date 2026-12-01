## Ativação do controle de resinas

O saldo fechado usa as tabelas de itens, lotes e movimentos do almoxarifado. A estimativa usa componentes_impressao. A migração 0010 acrescenta parâmetros e eventos por material, a visão de apuração e gatilhos de baixa.

Antes do merge, exportar o D1 oficial e verificar a recuperação em uma cópia. Validar nessa cópia o recebimento, a transferência, a abertura, o reenvio do formulário e duas conferências. Aplicar a migração revisada no D1 antes de publicar o Worker.

Configurar a capacidade por pote e medir as sobras iniciais nos potes já abertos e nas cubas. Cada conferência posterior calcula o saldo anterior mais o volume aberto, menos a sobra medida. O relatório atribui o intervalo ao período em que a conferência terminou. Usar os 16 ml como estimativa global provisória para bases concluídas. O registro de perda não gera uma segunda baixa.

Para recuar após a ativação, suspender novas aberturas, preservar eventos e movimentos, reconciliar o saldo físico e reverter o Worker pelo fluxo oficial. Antes de voltar à baixa antiga, revisar o gatilho resina_consumo_generico. Preservar o histórico posterior ao backup.
