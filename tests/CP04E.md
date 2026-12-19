# CP04E • Vigília da Maré

## Como jogar

Abra [Sinos do Abismo](https://jogoiarexx-blip.github.io/Sinos-do-Abismo/). Os ajustes ficam no menu e na barra de vida. No PC, a tecla P abre o mesmo painel. As preferências ficam no navegador, separadas da gravação da campanha.

Na estrada, use **Ir** no painel do objetivo. O personagem segue até o alvo atual. Toque em **Parar**, mova o direcional ou clique no chão para cancelar. O ataque contínuo é opcional. Quando estiver habilitado, um toque inicia os golpes e outro interrompe. A esquiva permanece manual.

No altar, o bronze, as moedas e o peitoral já estão salvos. O fragmento fica em risco até a extração. A lembrança de Nilo fica salva assim que for recolhida, mesmo que o herói caia na volta.

## Regressão local

Com Python, Playwright e Chromium instalados, execute na raiz do projeto. A variável CHROMIUM pode indicar o caminho do executável.

```sh
node --check game.js
python tests/cp04e.py
python tests/cp04d.py
python tests/cp04e_carga.py 600 1280 720
```

- O teste solo começa sem gravação, em silêncio, com quatro combinações de entrada e desenho. O toque usa 844 × 390 em paisagem. O PC usa 1280 × 720 com teclado e mouse. O teste avança o relógio e acessa os controles da interface, sem escrever no inventário ou nas posições dos personagens.
- Cada percurso verifica a ponte, o resgate, a escolha da runa, a maré, os cinco encontros da Várzea, a compra de poções, as três fases do Guardião, a válvula, o altar, a galeria, a entrega a Iara e o reforço após recarregar.
- O teste em dupla usa dois perfis com WebRTC local e prepara estados de combate. Inclui visitante, reanimação, duas válvulas, falha de gravação e recibo repetido.
- O teste de carga anima quatro heróis e trinta inimigos em uma cena sintética. Ele mede o desenho e dispensa simulação da IA e rede. Até 1280 × 720 o perfil é leve, com resolução dinâmica. Acima dessa área o teste usa qualidade alta. O resultado informa a resolução interna final.

## Medições de desenvolvimento em 18/12/2026

Os arquivos de entrada, código e Three.js somam 849.956 bytes antes da compressão. Os dois mapas de textura do 3D são gerados localmente e compartilhados. O desenho 2D usa o mesmo piso. O navegador tenta 3D primeiro.

| Medida | Resultado local |
|---|---|
| Teste de 600 segundos, perfil leve | 11.068 quadros com Chromium e SwiftShader |
| Área da janela e resolução interna final | 1280 × 720 e 832 × 468 |
| Desenho por quadro | Pico de 82 chamadas, orçamento de 150 |
| Texturas em uso | Pico de 2 |
| Tempo por quadro | Mediana de 50 ms e percentil 95 de 99,9 ms |
| Média em renderização por software | 18,4 FPS |
| Pico da memória JavaScript observada | 18,95 MiB, sem incluir a memória de vídeo |

O ensaio de dez minutos ocorreu durante a implementação em um ambiente compartilhado. A repetição curta no código final confirmou os picos de 82 chamadas e duas texturas em ambos os perfis. O desempenho por software não permite estimar FPS em hardware dedicado.

Na Eclusa com dois perfis locais, o anfitrião registrou entre 3,4 e 4,2 kB/s em seis amostras de combate. O medidor soma os dados de jogo enviados e recebidos, sem os cabeçalhos da rede. A cena de carga simula os quatro heróis localmente. A partida em rede continua para dois jogadores.

## Validação pendente em aparelhos e com jogadores

- Medir dez minutos em uma GTX 1050 a 1080p e em um Android intermediário a 720p. As metas do GDD são 60 e 30 FPS, respectivamente. Anotar a resolução interna junto dos FPS e conferir a estabilidade térmica.
- Em celular físico, conferir o direcional e o ataque simultâneos, o retorno da tela de bloqueio e a leitura da contagem da varredura em paisagem.
- Observar cinco estreantes diante do altar sem explicar a galeria. Registrar o que cada pessoa acredita que perderia ao morrer, o tempo até o primeiro toque do sino e o reforço, a duração da luta e a causa de cada queda. A meta é que pelo menos quatro entendam o risco e quatro reforcem a arma sem ajuda.
