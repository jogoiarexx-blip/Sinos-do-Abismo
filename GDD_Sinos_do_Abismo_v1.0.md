# Sinos do Abismo
**Documento de design de jogo • v1.0 • 17 de dezembro de 2026**

RPG de ação 3D isométrico de fantasia sombria para navegador. Campanha solo e cooperativo P2P opcional para 2 a 4 pessoas. Distribuição prevista pelo GitHub Pages. Nome provisório. Os valores abaixo são parâmetros para testes.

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

O convite fica disponível na praça desde o começo. Quem preferir jogar sozinho consegue concluir todas as missões. A primeira derrota oferece retorno imediato à ponte e uma dica sobre o golpe que matou o personagem.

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

**Economia inicial.** Contrato curto rende 150 moedas, chefe inicial 300, poção custa 15. Primeiro reforço custa 100 e usa o fragmento do primeiro toque. Desmontagem devolve matéria-prima, nunca o custo integral. Sem loja de dinheiro real ou leilão global.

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

## 13. Estado jogável da CP05

A CP04I já permite explorar a Praça do Bronze e a gruta, enfrentar inimigos que retornam e vender peças repetidas. A CP05 amplia as duas expedições cooperativas. A campanha e os itens continuam salvos no navegador de cada participante.

**Como reunir o grupo.** Todos devem atualizar o jogo antes de entrar. Em **Jogar em grupo**, o anfitrião escolhe a ponte ou a Eclusa e o total de pessoas, incluindo ele próprio. Cada convidado usa **Entrar com convite**, cola o código e devolve a resposta em privado. O anfitrião confirma cada resposta antes de convidar o próximo. Cada convite inicial vale cinco minutos. A CP06 inclui classe, especialização e amuleto no convite. Gere novos códigos para todos os jogadores.

| Participantes | Vida do Guardião | Convites individuais |
|---|---:|---:|
| 2 | 9.900 PV | 1 |
| 3 | 13.800 PV | 2 |
| 4 | 17.700 PV | 3 |

**Durante a partida.** O painel mostra a vida e o tempo de reanimação dos aliados por número de jogador. Na Eclusa, aproxime-se de quem caiu e use a interação durante a janela de 20 segundos. Fique por perto por três segundos. Cada pessoa escolhe quando extrair seu fragmento no altar.

**Quando alguém cai da conexão.** O combate pausa e o anfitrião reserva a vaga por até 90 segundos. O convidado deve manter a aba original e usar o novo convite da mesma vaga. Pode recarregar essa aba e voltar pelo menu de grupo. Sem resposta do anfitrião, o convidado volta ao solo após 30 segundos. O anfitrião pode liberar a vaga para o restante do grupo prosseguir. A vida inicial do chefe não diminui. A sala depende do anfitrião e ainda não aceita espectadores externos.

**Validação local.** No Chromium com WebRTC local, a interrupção entre gravar o saque e avisar o anfitrião foi recuperada sem repetir o prêmio. Quatro perfis extraíram um fragmento cada. Na entrada da arena em WebGL, o quadro observado na CP05 teve 45 chamadas de desenho e duas texturas, com materiais compartilhados. Ainda falta medir a sessão de dez minutos em hardware físico e testar redes diferentes.

## 14. CP06 · O sino sob a casca

**Classe e campanha.** Selecione o nome da classe no menu ou abra **Mochila → Classe e especialização** em Vigília. As quatro classes compartilham a campanha, o saque e o nível. Cada uma lembra a própria especialização. A troca é gratuita. As armas equipadas determinam o ataque mesmo quando a classe usa outro modelo visual.

Acertos enchem as quatro marcas da técnica. Pressione **F** ou toque no símbolo aceso. A técnica funciona na campanha solo e na Eclusa em grupo. A guarda da ponte continua uma atividade introdutória com equipamento padronizado. A distribuição individual de atributos e as demais técnicas do plano de longo prazo continuam pendentes.

| Classe | Técnica atual | Escolha a partir do nível 30 |
|---|---|---|
| Ferrante | Forja atinge adversários ao redor e protege por 1,4 s | Bastião estende a proteção para 3 s. Carrasco dobra o dano da descarga. |
| Tecelã de Sal | Cristal explode em um raio de 3 m no alvo | Geômetra amplia o raio para 5 m. Oráculo recupera 20 PV. |
| Batedor de Vidro | Flecha atravessa alvos em linha. Reposicionar-se 2 m concede mira extra | Vigia alcança 8 m com o disparo básico. Sabotador aumenta o dano da técnica em 50%. |
| Cantora de Cinzas | Pulso restaura 24 PV e converte o excedente pessoal em dano. Cura o grupo próximo na Eclusa | Custódia restaura 40 PV. Arauta dobra o dano direto. |

**Pomar de Ossos.** A região abre depois de limpar a Várzea, vencer o Guardião na campanha e extrair no altar. Gastar o fragmento na oficina mantém o acesso. O menu, o Atlas e a missão em Vigília oferecem a viagem. Por enquanto o Pomar é uma expedição solo.

1. Derrote uma mariposa e um espantalho na margem oeste. Toque o sino para formar a passarela de raízes. Esse atalho permanece na gravação.
2. Cruze a passarela e elimine quatro guardas da segunda ilha. Cada uma das seis primeiras baixas concede uma fibra e 45 moedas. A terceira libera o amuleto Trama de raiz, com +2 DEF.
3. Entre pelo arco de ossos. A Viúva do Enxerto tem 5.200 PV. Saia do círculo de raízes, procure o centro da coroa oca e desvie lateralmente da faixa de espinhos. Cada aviso dura 1,4 s. Após atacar, a Viúva recebe 45% a mais de dano por 1,6 s.
4. A vitória grava três fibras e 350 moedas. A primeira libera a Presa da Viúva, com +9 ATQ. Equipe um amuleto por vez na mochila. O chefe retorna após 15 minutos. Em caso de derrota, a passarela e os encontros concluídos são preservados.

**Ritmo desta versão.** O jogo soma ao XP acumulado o valor necessário para alcançar o nível 16 na entrada, mais dois níveis de referência por adversário único e o marco do nível 30 na primeira vitória. O valor vem do progresso salvo e não se acumula ao recarregar. A regra também vale para gravações antigas qualificadas. É uma curva provisória para a campanha atual.

**Verificação.** O teste de percurso parte de uma gravação anterior à Eclusa e usa os controles do jogo com relógio acelerado. As quatro classes venceram os dois chefes em 2D e 3D. O Pomar só cria os modelos na primeira visita e reaproveita as texturas de piso e sombra.

## 15. CP07 · Salinas do Espelho

**Entrada.** Após a vitória sobre a Viúva, abra **Atlas → Salinas** no menu ou **Mochila → Salinas** na praça. Gravações anteriores que já venceram a Viúva também liberam a viagem. Os contratos ficam visíveis na mochila durante a expedição. A forja e a troca de peças ficam em Vigília.

**Percurso solo.** Iara perdeu o reflexo. Siga o cristal até os lanceiros de cada ilha. Derrote a primeira dupla e alinhe o prisma ao norte. A ponte leva à segunda ilha, onde o prisma fica ao sul. Elimine os dois últimos lanceiros e entre pelo arco. A partida grava cada vitória e as duas pontes. As asas são opcionais em todas as travessias.

| Contrato | Recompensas únicas |
|---|---|
| Vencer os dois lanceiros da entrada | 150 moedas, 3 fibras, elmo e gorjal |
| Alinhar os dois prismas | 150 moedas, luvas e botas |
| Recuperar o reflexo de Iara ao vencer os Gêmeos | 150 moedas, cinto e manto |

Cada lanceiro também deixa 1 cristal e 55 moedas na primeira derrota. Cada vitória sobre os Gêmeos rende 2 cristais e 1.300 moedas. A primeira travessia completa rende 2.080 moedas, 8 cristais e as 3 fibras que complementam as 9 do Pomar. As recompensas dos contratos entram automaticamente. Reabrir a gravação mantém o mesmo saldo.

**Gêmeos de Cal.** Os dois dividem 6.200 PV. O alvo real tem um reflexo e um losango dourado. A ilusão não recebe ataques nem dano em área. Saia do círculo sob seus pés na primeira fase, dos dois círculos na segunda e da cruz que entra na rotação na terceira. Cada aviso dura 1,4 s. Após o golpe, o alvo real recebe 45% de dano adicional por 1,85 s. Ao fim dessa janela, o reflexo muda de corpo. A dupla volta após 15 minutos.

**Cobre Afogado.** O jogo equipa as novas peças sem substituir a armadura, o amuleto ou as peças de cobre que o jogador desequipou. Duas peças reduzem a recarga da esquiva de 3 s para 2,7 s. Com quatro peças, esquivar no instante do golpe gera uma onda de 160% do ataque em 4,5 m, no máximo uma vez a cada 6 s. Com seis, é possível escolher entre o impacto e uma cura de 18 PV. Os bônus se aplicam ao modo solo. A ponte e a Eclusa em grupo mantêm as regras da CP06.

**Forja e voo.** No nível 50, após vencer os Gêmeos, gaste 12 fibras, 8 cristais e 2.000 moedas uma vez. Escolha as cores das penas, membranas e armação na prévia. Nos círculos de bronze, pressione **E** ou toque em **Planar** para percorrer um vão em qualquer sentido. O equipamento e o custo são gravados juntos.

**Progressão provisória.** A primeira entrada estabelece o marco de nível 31. Cada lanceiro acrescenta dois níveis de referência e cada prisma acrescenta três. A primeira vitória sobre os Gêmeos estabelece o marco de nível 50. As vitórias seguintes concedem 400 XP. O XP de outras atividades permanece no cálculo.

**Verificação.** O percurso automatizado em `tests/cp07_browser.py` começa com uma gravação da CP06, atravessa a região a pé e retorna com asas. Verifica a troca do alvo, o crédito dos contratos, a forja, a recarga da partida e a estabilidade do cache em visitas repetidas. A cena só é construída na primeira viagem e reutiliza as texturas de piso e sombra.

## 16. CP08 · O último toque

Ao vencer os Gêmeos de Cal nas Salinas, use **Abrir Atlas** na praça ou **Atlas** no menu. O cartão dos Fornos passa a oferecer a primeira viagem. Cada vitória libera o cartão seguinte. As três rotas são solo e podem ser concluídas a pé. As asas continuam opcionais.

| Região | Travessia | Chefe | Como responder |
|---|---|---|---|
| Fornos Peregrinos · 51–70 | Gire os trilhos ao norte para desviar a composição | Trem de Carne · 6.500 PV | Saia da faixa da arrancada, afaste-se do vapor e volte ao centro no trilho duplo |
| Catedral Invertida · 71–90 | Avance ao norte e baixe a ponte a leste do coro | Prior sem Rosto · 7.300 PV | Alterne entre os espaços da cruz e das diagonais. No coro vazio, fique no círculo central |
| Mar Suspenso · 91–100 | Vença cinco ecos e solte as correntes que cobrem o leito | Arquivista · 8.700 PV | Reconheça os golpes dos outros sinos. No silêncio, procure o centro da arena |

**Sinos e combate.** Elimine os dois guardas da primeira ilha e interaja com o sino. O toque inicia o risco 1, restaura a vida e salva a travessia. Derrube os guardas restantes para abrir o arco. A barra do chefe indica a fase. Cada ataque tem aviso de 1,5 s com a área marcada no piso. Após o ataque, a vulnerabilidade de quase 2 s aumenta o dano em 45%. Cada tentativa oferece uma reanimação com 50 PV. Sair da arena reinicia o combate e preserva a rota.

**Progressão provisória.** A primeira visita, cada guarda e o sino aumentam o patamar de XP. O chefe completa a faixa da região. O XP anterior é preservado. Cada guarda rende 75 moedas uma vez. Há três contratos automáticos de 150 moedas em cada mapa, pela primeira dupla, pelo toque e pela primeira vitória. Cada chefe concede um fragmento, seu recurso regional e 900, 1.200 ou 1.800 moedas, respectivamente. Pode ser enfrentado de novo após 15 minutos. Contratos já pagos não se repetem.

**Diário.** Em **Atlas → Memórias**, consulte as pistas e releia as vozes encontradas. A primeira é a de Nilo na galeria da Eclusa antes da extração. As demais ficam em cristais verdes no Pomar, nas Salinas, nos Fornos, na Catedral e no Mar. Quem chegou à CP08 com uma gravação antiga pode voltar e recolher as que faltam.

**O destino de Vigília.** Após a vitória sobre o Arquivista, use a interação para voltar à praça. A escolha é permanente na gravação e exige confirmação. **Adiar** permite buscar as memórias e exportar o personagem pelo Atlas. Retome a decisão em **Atlas → O último toque**. Todos os mapas continuam acessíveis e o epílogo pode ser relido.

| Escolha | Condição | Mudança na praça |
|---|---|---|
| Refundir o bronze | Vencer o Arquivista | Brasas e placas de bronze junto ao sino |
| Guardar as vozes | Vencer o Arquivista | Anéis azuis e sentinelas de pedra |
| Libertar as seis vozes | Vencer o Arquivista e reunir as seis memórias | Seis grupos de cristais verdes ao redor do sino |

**Verificação.** O teste de navegador da CP08 parte de gravações independentes da CP07 e percorre os três mapas com as quatro classes. Verifica os finais, a recuperação de memórias após adiar, a recarga e a estabilidade dos recursos ao repetir viagens. O teste de regras cobre importação, progressão, pagamento e intervalo de revanche. Cada cenário é montado na primeira visita e reutiliza piso, sombra e água. O ensaio em Chromium com WebGL por software a 844 × 390 manteve duas texturas nas arenas. As medições de FPS em aparelhos físicos seguem pendentes.

## 17. CP09 · Legado de Vigília

Em **Atlas → Legado de Vigília**, consulte as três atividades no menu ou em **Mochila → Atlas**. Para iniciar uma viagem, mudar de talento ou confirmar a Reforja, use o menu ou volte à praça. A CP09 oferece essas atividades no modo solo. As salas cooperativas continuam disponíveis na ponte e na Eclusa.

### Reforja

No nível 100, Iara oferece um novo ciclo. **Preparar Reforja** mostra as consequências. **Cancelar** mantém o personagem intacto. Antes de confirmar, é possível guardar uma cópia pelo botão **Exportar personagem** no Atlas.

A confirmação equipa a Espada de Vigília e guarda a armadura. Uma única gravação registra a arma inicial, o nível 1 e a reinicialização dos pontos e das especializações. O jogador conserva a classe, a coleção de equipamentos, o amuleto, as moedas, os materiais, os atalhos, as memórias, os recordes e o final escolhido. A especialização volta a ficar disponível no nível 30 e as asas guardadas voltam a funcionar no 50. A Reforja preserva o mundo explorado. O comando de apagar o progresso continua separado.

O novo ciclo considera apenas conquistas posteriores à última Reforja. Uma expedição final rende dez níveis, cada chefe de campanha rende cinco, cada carroça entregue rende um e repelir a invasão rende mais três. A caçada de inimigos que retornam também dá progresso. O limite permanece em 100. Esses valores são provisórios para avaliar o ritmo da repetição.

| Reforja | Talento solo | Efeito |
|---|---|---|
| 1 | Brasa | +5 ATQ |
| 2 | Passo leve | −0,4 s na recarga da esquiva |
| 3 | Bálsamo | +20 PV por poção |
| 4 | Guarda | +2 DEF |
| 5 | Ressonância | +25% no multiplicador de dano das técnicas |

Somente um talento pode ficar ativo. A troca é gratuita. A sexta, a sétima e a oitava Reforjas liberam as cores Aurora, Lua de gelo e Flor de sal.

### Caravana da Estrada do Bronze

A primeira viagem fica pronta imediatamente. As próximas exigem 30 minutos de jogo solo ativo. O relógio para nos menus, na escolta, com extração pendente ou com a aba oculta. A caravana espera o jogador escolher a partida. Nesta etapa, a escolta usa uma estrada própria junto ao portão de Vigília. A travessia na região atual e o relógio compartilhado da sala permanecem previstos para o cooperativo.

A carga viaja em três carroças com cinco pontos de resistência cada. Nas duas emboscadas, acompanhe as barras verdes e elimine os saqueadores antes do golpe sinalizado. A cada terceira viagem há uma onda extra contra o portão. Voltar antes de concluir permite tentar de novo sem prêmio. Perder toda a carga encerra a viagem e inicia a espera da próxima.

Cada carroça entregue concede 100 moedas e um fragmento. Repelir a invasão com pelo menos uma entrega rende mais 300 moedas. Entregar as três na mesma viagem abre a banca de pigmentos. As cores Cobre vivo, Lagoa e Ametista alteram o círculo sob o herói.

### Expedições finais

Vencer o Arquivista abre os ecos **Trem das Cinzas**, **Prior do Eclipse** e **Arquivista da Maré**. A atividade já pode ser iniciada antes da decisão do epílogo. As variantes reutilizam as arenas e os modelos dos chefes. Cada vitória rende dois fragmentos e 450 moedas. Os tempos de revanche e os contratos da campanha permanecem independentes.

A cada segunda-feira, à meia-noite local, a regra passa para a próxima da lista. A regra de uma luta em andamento permanece até a saída. O cronômetro considera o tempo de simulação em combate e pausa com os diálogos. O Atlas exibe o menor tempo de cada chefe para a regra da semana.

| Regra | Como jogar |
|---|---|
| Maré seca | Afaste-se do cristal marcado sob o personagem. Se o chefe estiver no raio, a explosão retira até 420 PV dele. |
| Ressaca | Volte ao centro quando a borda da arena ficar vermelha. |
| Reflexo | Evite sua posição marcada e o círculo oposto. |

### Validação

Os testes de regras simulam oito Reforjas consecutivas e verificam os talentos, as cores, os limites de uso, a economia e a importação. Os percursos de navegador cobrem um perfil novo, uma gravação da CP08, cancelamento, nova equipagem, perda da carga, invasão, três regras semanais e recarga. Na amostra local de Chromium com WebGL por software a 844 × 390, foram observadas duas texturas e até 58 chamadas de desenho na escolta e 45 nos ecos. A CP10 ainda precisa medir o desempenho sustentado em hardware físico.

## 18. CP10 · Desempenho e recuperação

### Usar o medidor

Em **Ajustes**, ative **Mostrar desempenho**. O número na HUD é a média recente de quadros por segundo. A linha ao lado mostra as últimas 16 leituras, de 0 a 60 FPS, com uma marca em 30 FPS. A resolução indicada é a do desenho interno. O texto e os controles continuam na resolução da tela.

Em uma partida, pressione **P** ou toque na barra de vida para abrir **Ajustes**. O painel mostra a média da partida, o tempo de quadro no percentil 95 e os picos de chamadas de desenho e de texturas. Um P95 de 25 ms indica que 95% dos quadros levaram até cerca de 25 ms. O histograma ocupa cerca de 4 KiB, com intervalos de 1 ms e limite de 1.000 ms. O maior tempo de quadro fica registrado sem esse limite. No modo 2D os contadores de WebGL ficam em branco.

A medição ignora a aba oculta e as pausas do modo solo. A sessão em grupo continua durante os ajustes e o painel informa a latência dos parceiros e o tráfego médio de mensagens recebidas e enviadas. O contador separa solo, anfitrião e convidado. Trocar o perfil gráfico inicia outra medição.

Use **Zerar medição** para isolar uma área e **Baixar relatório** para guardar os números no aparelho. O JSON contém a versão, o perfil, a resolução mais recente e os dados agregados de desempenho. A medição não envia dados a um servidor e não inclui gravações, convites ou identificadores da sala.

### Recuperar progresso

No menu inicial, abra **Atlas → Recuperar uma gravação deste navegador**. A lista aparece quando há uma cópia válida diferente do arquivo atual. Confira classe, nível, XP, fragmentos e Reforjas antes de confirmar. A primeira alteração de uma sessão com progresso salvo preserva a gravação de entrada. Começar um novo jogo ou restaurar uma campanha também guarda o estado anterior. Há duas posições para essas cópias locais e a cópia do formato antigo permanece disponível, quando existir.

**Exportar personagem** continua sendo a forma de levar a campanha a outro aparelho ou de protegê-la antes de limpar o navegador. A restauração aceita o formato da CP01 e os arquivos atuais. JSONs sem os campos da campanha, incluindo relatórios de desempenho, são recusados. Outra aba que gravou progresso impede a substituição da campanha. Se o arquivo principal estiver corrompido, o Atlas permite exportá-lo antes de recuperar uma cópia válida.

### Medidas de referência

A CP10 agrupa as sombras dos atores visíveis, reaproveita a textura existente e descarta instâncias fora da câmera nos lotes maiores da estrada. As matrizes da rua são calculadas na montagem. O descarte respeita as cores originais e só é refeito quando a visão muda. O descarte visual preserva as regras de combate, colisão e recompensa.

Comparação em Chromium com WebGL por software, janela de 1280 × 720, perfil leve e enquadramento fixo. A cena da ponte contém quatro heróis e 30 inimigos. Cada contagem corresponde ao mesmo quadro de referência nas duas versões.

| Cena e medida | CP09 | CP10 |
|---|---:|---:|
| Praça inicial, chamadas | 54 | 52 |
| Praça inicial, triângulos | 37.172 | 26.794 |
| Ponte, chamadas | 82 | 46 |
| Ponte, triângulos | 67.976 | 55.932 |
| Ponte, texturas | 2 | 2 |

O pacote inicial de HTML e scripts locais tem cerca de 1,03 MiB sem compressão. O teste automatizado verifica o limite de 15 MiB. A medição de uma sala local com quatro perfis em 2D indicou aproximadamente 16,4 kB/s de mensagens no anfitrião durante os primeiros três segundos de atividade. O número exclui os cabeçalhos do transporte e depende dos eventos da sala.

**Ensaio de carga.** O teste longo usou a cena otimizada antes da inclusão do painel de desempenho. Parte da execução coincidiu com outras suítes no mesmo ambiente. As duas medições curtas verificaram o jogo completo, com o painel disponível. Todas usaram renderização por software no Chromium.

| Janela e perfil | Duração | Resolução interna ao final | FPS médio | P95 | Máx. chamadas | Máx. texturas |
|---|---:|---:|---:|---:|---:|---:|
| 1280 × 720, leve | 10 min | 832 × 468 | 14,8 | 116,7 ms | 46 | 2 |
| 1280 × 720, leve | 20 s | 832 × 468 | 17,3 | 83,3 ms | 46 | 2 |
| 1920 × 1080, alto | 20 s | 1920 × 1080 | 6,9 | 166,7 ms | 46 | 2 |

O ensaio longo completou 8.876 quadros. A memória ocupada pelo JavaScript passou de 11,0 MiB para 10,1 MiB, com pico de 17,8 MiB. Esses valores excluem a memória gráfica. O perfil leve respeitou o orçamento de 150 chamadas e reduziu a resolução interna. Os resultados de FPS são específicos deste ambiente.

### Como repetir a validação

- `node --test tests/*.test.js` verifica as regras da campanha, o tamanho inicial, o descarte de instâncias e os cálculos do medidor.
- `python tests/cp10_browser.py` verifica o Atlas, cancelamento, falta de espaço, gravação concorrente, recuperação, painel em 2D e 3D e retorno da câmera à cena de referência.
- `python tests/cp04e_carga.py 600 1280 720` mede dez minutos de desenho sintético. Para o perfil alto, use `1920 1080` nas dimensões. O teste precisa de Chromium com WebGL e Playwright para Python. A variável `CHROMIUM` pode indicar o executável.
- `python tests/cp05_browser.py` mede mensagens do anfitrião em WebRTC local e testa reentrada, recibo e extração.

**Validação em aparelhos físicos pendente.** A meta continua sendo 30 FPS em Android intermediário e 60 FPS em GTX 1050. Para avaliar o desempenho real, registre a resolução interna junto dos tempos de quadro e repita a partida em redes distintas. O ensaio de desenho sintético não simula IA, combate ou internet móvel.

## Referências técnicas

- [GitHub Pages — hospedagem estática](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [WebRTC — conexão entre pares, sinalização e ICE](https://webrtc.org/getting-started/peer-connections)
