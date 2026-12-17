# PORTAL SHINOBI

## Como abrir
1. Extraia o ZIP para uma pasta.
2. Abra a pasta no VS Code.
3. Abra `index.html` no navegador (ou use a extensão Live Server).

## Onde alterar
- `index.html`: textos, campos, estrutura e seções.
- `styles.css`: cores, tamanhos, bordas, disposição e responsividade.
- `script.js`: domínios, ranks, pontos, distribuição e interações.
- `radar.js`: desenho do gráfico radar (SVG puro, independente do resto).

## Atributos: gráfico radar e distribuição de pontos
- Oito domínios em um círculo com oito eixos: CHAKRA, NINJUTSU, HIJUTSU, BUKIJUTSU, FUUINJUTSU, TAIJUTSU, GENJUTSU e SENJUTSU (definidos em `DOMAINS` no `script.js`). Uma figura poligonal branco/vermelho translúcida cresce em direção a cada domínio conforme os pontos aumentam.
- Ranks (`RANKS`): E 0–9, D 10–24, C 25–49, B 50–119, A 120–249, SS 250–1.000. Cada domínio acumula no máximo 1.000 pontos (`MAX_POINTS`). O rank é calculado por domínio e por subcategoria.
- Escala do gráfico por faixas: cada anel marca o início de um rank (D 10, C 25, B 50, A 120, SS 250, máx. 1.000).
- Clique em um domínio para abrir a janela de distribuição. Domínio sem subcategorias: `+`/`−` alteram 1 ponto direto. Domínio com subcategorias: `+` divide 1 ponto igualmente entre todas (ex.: +0,25 em cada uma das quatro de TAIJUTSU), e `+` em uma subcategoria soma também ao total do domínio. `−` devolve o ponto ao saldo. Decimais são aceitos (2 casas).
- Subcategorias: CHAKRA (Tonjutsu, Kaijutsu, Yuugojutsu, Tansakujutsu, Iryou Ninjutsu), NINJUTSU (Jikuukan Ninjutsu, Bunshinjutsu, Kekkaijutsu), HIJUTSU (Doujutsu, Kinjutsu), BUKIJUTSU (Kenjutsu, Bojutsu, Kugutsujutsu), FUUINJUTSU (Juinjutsu, Kinkojutsu, Jujutsu) e TAIJUTSU (Força, Estamina, Agilidade, Velocidade). GENJUTSU e SENJUTSU não têm subcategorias. SENJUTSU é um domínio exclusivo do círculo de atributos.
- O saldo ("Pontos disponíveis") é concedido em "Área do administrador · conceder pontos" (aceita decimais). Os botões `+` só funcionam quando há saldo de pelo menos 1 ponto.
- No modo "Pronto" a janela abre apenas para consulta (sem botões).
- Os antigos "Atributos extras" e os bônus automáticos (`BONUS_LINKS`) foram removidos: suas especialidades agora são subcategorias.

## Migração de fichas antigas
Ao abrir uma ficha de um sistema anterior, ela é convertida automaticamente (tabelas `MIGRATE_SUB` e `LEGACY_EXTRAS` no `script.js`) e nenhum ponto é perdido:
- Renomeadas: Yuugoujutsu→Yuugojutsu, Resistência→Estamina, Kugutsu→Kugutsujutsu.
- Mudaram de domínio: Saiseijutsu→Iryou Ninjutsu (Chakra), Dojutsu→Doujutsu (Hijutsu), Bunshinjutsu e Kekkaijutsu→Ninjutsu, Senjutsu→domínio SENJUTSU.
- Hijutsu e Ninjutsu (antes sem subcategorias) e a antiga subcategoria Fuuinjutsu têm os pontos divididos igualmente entre as novas subcategorias.
- Sem equivalente (Nintaijutsu e Shurikenjutsu): os pontos voltam ao saldo disponível.
- Fichas do sistema 0–200 seguem a mesma regra; Kinjutsu agora vai para a subcategoria Kinjutsu de Hijutsu.

## Observações importantes
- Esta é uma demonstração front-end. O painel de concessão de pontos não é uma proteção real de administrador. Em produção, a concessão deve ser validada por autenticação e autorização no backend, e os pontos devem ser salvos no banco de dados.

## Fichas e persistência
- Tudo é salvo automaticamente no `localStorage` do navegador (chave `ninjaRpgSheets.v1`).
- Use o seletor "Ficha" no topo para alternar entre fichas, "Nova ficha" para criar e "Excluir ficha" para remover.
- O nome na lista vem do campo "Nome do Personagem / Apelido".
- Os dados ficam apenas neste navegador e neste computador; limpar os dados do site apaga as fichas.
- O retrato é reduzido para no máximo 700 px antes de ser salvo, para não estourar o limite do armazenamento.
- O saldo de Ryo usa o campo ao lado dos botões: "Adicionar" soma e "Gastar" subtrai (nunca fica abaixo de 0).

## Listas
- Clã: lista fixa de opções (`<select>` em `index.html`).
- Seleções com ícone (multi-seleção, estilo "País de origem"): Elementos do Chakra, Elementos Básicos, Natureza Avançada, Kekkei Genkai e Dojutsu. Tudo é definido em `ELEMENT_GROUPS` no `script.js`; os ícones ficam em `icones/<grupo>/`. Para incluir um item, coloque o PNG na pasta do grupo e adicione uma linha no grupo. Fichas antigas são migradas automaticamente (nomes como "Koton" viram "Kouton"; itens que não existem mais, como "Yin-Yang (Pseudo)", são descartados).
- (Os bônus automáticos entre atributos extras e domínios foram removidos junto com os atributos extras.)

## Tipo de ninja e habilidades únicas
- Tipo de Ninja: lista `NINJA_TYPES` no `script.js`. Ao escolher um tipo, o título e a descrição aparecem em um campo logo abaixo. Para preencher as descrições, troque o texto `"A definir"` de cada tipo.
- Habilidades Únicas: cada habilidade é um cartão com título, subtítulo e descrição à esquerda e uma imagem pequena à direita. "Pronto" conclui a edição e salva, "Editar" reabre, e o `×` no canto superior direito remove (com confirmação). Não há limite de quantidade.
- As imagens das habilidades são reduzidas para no máximo 240 px antes de salvar.

## Painel de fichas, backup e modo "Pronto"
- O botão "Painel de fichas" abre um painel: escolha uma ficha na lista (Abrir), crie, edite, exclua, exporte ou importe backup (.json com todas as fichas).
- Graduação: lista fixa (N/A, GENIN, CHUNNIN, JOUNIN, JOUNIN DE ELITE) em `index.html`.
- Backstory: área de texto no fim da ficha, salva junto com ela.
- "Pronto" (fim da ficha) trava a ficha em modo leitura: some tudo que é de edição, só aparecem elementos, país e afiliação escolhidos, e as descrições auxiliares (classe `.type-box`) ficam ocultas. "Editar ficha" volta ao modo de edição. O modo fica salvo em cada ficha.

## Visual
- Imagem de fundo: `fundo.jpg` (mantenha na mesma pasta do `index.html`; proporção ideal 16:9, ex.: 1920×1080). Para trocar, substitua o arquivo ou altere `url(fundo.jpg)` em `body::before` no `styles.css`. O `fundo.gif` antigo não é mais usado e pode ser apagado.
- Janela preta translúcida com desfoque: `.sheet` (ajuste `rgba(0,0,0,.62)` e `blur(14px)`).
- Fontes: Roboto no texto e M PLUS Rounded 1c nos kanji (carregadas do Google Fonts, precisa de internet).
- Cores dos números: `--blue` (pontos disponíveis e valores dos atributos) e `--green` (Ryo), definidas no fim do `styles.css`.

## País de origem e Afiliação (cores)
- Ordem e opções ficam em `index.html` (`#countries` e `#villages`). Cada botão tem `style="--c1:cor;--c2:cor2;--bd:borda"`: `--c1` é a cor ao selecionar, `--c2` (opcional) cria o gradiente e `--bd` (opcional) muda a borda.
- Os kanji ficam em octógonos (`clip-path`). O tamanho é `--oct` (padrão 44px) em `#countries .emblem, #villages .emblem` no fim do `styles.css`; a quantidade de colunas é o `minmax(62px,1fr)` logo acima.
- A ficha agora guarda o país/afiliação pelo nome (não pela posição), então reordenar os botões não troca a escolha de fichas. Fichas antigas são convertidas automaticamente.

- No modo "Pronto", os ícones de Elementos, Natureza Avançada, Kekkei Genkai e Dojutsu aparecem sem moldura, apenas com um brilho branco (regra `.viewing .emblem-multi .emblem.selected img` no fim do `styles.css`; ajuste os `drop-shadow` para mais ou menos brilho).

## Atualizações recentes
- Dojutsu: 24 novos ícones (variações de Byakugan, Sharingan, Mangekyo, Rinnegan, além de Mangekyo Eterno, Mangekyo Rinnegan, Rinne Sharingan, Sage Modo e Tenseigan), todos PNG 96×96 transparente em `icones/dojutsu/`. As variações aparecem logo após o dojutsu base, com a variação no subtítulo (ex.: Mangekyo · Obito). Os ids dos ícones antigos não mudaram, então fichas salvas continuam intactas.
- Campo "Clã" renomeado para "一族, Ichizoku", com a nova lista de 76 opções (em ordem: Casas, Clãs, Famílias e Linhagem). Fichas antigas são migradas automaticamente (ex.: "Uchiha" vira "Clã Uchiha"; valores sem correspondência, como "Chikamatsu", ficam em branco).
- "Habilidades Únicas" agora tem o mesmo destaque de título de "Informações do personagem" (maiúsculas).
- Novo campo "Hidens", logo abaixo de Habilidades Únicas, com o mesmo funcionamento (título, subtítulo, descrição e imagem). Salvo em `hidens` em cada ficha; ambos compartilham o código `setupShowcase` no `script.js`.
- Novo campo "Kuchiyose" abaixo de Hidens (mesmo funcionamento; salvo em `kuchiyose`).
- As caixas (`.skill-card`) de Habilidades Únicas, Hidens e Kuchiyose têm fundo preto (`background:#000` no fim do `styles.css`).
- Todos os envios de imagem (retrato, habilidades, Hidens e Kuchiyose) aceitam GIF. GIFs são salvos sem alteração para manter a animação, com limite de 2,5 MB (`GIF_MAX_BYTES` no `script.js`) por causa do armazenamento do navegador. Outros formatos continuam sendo reduzidos e salvos como JPEG.

## Painel de combate (aparece ao clicar em "Pronto")
- Arquivos novos: `combate.css` (visual e reordenação do modo Pronto) e `combate.js` (lógica). No `index.html` ficam o bloco `#combatHud` e as duas tags de inclusão; no `script.js` há só dois ganchos (`combat: null` em `newSheet` e a chamada a `CombatHud` no fim de `applyMode`).
- Em modo "Pronto" a ficha mostra: subtítulo cinza `NOME - GRADUAÇÃO - TIPO NINJA`, barras de HP e Chakra, faixa de débitos E–SS, ícones escolhidos (Elementos Básicos, Elementos do Chakra, Natureza Avançada, Kekkei Genkai, Dojutsu) e, abaixo, Lista de Jutsus, Lista de Equipamentos, Habilidades Únicas, Kuchiyose, Hidens e Atributos Ninja. Seções vazias ficam ocultas. Backstory, país, afiliação, pontos e Ryo ficam escondidos (voltam em "Editar ficha").
- Débitos: clique esquerdo em E–SS desconta HP; clique direito (ou segurar no celular) desconta Chakra. Nunca fica negativo.
- Seta ▼: abre a área do administrador (HP/Chakra atual e máximo, débito de HP e Chakra por rank, trocar imagem, restaurar, resetar).
- Os dados de combate ficam em `state.combat`, salvos por ficha no mesmo `localStorage` (entram no backup exportado). A imagem do painel é o mesmo retrato da ficha.
- Para mudar a ordem dos ícones, edite `ICON_ORDER` em `combate.js`; para mudar os valores iniciais, edite `DEF` no mesmo arquivo.
- Layout do modo "Pronto" (`combate.css`): grade de duas colunas. Esquerda: Atributos Ninja (radar reduzido, `.chart-wrap{max-width:520px}`), Habilidades Únicas, Hidens e Kuchiyose. Direita: Lista de Jutsus e Lista de Equipamentos. Em telas até 900 px tudo vira uma coluna só.

## Correções de segurança e estabilidade
- **Importação de backup validada** (`sanitizeSheet` no `script.js`): imagens só são aceitas como `data:image/(png|jpeg|gif|webp);base64,...`, ids de cartões só com letras, números, `_` e `-`, e listas, números e textos são conferidos. A mesma limpeza roda ao abrir qualquer ficha. Os cartões e a lista de fichas também escapam esses valores no HTML.
- **Campos de identidade salvos por nome** (`state.f`: nome, cla, idade, genero, graduacao, parentescos, tipo), usando o atributo `data-key` de cada campo no `index.html`. Pode reordenar ou inserir campos sem trocar dados de fichas salvas. Fichas antigas (lista por posição, `state.fields`) são convertidas ao abrir; a ordem antiga está em `FIELD_KEYS`.
- **Gravação com atraso**: a ficha em memória atualiza na hora, mas o `localStorage` só é regravado 300 ms depois da última alteração (`SAVE_DELAY`), e também ao fechar ou esconder a aba.
- Para adicionar um campo novo à identidade: crie o elemento com `data-key="nome-do-campo"` dentro de `.identity` e acrescente o nome em `FIELD_KEYS`.
