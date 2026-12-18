# Sinos do Abismo
**Documento de design de jogo • v1.1 • 18 de dezembro de 2026**

RPG de ação 3D isométrico de fantasia sombria para navegador. Campanha solo e cooperativo P2P opcional para 2 a 4 pessoas. Distribuição prevista pelo GitHub Pages. Nome provisório. Os valores abaixo são parâmetros para testes.

**Como usar esta revisão.** As seções 1 a 11 descrevem o jogo planejado. A seção 12 organiza os marcos. Para implementar CP04, seguir a [especificação da primeira expedição](#13-cp04--o-nome-que-a-maré-levou). Ela tem prioridade sobre as metas de longo prazo para controles, economia, classes e duração da abertura. Os parâmetros de CP04 ainda precisam de testes.

## 1. A promessa

Você volta da caçada com uma armadura que agora brilha nas costuras. No alto da muralha, vê um amigo chegar com asas de bronze. Juntos, vocês podem tocar o sino da praça e abrir uma estrada que estava submersa. O toque também acorda tudo que morreu ali.

A referência de gênero é MU Online pela câmera elevada, caça em grupo, evolução longa e força visual do equipamento. O mundo, as classes, os modelos, as interfaces e as missões terão identidade própria.

O jogo deve responder a três perguntas em qualquer sessão. Onde consigo a próxima peça? Até onde aguento aumentar o perigo? Quem posso convidar sem precisar recomeçar?

## 2. O primeiro quarto de hora

| Minutos | Ação do jogador | Resultado visível |
|---|---|---|
| 0–2 | Escolher classe e testar um golpe no portão de Vigília | O portão se abre e revela a estrada inundada |
| 2–5 | Salvar a fundidora Iara de três afogados | Receber uma arma com um encaixe e ver a troca no modelo |
| 5–8 | Escolher uma runa de impacto ou de recuperação | Experimentar a mudança contra uma patrulha |
| 8–12 | Tocar o primeiro sino e cruzar a ponte | A água baixa e surge o Guardião da Eclusa |
| 12–15 | Vencer, voltar à praça e reforçar a arma | Acender a primeira inscrição e habilitar contratos |

O convite fica disponível na praça desde o começo. Quem preferir jogar sozinho consegue concluir todas as missões. Na abertura, a primeira derrota oferece retorno imediato à ponte e uma dica sobre o golpe que matou o personagem.

## 3. O sistema dos sinos

Cada região tem uma rota segura e outra que só aparece depois do primeiro toque. Antes de sair, o grupo escolhe quantas vezes tocar. A cidade permanece segura. O estado da expedição dura até a extração, derrota total ou abandono.

| Toques | Mudança no cenário | Risco | Recompensa extra ao retornar |
|---|---|---|---|
| 0 | Caminho principal | Patrulhas normais | Nenhuma |
| 1 | Abre um atalho regional | Um capitão ocupa o caminho | 1 fragmento |
| 2 | Surge um altar opcional | Caçadores seguem o grupo | 3 fragmentos no total |
| 3 | Abre a câmara profunda | Chefe ganha uma fase | 6 fragmentos no total e chance de pigmento |

Depois de cada capitão é possível tocar de novo ou extrair. Subir o risco exige unanimidade em 15 segundos. Sem consenso permanece o risco atual. Cada jogador pode sair pelo altar com seu prêmio acumulado. Derrota total perde apenas o bônus pendente. Itens já recolhidos, ouro e experiência permanecem. O HUD separa claramente o que está salvo do que está em risco.

## 4. Classes e combate

| Classe | Recurso e estilo | Sequência inicial | Especializações no nível 30 |
|---|---|---|---|
| Ferrante | Ganha calor bloqueando e batendo | Aparar, puxar com corrente, descarregar calor em arco | Bastião ou Carrasco |
| Tecelã de Sal | Usa foco para desenhar áreas | Marcar chão, erguer cristais, detonar marcas | Geômetra ou Oráculo |
| Batedor de Vidro | Recupera precisão se reposicionando | Disparo duplo, salto lateral, flecha que atravessa | Vigia ou Sabotador |
| Cantora de Cinzas | Acumula ecos ao causar dano | Marca ardente, pulso de cura, explosão de ecos | Custódia ou Arauta |

Cada classe tem ataque básico, esquiva, quatro técnicas equipadas e uma habilidade máxima. As oito técnicas de cada classe são desbloqueadas até o nível 60. Cura e defesa próprias permitem jogar sem formação obrigatória. A Cantora converte sua cura excedente em dano contra inimigos marcados quando está sozinha.

**Regras iniciais.** Uma esquiva a cada 3 segundos com 0,22 s de invulnerabilidade. Ataques pesados inimigos antecipados por pelo menos 0,7 s com pose, forma no chão e efeito sonoro. Manter ataque repete golpes no alvo até ele morrer ou sair de alcance. Movimento manual interrompe perseguição. Coleta automática opcional de moedas e materiais em 3 metros.

**Cálculo de referência.** Poder = ataque da arma + 2 × atributo principal. Dano = máximo entre 1 e a parte inteira de poder × multiplicador da técnica × 100 / (100 + armadura efetiva). Crítico multiplica por 1,5 antes do arredondamento. Exemplo com arma 40, atributo 20, técnica 1,5 e armadura 50 resulta em 80 de dano normal. Chance crítica limitada a 45%.

**Grupo.** Vida do chefe = vida solo × [1 + 0,65 × (participantes − 1)]. Quatro pessoas enfrentam 2,95 vezes a vida solo. Fixar participantes ao fechar a arena. Quem chega depois acompanha como espectador até a próxima tentativa. Aliados podem reanimar em 3 segundos durante uma janela de 20 segundos. Solo recebe uma reanimação por expedição.

## 5. Mundo e campanha

A cidade de Vigília se mantém acima da maré porque seis sinos sustentam suas fundações. A cada toque uma lembrança dos antigos habitantes desaparece. Iara quer refundir os sinos. O Arquivista quer preservar as vozes presas no bronze. As memórias recolhidas nas rotas opcionais liberam uma terceira solução.

| Região | Níveis sugeridos | Caçada e mudança após o toque | Chefe e recurso |
|---|---|---|---|
| Várzea das Correntes | 1–15 | Afogados e cães de lodo. A água revela a ponte | Guardião da Eclusa, bronze |
| Pomar de Ossos | 16–30 | Mariposas e espantalhos. Raízes viram passarelas | Viúva do Enxerto, fibra |
| Salinas do Espelho | 31–50 | Lanceiros de sal. Reflexos revelam o alvo real | Gêmeos de Cal, cristal |
| Fornos Peregrinos | 51–70 | Autômatos e fundidores. Trilhos mudam de direção | Trem de Carne, núcleo |
| Catedral Invertida | 71–90 | Sentinelas aladas. Pontes suspensas descem | Prior sem Rosto, pena |
| Mar Suspenso | 91–100 | Ecos das cinco regiões. Correntes abrem o fundo do mar | Arquivista, memória |

Cada região prevê três contratos, duas missões narrativas e um chefe. A campanha principal exige uma vitória em risco 1 por região. Recuperar as seis memórias opcionais permite libertar as vozes sem destruir Vigília. As três decisões finais alteram a praça e o epílogo, mantendo as regiões acessíveis.

### Encontro de referência • Guardião da Eclusa

Arena circular com três pilares e duas válvulas. Acima de 65% de vida, o Guardião arrasta a âncora em semicírculo. A corrente esticada indica o lado seguro. De 65% a 30%, a água sobe a cada 25 segundos. Uma válvula reduz o nível e expõe as costas por 5 segundos. Ambas são alcançáveis por uma pessoa. Abaixo de 30%, cada golpe quebra um pilar. Em risco 3, surge uma sombra que repete o último golpe após 1,5 segundo. A sombra usa contorno tracejado.

Vitória concede bronze, uma peça pessoal e o molde da primeira arma de classe. Morrer e tentar de novo restaura pilares e válvulas. Meta de duração solo entre 90 e 150 segundos com equipamento comum adequado.

## 6. Progressão e equipamento

- Níveis 1 a 100. Cada avanço concede três pontos livres entre força, destreza, espírito e vigor. Ferrante usa força, Batedor usa destreza e as demais classes usam espírito. Vigor concede 8 de vida por ponto. Redistribuição gratuita na praça até o nível 30 e depois por 500 moedas.
- XP até o próximo nível = 100 + 25 × nível + 5 × nível². No nível 1 são 130 XP. Um inimigo equivalente rende cerca de 5% da barra no início e 1% a partir do nível 60. Testar a curva mirando 25 a 40 horas até o nível 100 com contratos.
- No nível 50, construir asas com 12 fibras, 8 cristais e 2.000 moedas. Elas permitem planar entre plataformas sinalizadas e personalizar penas, membranas e armação. Toda rota obrigatória tem alternativa terrestre.
- No nível 100, a Reforja opcional volta ao nível 1, conserva coleção, equipamentos e atalhos, reinicia pontos e mantém requisitos de uso. Entregar arma inicial antes de desequipar peças avançadas. Cada uma das cinco primeiras Reforjas abre uma opção de talento. Apenas uma fica ativa. Repetições posteriores concedem aparências.
- Caçada final em expedições com modificadores semanais locais, recordes pessoais e versões alternativas de chefes. Exemplo de modificador, Maré Seca, transforma poças em cristais explosivos que também atingem monstros.

**Inventário.** 48 espaços e baú de 120 por perfil. Arma, mão secundária, elmo, peito, luvas, pernas, botas, dois anéis, amuleto e asas. Comparação lado a lado, bloqueio contra venda e filtros por classe, conjunto e raridade. Recompensa de chefe sem espaço vai para a caixa de retirada persistente.

**Saque pessoal.** Cada chefe sorteia uma peça por participante elegível. Pesos iniciais de 55% incomum, 32% rara, 11% épica e 2% relíquia. Após nove vitórias seguidas sem épico ou superior, a décima garante ao menos épico. Cada vitória também rende um selo. Oito selos do mesmo chefe compram uma peça específica de seu conjunto. O contador e os selos pertencem ao personagem.

**Exemplo de conjunto.** Duas peças de Cobre Afogado reduzem a recarga de esquiva em 0,3 s. Quatro criam uma onda após esquiva perfeita, limitada a uma vez a cada 6 s. Seis permitem escolher entre onda de cura e de impacto. O cobre ganha pátina e inscrições à medida que o conjunto se completa.

**Forja.** Cada grau aumenta em 4% o atributo base da peça, de forma aditiva. +1 a +3 garantidos, +4 a +6 com 75%, +7 a +9 com 50%, +10 a +12 com 30%. Custo por tentativa de 100 × grau desejado em moedas e um fragmento por faixa de três graus, começando em um. Falha consome materiais, preserva a peça e acrescenta 15 pontos percentuais à próxima tentativa da mesma peça até 100%. Sucesso zera o bônus. Mostrar custo, chance e ganho antes de confirmar. +3 acende inscrições, +6 altera bordas, +9 adiciona partículas e +12 muda a silhueta.

**Economia inicial.** Contrato curto rende 150 moedas, chefe inicial 300, poção custa 30. Primeiro reforço custa 100 e usa o fragmento do primeiro toque. Desmontagem devolve matéria-prima, nunca o custo integral. Sem loja de dinheiro real ou leilão global.

## 7. Sensação de comunidade

A praça abriga caravanas, artesãos e aventureiros controlados pelo jogo, identificados como NPCs. Dois podem ser recrutados para preencher vagas. Ao entrar um amigo, o acompanhante dá lugar a ele no próximo altar. NPCs não recebem saque, não contam para a escala de vida e causam 30% do dano médio de um herói equivalente.

A cada 30 minutos de jogo ativo, uma caravana tenta atravessar a região atual. Defender três carroças libera uma banca de pigmentos. Salvar uma já concede materiais. A cada terceira caravana chega uma invasão ao portão. O relógio da sala é o do anfitrião. Não há perda por ficar desconectado.

## 8. Solo e P2P sob demanda

**Menu inicial** — Continuar solo, criar personagem, entrar por convite e restaurar backup. Dentro de Vigília, abrir Grupo → Hospedar. O mesmo personagem transita entre os modos. A sessão é privada, com um anfitrião e até três convidados. Sem conta obrigatória.

1. O anfitrião salva a campanha e gera uma oferta WebRTC individual para cada vaga. A interface espera a coleta de candidatos ICE antes de liberar o texto para copiar.
2. O amigo cola a oferta em Entrar por convite e devolve o texto de resposta pelo canal de conversa escolhido. O anfitrião cola essa resposta e aceita o visitante. Cada convite vale para uma conexão e expira na interface após cinco minutos.
3. Verificar versão, conteúdo e vaga antes de carregar o mapa. Exibir região, nível recomendado e latência. Personagens acima da faixa podem ativar sincronização temporária de poder para ajudar iniciantes.
4. O grupo joga na campanha do anfitrião. Convidados mantêm XP, itens e crédito de missões cujos pré-requisitos já cumpriram. Decisões narrativas e alterações de cenário pertencem ao dono do mundo.
5. Sair pelo altar registra o bônus e retorna ao próprio mundo. Ao fechar normalmente a sala, aguardar confirmações de gravação e avisar quem ainda tem bônus pendente.

**Limite da conexão direta.** GitHub Pages entrega o cliente estático. O navegador do anfitrião executa a partida. A troca manual substitui um serviço de convites. Pode-se configurar STUN externo para descobrir rotas públicas. Em redes restritivas, a conexão direta pode falhar e exigir um retransmissor TURN. A primeira versão não depende de TURN e não garante conexão entre todas as redes. Após 30 segundos sem conexão, oferecer nova tentativa, inversão de anfitrião ou retorno ao solo. Convites devem ser compartilhados em privado, pois podem conter informações de rede.

**Simulação.** Topologia em estrela. Convidados enviam comandos de movimento e ações. Anfitrião resolve colisões, IA, alcance, recargas, dano e recompensas. Simular a 30 passos por segundo e enviar atualizações de entidades próximas 10 a 15 vezes por segundo. Usar canal sem garantia de entrega para posições com sequência e canal confiável ordenado para inventário, objetivos e recompensas. Interpolar aliados e reconciliar a previsão local com a posição confirmada.

**Quedas.** Reservar a vaga por 90 segundos e permitir reconexão com novo convite associado à vaga. Reenviar estado completo e recibos pendentes. Se o anfitrião cair, encerrar a sala após 30 segundos sem resposta e voltar ao último ponto seguro local. Preservar ganhos confirmados. Bônus ainda não extraído pode ser perdido. Sem migração automática de anfitrião na primeira versão.

**Confiança.** Partidas entre amigos. Validar formato, tamanho, sequência e frequência de comandos. Não aceitar scripts, URLs de recursos ou alterações arbitrárias de atributos vindas da rede. Saves editáveis e anfitriões modificados impedem competição confiável. Sem troca direta de itens, ranking público ou PvP valendo equipamento nesta fase.

## 9. Salvamento e futura infraestrutura

IndexedDB com três personagens por perfil. Separar personagem, mundo, baú, configurações e recibos. Salvar ao ganhar item, concluir missão, forjar, trocar de área e a cada 30 segundos. Manter duas gerações anteriores. Cada recompensa usa identificador composto de sessão, encontro, personagem e sequência. Gravar recibo e ganho na mesma transação antes de confirmar ao anfitrião. Repetir o recibo não duplica prêmio.

Exportar e importar JSON versionado com prévia de nome, nível e data. Validar limites e criar cópia antes de migrar. Se o armazenamento falhar, avisar imediatamente e oferecer exportação. Trocar de dispositivo ou limpar os dados do site pode deixar o progresso indisponível. O repositório não recebe saves pessoais.

Separar regras de jogo, renderização, transporte e persistência. Solo usa chamadas locais. P2P usa o mesmo simulador no anfitrião. Uma etapa futura pode adicionar sinalização para convites curtos e TURN. Só depois migrar a autoridade para servidor dedicado com contas, banco de dados e mundo persistente. Manter personagens locais em modalidade livre e iniciar uma economia competitiva separada com personagens verificados.

## 10. Apresentação e controles

Câmera ortográfica elevada, rotação em passos de 90 graus e zoom com três distâncias. Ocultar telhados e suavizar paredes que cubram o herói. Bronze quente identifica áreas seguras, verde mineral indica a maré e branco recortado marca ataques perigosos. Cada classe precisa ser distinguível pela silhueta sem partículas.

| Ação | PC | Celular em paisagem |
|---|---|---|
| Mover | Clique no chão ou WASD | Analógico esquerdo |
| Atacar e mirar | Clique no alvo e cursor | Botão com seleção por arrasto |
| Técnicas e máxima | 1 a 4 e R | Leque de botões à direita |
| Esquiva e poção | Espaço e Q | Dois botões junto ao ataque |
| Interagir | E | Botão contextual |

Vida e recurso no rodapé, grupo à esquerda, minimapa e contrato recolhível à direita. Indicador central dos toques só aparece ao mudar o risco. Destacar o botão de extração com o número de fragmentos em jogo. Oferecer texto ampliado, redução de flashes, vibração opcional e símbolos independentes de cor. O sino vibra visualmente para avisar jogadores sem áudio.

## 11. Tecnologia e desempenho

Three.js, TypeScript e Vite. Gerar arquivos estáticos com caminhos relativos para o subdiretório do projeto. Publicar a pasta de saída por GitHub Actions após testes. Manter dependências e recursos essenciais no próprio pacote. Cache offline opcional após primeira visita completa, com atualização adiada até sair da partida.

- Carregar primeiro praça, herói escolhido e Várzea. Buscar regiões adjacentes em segundo plano. Meta inicial de até 15 MiB transferidos antes de controlar o herói.
- GLB com animações compartilhadas por esqueleto, texturas KTX2 quando suportadas e WebP como alternativa. Reutilizar materiais de metal, couro, pedra e madeira. Agrupar objetos repetidos por setor para preservar o descarte de áreas invisíveis.
- Perfil leve com sombras projetadas simples, partículas limitadas e resolução dinâmica. Priorizar avisos de ataque sobre brilhos cosméticos. Reduzir animação de NPCs distantes sem alterar a simulação do combate.
- Metas a medir em cena com quatro heróis e 30 inimigos, durante 10 minutos. GTX 1050 a 1080p mirando 60 FPS e Android intermediário a 720p mirando 30 FPS. Registrar tempos de quadro, memória, chamadas de desenho e tráfego do anfitrião. Orçamento inicial de 150 chamadas no perfil leve.

## 12. Plano de produção

| CP | Entrega | Critério de aceite |
|---|---|---|
| 01 | Praça, Ferrante, câmera, controles e publicação de teste | Abrir pelo subdiretório do Pages em PC e Android sem recursos ausentes |
| 02 | Várzea, combate, equipamentos e save | Matar, equipar, recarregar e recuperar o mesmo personagem |
| 03 | Prova P2P para dois dispositivos | Abrir sala a partir do solo, derrotar um inimigo juntos e voltar ao solo com saque |
| 04 | Sino, Guardião, forja e extração | Completar os primeiros 15 minutos e testar derrota com bônus pendente |
| 05 | Quatro pessoas e reconexão | Simular queda durante o saque sem duplicar recibos confirmados |
| 06 | Outras três classes, Pomar e especializações | Vencer os dois chefes com cada classe solo |
| 07 | Salinas, asas, conjuntos e contratos | Fabricar asas e confirmar acesso terrestre aos objetivos |
| 08 | Fornos, Catedral e Mar Suspenso | Concluir campanha e verificar os três finais em saves separados |
| 09 | Reforja, caravanas e expedições finais | Recomeçar sem perder coleção nem ficar sem arma |
| 10 | Otimização e lançamento | Medir metas, testar importação de save antigo e validar versão publicada |

**Primeira versão jogável para amigos:** CP04. Uma região completa, uma classe e dois jogadores. Validar a diversão dessa sessão antes de produzir as outras cinco regiões.

**Testes indispensáveis.** Repetir convite expirado, misturar versões, entrar com inventário cheio, fechar a aba durante a forja, reenviar o mesmo prêmio, derrubar o anfitrião durante o chefe e testar duas redes diferentes incluindo internet móvel. Em conexão inviável, a campanha solo deve continuar acessível sem perda do save.

## 13. CP04 • O nome que a maré levou

**Objetivo da sessão.** O jogador deve conseguir explicar o que o sino abriu, o que arriscou e de quem era a voz que ouviu. A primeira sessão termina na bancada de Iara com uma arma marcada pelo jogador. A segunda começa com a decisão de voltar pela memória que ficou na eclusa.

### 13.1 O que já existe

Leitura de [game.js na revisão CP03](https://github.com/jogoiarexx-blip/Sinos-do-Abismo/blob/3c3acc2d42fdbe415100d36fc1742852a30462c1/game.js) e de [index.html](https://github.com/jogoiarexx-blip/Sinos-do-Abismo/blob/3c3acc2d42fdbe415100d36fc1742852a30462c1/index.html). A tabela registra o comportamento do código. A validação em aparelhos continua pendente.

| Marco | Jogável no código | Diferença para a visão completa |
|---|---|---|
| CP01 | Ferrante, três afogados, retorno ao sino, Espada do Sino +1 e abertura da segunda travessia | Ainda falta mostrar a água descendo e o custo do toque |
| CP02 | Dois cães, dois lanceiros e Capitão da Eclusa. A quinta baixa libera a Lâmina da Eclusa na mochila | A caçada termina aqui. O Capitão é o último inimigo da estrada. O Guardião será o chefe da arena |
| CP03 | Dois jogadores em sala privada enfrentam três sentinelas. Cada baixa concede 30 XP e 25 moedas a cada um | A dupla usa dano fixo de 25 e cura de 40 a cada 8 s. A campanha solo mantém seus objetivos próprios |

**Regras que continuam em CP04.** Ferrante começa com 100 PV e três poções de 45 PV. A poção custa 30 moedas. Os níveis 2, 3 e 4 começam em 130, 250 e 430 XP acumulados. O ataque básico acerta o inimigo mais próximo a menos de 2,75 unidades a cada 0,42 s. Dano solo igual ao ataque da arma mais dois por nível acima do primeiro. Conservar esses valores até testar a progressão longa da seção 6.

**Controles de transição.** Manter WASD ou clique, Espaço para atacar, R para girar, I para mochila, Q para curar e E para interagir. Usar Shift para esquivar e um botão ao lado do ataque no toque. O botão Sino passa a mostrar a ação disponível, como “Soltar Iara”, “Girar válvula” ou “Extrair 1”. Prioridade para a válvula durante combate. Não abrir diálogo ao manter E pressionado.

### 13.2 Primeira sessão de Ferrante

| Tempo alvo | Cena e ação | Mudança que o jogador percebe |
|---|---|---|
| 0–2 min | Sair da praça seguindo a faixa de bronze até a ponte. Ouvir três pancadas de martelo | Iara responde de dentro de uma gaiola presa ao guincho. Sem áudio, o cadeado pulsa três vezes |
| 2–4 min | Derrubar os três afogados e soltar Iara no guincho | Ela entrega a Espada do Sino +1 com um encaixe. O marcador volta à praça |
| 4–6 min | Escolher uma runa e confirmar o primeiro toque | A água desce sob a segunda ponte. A inscrição “Nilo” desaparece da placa da oficina. Iara olha para o segundo avental |
| 6–9 min | Atravessar a Várzea e vencer os cinco inimigos em qualquer ordem | O guincho do Capitão abre a comporta após a quinta baixa. Mostrar comparação do sabre e da Lâmina com a arma atual |
| 9–12 min | Entrar na arena, usar uma válvula e derrotar o Guardião | A âncora cai. O altar acende e a interface separa o bronze salvo do fragmento pendente |
| 12–15 min | Extrair, falar com Iara e reforçar a Lâmina | Uma marca de martelo surge no metal. A bancada oferece o contrato de retorno “O segundo avental” |

**Diálogo na praça.** Antes do toque, Iara diz “Se o Nilo perguntar, fui eu que quebrei o cadeado.” Depois, ela pergunta “Por que eu fiz duas luvas de mão direita?” A placa perde o nome apenas uma vez. Repetir a caçada conserva a mudança.

**Runas de teste.** Impacto faz o terceiro acerto no mesmo alvo interromper um golpe comum, com recarga de 6 s. Contra o Guardião, esse acerto causa 10 de dano adicional e nunca interrompe uma fase. Recuperação devolve 4 PV a cada três acertos, no máximo uma vez a cada 6 s. Troca gratuita na oficina. A runa acompanha a arma equipada. Zerar a contagem ao trocar de alvo ou arma.

### 13.3 A escolha do sino

O primeiro toque da história abre a ponte permanentemente e inicia risco 1. Mostrar antes da confirmação “A água vai baixar. Uma lembrança será apagada. Você pode ganhar 1 fragmento ao voltar.” Cancelar mantém o objetivo e deixa a praça acessível. A partir daí, separar a abertura da ponte do risco temporário de cada saída.

| Situação | Ação disponível | Resultado |
|---|---|---|
| Risco 0 após a abertura | Explorar a estrada e treinar na válvula da entrada | Ponte aberta, arena fechada, sem bônus. O altar da entrada permite iniciar risco 1 sem voltar à praça |
| Risco 1 antes da vitória | Recuar pelo altar ou enfrentar o Guardião | Recuar preserva a estrada limpa. Reentrar restaura arena e chefe |
| Vitória em risco 1 | Extrair ou seguir pela galeria lateral | Vitória, bronze e peça já salvos. Um fragmento fica pendente até a extração |
| Galeria | Cruzar dois jatos alternados e recolher a memória ou voltar ao altar | Cada jato avisa por 1 s e causa 20 de dano uma vez por passagem da onda. Uma faixa seca entre os jatos permite esperar |
| Extração | Confirmar no altar | Creditar o fragmento uma única vez e voltar à bancada. A próxima saída começa em risco 0 |
| Derrota total ou abandono confirmado | Voltar à praça | Remover apenas o fragmento pendente. Oferecer nova caçada sem repetir o resgate |

Em CP04 o risco máximo é 1. Ocultar os outros toques até existirem as rotas da seção 3. A primeira vitória em risco 1 conclui a região mesmo se o jogador cair na galeria. Cada nova caçada gera outro encontro com o Guardião. A estrada continua limpa e os cinco prêmios originais permanecem únicos.

**O segundo avental.** A memória é uma gravação no bronze de Nilo ensinando a filha a bater o martelo. Ao recolhê-la, registrar imediatamente 1/6 no arquivo pessoal. Na oficina, Iara volta a pendurar o avental e diz “Eu conheço esse ritmo.” Entregar o contrato uma vez por personagem por 150 moedas. Quem trouxe a memória na primeira saída pode entregá-la imediatamente. Quem a perdeu de vista recebe a pista “Procure a passagem atrás da âncora caída”.

### 13.4 Guardião da Eclusa

Prolongar a rota além da comporta, sem colocar o chefe sobre o ponto do Capitão. A entrada fica ao sul, as válvulas a oeste e leste e a galeria ao norte. Três pilares formam um triângulo ao redor do centro. Orientar a câmera para a entrada ao chegar e manter a rotação livre. O contorno de uma válvula deve atravessar o pilar que a encobrir.

| Vida | Aviso e ataque | Resposta e oportunidade |
|---|---|---|
| Acima de 65% | Corrente estica por 1,2 s e um arco hachurado cobre meia arena. Varredura de 22 PV | Cruzar para o lado sem hachura ou esquivar. A âncora prende por 2 s |
| De 65% a 30% | Marcas nas paredes anunciam a subida a cada 25 s. Água alta causa 5 PV a cada 2 s | Qualquer válvula baixa a água com uma interação de 0,6 s e expõe as costas por 5 s. Golpes por trás causam 25% a mais |
| Abaixo de 30% | Drenar a arena. Uma linha por 1 s anuncia uma investida de 28 PV que destrói o primeiro pilar atingido | Atrair a investida para um pilar e atacar durante 3 s. Sem pilares, a parede interrompe a carga por 1,5 s |

Danos da tabela antes da defesa, exceto água, que ignora armadura. Aplicar uma única colisão por golpe e por herói. Manter as válvulas disponíveis enquanto houver água alta. A primeira ativação válida encerra o ciclo, inclusive se dois jogadores interagirem juntos. Cada transição cancela o ataque anterior. Esquiva percorre 2,2 unidades na direção de movimento, respeita paredes e usa os tempos da seção 4. Sem direção, recuar em relação ao chefe.

**Calibração inicial.** Com Lâmina de 44 e nível 4, cada golpe causa 50. Para 6.000 PV são 120 golpes, cerca de 50 s atacando sem pausa. Com 45% do tempo em alcance, estimam-se 112 s antes de runas e vulnerabilidades. Em dupla, usar 9.900 PV com os dois equipamentos de campanha ativos. O dano fixo da defesa da ponte fica restrito àquela atividade. Medir a duração com o Sabre e a Lâmina separadamente. Se a mediana passar de 150 s, verificar primeiro o tempo gasto perseguindo o chefe.

**Retorno.** Uma reanimação solo por saída, com 50 PV e 2 s de proteção. Na dupla, usar a janela da seção 4. Sem sobreviventes, encerrar a saída. Restaurar pilares, água e válvulas na nova tentativa. Uma dica cita a causa da queda, por exemplo “Quando a corrente esticar, atravesse para o lado sem marcas”.

### 13.5 Economia e continuidade

| Marco solo sem compras | XP acumulado | Moedas acumuladas | Ganho permanente |
|---|---:|---:|---|
| Três afogados | 90 | 75 | Acesso ao guincho |
| Resgate e primeiro toque | 130 | 175 | Espada do Sino +1 e segunda ponte |
| Cinco baixas na Várzea | 430 | 375 | Lâmina da Eclusa e acesso à arena |
| Primeira vitória | 430 | 675 | 1 bronze, molde e uma peça pessoal |
| Extração e reforço da Lâmina | 430 | 575 | Lâmina da Eclusa +1 com 46 de ataque |

O primeiro reforço custa 100 moedas e 1 fragmento extraído. Arredondar 44 × 1,04 para o inteiro mais próximo. O ataque base da Espada do Sino é 24. Com o arredondamento, chega aos 25 atuais. A Espada do Sino +1 já está reforçada e fica fora do tutorial. Exibir a Lâmina na bancada mesmo se estiver guardada. Mostrar “44 → 46 ATQ · 100%” antes de consumir materiais. Em CP04 limitar a forja ao primeiro grau. Se faltar dinheiro, permitir repetir o chefe pelas 300 moedas. Se faltar fragmento, indicar o altar e explicar a extração. O total de XP da tabela vale para a rota solo descrita. Conservar todo XP extra da dupla.

**Continuidade do CP03.** Ler `sinos-abismo.cp01` e preservar o original antes de gravar a nova versão. Manter baixas, compras, poções, arma, armadura e ganhos da dupla. Para uma partida com três afogados e sino apagado, apontar o guincho. Com `win` verdadeiro, considerar Iara salva e oferecer a runa na oficina sem pagar novamente pelo toque. Com cinco índices distintos válidos em `fallen`, iniciar na praça com o atalho à arena liberado e o Guardião ainda vivo. Nunca deduzir a vitória do chefe a partir da morte do Capitão.

**Gravação.** Distinguir os registros de vitória, extração e reforço. A vitória registra o prêmio pessoal e o bônus pendente. A extração converte o pendente em saldo. O reforço debita o custo e altera o item na mesma transação. Reabrir após uma interrupção recupera o último estado confirmado. Se a vitória foi salva com bônus pendente, retomar no altar com a escolha disponível. Falha na gravação mantém a tela aberta com opção de tentar novamente. Não confirmar prêmio ao parceiro antes da gravação local.

**Dupla.** Conservar “A guarda da ponte” como atividade independente. Adicionar “Eclusa” quando o anfitrião já tiver liberado a arena. Exibir os requisitos antes de entrar. Um visitante sem a estrada completa pode ajudar e receber o saque pessoal. Registrar a conclusão da região, memória e contrato apenas para personagens elegíveis. Avisar o visitante antes da partida. Na galeria, cada um decide quando extrair. Se o anfitrião extrair antes, manter a sala aberta em modo espectador até o visitante sair ou cair.

### 13.6 Ordem de produção e aceite

| Etapa | Entrega | Verificação antes de avançar |
|---|---|---|
| CP04A | Migração, Iara, runas e maré | Abrir partidas novas, com 3/3 antes do toque, com 2/5 e com 5/5. Conferir objetivo, equipamento e saldo após duas recargas |
| CP04B | Esquiva, arena e Guardião solo | Forçar queda em cada fase. Vencer com uma única válvula acessível. Quebrar os três pilares e terminar a luta sem ficar preso |
| CP04C | Galeria, memória, extração e bancada | Cair na galeria com o fragmento pendente. Manter a peça, recuperar outro fragmento em nova saída e reforçar uma vez. Fechar a aba durante a confirmação e conferir saldo |
| CP04D | Expedição em dupla | Testar heróis com progressos diferentes, válvulas simultâneas, saída antecipada do anfitrião e entrega repetida do mesmo recibo. Verificar os dois perfis ao voltar ao solo |
| CP04E | Sessão completa no Pages | Jogar sem áudio e sem teclado no celular em paisagem. Repetir no PC. Verificar a leitura dos avisos, os botões contextuais e as metas da seção 11 |

**Teste de decisão.** Observar cinco estreantes sem explicar a galeria. Antes da escolha, perguntar “Se você morrer lá dentro, o que vai perder?” Registrar resposta, tempo até o primeiro toque, duração da luta, mortes por causa e tempo até o reforço. Meta inicial de quatro respostas corretas e quatro reforços sem ajuda. Se confundirem o saque salvo com o bônus, revisar o texto do altar antes de acrescentar o segundo toque.

## Referências técnicas

- [GitHub Pages — hospedagem estática](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [WebRTC — conexão entre pares, sinalização e ICE](https://webrtc.org/getting-started/peer-connections)
