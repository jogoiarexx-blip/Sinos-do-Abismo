# CP04F — Fundação do mundo expandido

- Atlas das seis regiões do GDD, acessível no menu e na mochila (fora de combate).
- Curva de experiência acumulada 1–100 conforme GDD; 100 XP por vitória no Guardião/assistência e 75 XP pelo contrato, derivados de contadores já persistidos. Pontos de atributos são exibidos, mas ainda não distribuíveis. O nível de combate e o kit SDA4 preservam o equilíbrio e os limites da CP04E até a etapa de classes.
- Migração aditiva do save local para o esquema 1, preservando recibos e extração. Cópia do save legado na chave .cp04f-backup; exportação do último estado confirmado em JSON e restauração validada no menu, com cópia anterior. Saves inválidos não são sobrescritos automaticamente. Não migra para IndexedDB nesta etapa.
- Cache compartilhado de geometrias, materiais, texturas e shader de água. O descarte por setor mantém os lotes existentes e o pré-aquecimento do desenho 3D visível é tentado no período ocioso do menu. Não introduz carregamento de regiões novas, LOD novo nem novos recursos gráficos pesados.
- Pages inclui src/ e roda os testes de regras antes de publicar.

## Validação local

```sh
node --check game.js
node --test tests/cp04f.test.js
python tests/cp04f_browser.py
python tests/cp04e.py
python tests/cp04d.py
```

5 testes Node aprovados. Os quatro percursos solo (toque/teclado × 2D/3D), os cenários visitante e parceiros em WebRTC local e o teste de atlas/backup foram aprovados no Chromium headless. Não foram medidos FPS em aparelhos físicos, nem testados pares em redes externas. O streaming efetivo dos cinco mapas e a progressão de combate ficam para os checkpoints de conteúdo e classes.
