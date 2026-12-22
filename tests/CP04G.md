# CP04G — Praça do Bronze

Vigília ganhou um distrito contíguo à praça original, ao sul do sino. Explore
a nova passarela/praça e aproxime-se dos NPCs, usando E ou o botão contextual:

- Mara, alquimista: 1 poção por 30 moedas ou 3 por 90.
- Bento, estalajadeiro: recuperação da vida por 20 moedas, somente se ferido.
- Dário, guarda: orientação sobre a campanha.

A praça possui casario, telhados, chaminés, janelas, barracas, poço, lampiões,
barris e caminhos de pedra. Os serviços usam os contadores de moedas e poções
já existentes e a gravação local atômica. O cenário reutiliza a textura de
pedra, a água, geometrias e os materiais compartilhados. O distrito possui
lotes independentes e fachadas ocultáveis quando encobrem a câmera.
O modo 2D usa o mesmo layout, interações e colisões. A exploração da praça
permanece solo: a missão P2P existente e seu protocolo não foram ampliados.
A estalagem e a loja são atendimentos externos: interiores completos,
movimentação dos NPCs e comércio de equipamentos ficam para outras etapas.

## Testes

- 8 testes Node (CP04F + CP04G).
- Percursos completos CP04E: teclado/toque, 3D/2D.
- Regressão dupla CP04D: visitante e parceiros, WebRTC local.
- Navegação, comércio, descanso, guarda, retorno à missão e save com
  mouse 3D e toque 2D em CP04G.
- Cena sintética CP04E (4 segundos, 4 heróis e 30 inimigos, 1280×720,
  renderização interna 832×468, Chromium software): pico de 82 draw calls
  e 2 texturas. Não é um benchmark da GTX 1050 ou de um celular físico.

Execute:
```sh
node --test tests/cp04f.test.js tests/cp04g.test.js
python tests/cp04g_browser.py
python tests/cp04e.py
python tests/cp04d.py
python tests/cp04e_carga.py 4 1280 720
```
