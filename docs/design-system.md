# Direção visual e sistema de design

## Intenção

A interface representa uma ferramenta técnica de análise de FDS baseada na ABNT
NBR 14725:2023. Ela deve transmitir rigor, rastreabilidade e segurança sem
parecer um painel SaaS genérico ou prometer uma certificação que o produto não
oferece.

O elemento visual mais característico será a estrutura documental da FDS:
seções, páginas, evidências e referências normativas. O relatório deve lembrar
um instrumento de inspeção técnica digital, e não uma coleção de cards
decorativos.

## Princípios

- Evidência antes de decoração: página, trecho e norma sustentam cada conclusão.
- Gravidade legível: status críticos devem ser percebidos rapidamente sem
  depender apenas da cor.
- Densidade controlada: o relatório pode ser detalhado, mas deve permitir leitura
  progressiva por resumo, achado e evidência.
- Uma linguagem visual sóbria: bordas, divisores e marcadores existem para
  organizar informação.
- Clareza operacional: estados de upload, processamento e erro dizem o que está
  acontecendo e qual é o próximo passo.
- Acessibilidade e paridade entre os temas são requisitos, não acabamento final.

## Paleta inicial

Os valores abaixo são uma direção inicial e devem ser transformados em tokens
semânticos no `globals.css`.

| Token conceitual | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| Superfície principal | `#F4F4F5` | `#0F172A` | Fundo da aplicação |
| Superfície elevada | `#FFFFFF` | `#1E293B` | Sidebar, header e painéis |
| Texto principal | `#18181B` | `#F8FAFC` | Conteúdo primário |
| Texto secundário | `#52525B` | `#CBD5E1` | Metadados e apoio |
| Ação técnica | `#2563EB` | `#60A5FA` | Ações, foco e seleção |
| Não conforme | `#B42318` | `#FF7B72` | Falha objetiva |
| Revisão humana | `#7A3E9D` | `#D6A4F0` | Decisão profissional |
| Atenção | `#9A6700` | `#F0C05A` | Risco ou ressalva |
| Não avaliável | `#52616B` | `#9DAAB1` | Evidência insuficiente |
| Conforme | `#18794E` | `#65C18C` | Resultado conforme |

Status devem combinar cor, ícone e texto. Tons de status não devem ser usados
como grandes fundos saturados; priorizar texto, marcador lateral e superfícies
suaves com contraste adequado.

## Tipografia

Usar `Arial, Helvetica, sans-serif`, como nos dois projetos de referência
`don-web` e `graphics-bi-frontend`. Identificadores técnicos podem usar `Cascadia
Mono` ou `Consolas`. O build não depende do download de fontes externas.

Adotar a densidade das referências: controles de 36 px no desktop e 44 px no
mobile, painéis com borda discreta e listas com divisores. Evitar um card
individual por achado e blocos de apresentação que afastem os dados dos filtros.
O `Select` foi adaptado de `don-web/components/ui/select.tsx` e do
`DashboardSelect` do BI: portal, menu compacto, marcação da opção selecionada e
scrollbar personalizada, sem as transições das referências.

Regras:

- corpo principal entre 15 e 16 px;
- linha de texto corrido com no máximo aproximadamente 80 caracteres;
- títulos em sentence case, sem labels decorativos em caixa alta;
- pesos e tamanhos devem estabelecer hierarquia antes de recorrer à cor;
- evidências podem usar tratamento documental, mas precisam continuar legíveis.

## Layout principal

```text
┌──────────────────────────────────────────────────────────────┐
│ [menu] [home] › rota atual                tema     usuário    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│           conteúdo dimensionado conforme a tarefa            │
│                                                             │
│           painel de análise centralizado no viewport         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
Sidebar: abre sobre o conteúdo, somente quando solicitada.
```

- O conteúdo é predominantemente alinhado à esquerda.
- A Home mantém limite amplo de `1680px`; telas de tarefa usam limites conforme
  a composição. Listagens ocupam toda a largura, sem `max-width`, com margens
  externas de 8 px no mobile e 16 px a partir de `sm`.
- A sidebar é uma superfície flutuante e pode ser recolhida pelo header.
- O header permanece funcional sem competir visualmente com o relatório.
- A rota atual aparece no header como um breadcrumb compacto. Cabeçalhos de
  página que apenas repetem essa informação devem ser removidos para preservar
  espaço útil; títulos internos que explicam uma ação ou um painel permanecem.
- Em mobile, a sidebar se torna um painel sobreposto.
- Evitar transformar toda informação em cards idênticos. Usar tabelas, listas de
  achados, divisores e painéis expansíveis conforme a natureza do conteúdo.

### Proporções e referências locais

- Do `don-web`: header compacto, breadcrumb, superfícies suaves e Home composta
  em duas áreas. Do `graphics-bi-frontend`: paleta azul-marinho, bordas discretas,
  ícones com fundos tonais e cor usada para distinguir acessos.
- Preservar a identidade documental da FDS. Não importar indicadores,
  funcionalidades ou estados fictícios dos projetos de referência.
- Header de 64 px com ações de 40 px; botões de ação com pelo menos 44 px.
- Ícones exclusivamente de `lucide-react`, usando os nomes compartilhados de
  `components/ui/icons.tsx`. Manter dimensões, peso visual e cores semânticas
  consistentes; ícones decorativos não substituem nomes acessíveis dos controles.
- Área inicial da análise com largura máxima de 1240 px, centralizada
  verticalmente quando houver espaço. Em telas menores, permitir rolagem natural
  e manter o início do conteúdo acessível. Resultados extensos começam no topo.
- A área de drop e os espaçamentos verticais se adaptam à altura da viewport.
  Validar também o estado com arquivo e erro: ele não deve causar rolagem por
  excesso de espaço vazio. Não usar altura fixa que corte conteúdo ou alertas.
- Um painel de envio reúne arquivo, orientações e privacidade. Evitar repetir
  as mesmas informações em vários cards concorrentes.
- Home com dois acessos reais: análise e usuários. Norma, limites e
  responsabilidade são informações de apoio, não módulos clicáveis.
- Na Home, adaptar composição por largura e altura; em mobile horizontal,
  usar colunas compactas. Não esconder overflow para simular que o conteúdo cabe.
- Usar `primary` para botões de ação com texto branco e `accent-strong` para
  ícones e links. A distinção garante contraste nos dois temas.
- A ilustração documental é decorativa e não deve exibir uma análise concluída
  ou dados que sugiram resultados reais.
- Em login e cadastro no desktop, usar `100dvh` sem overflow da página. Marca,
  painel documental e rodapé formam uma coluna com gaps explícitos; o painel
  central absorve o espaço disponível sem encostar na marca. No mobile, a
  composição volta à altura natural e pode rolar quando o conteúdo exigir.

## Tabelas e listagens

- Seguir as margens de `don-web` e `graphics-bi-frontend`: `p-2 sm:p-4`,
  considerando o espaço do header fixo sem somar padding extra na feature.
- Usar `TableToolbar` separado da tabela, com contador e busca; a rota já está
  identificada no header. Não adicionar um segundo título de página.
- Usar `TablePanel` para preencher a altura restante. Toolbar e rodapé ficam
  visíveis; apenas o conteúdo extenso da tabela rola, com cabeçalho fixo.
- Linhas compactas com padding vertical de 10 px, ícones/avatares de 32 px e
  texto de 13 px. Cabeçalhos e células usam padding horizontal de 16 px.
- No mobile, reorganizar a busca e apresentar o identificador abaixo do e-mail,
  sem cortar os valores nem causar overflow horizontal na página.
- Não inventar botões de cadastro, edição ou exclusão para imitar a referência
  quando essas ações não existem no contrato da tela.

## Tela de análise

A entrada deve destacar uma única ação: selecionar e analisar uma FDS.

Durante o processamento:

- manter o arquivo selecionado no estado da tela durante o loading;
- informar “Analisando documento” sem inventar percentual;
- impedir reenvio acidental;
- usar o `GlobalSpinner`, baseado no componente homônimo do `graphics-bi-frontend`:
  overlay translúcido com blur, caixa central e Loader2 de 32 px girando com
  mensagem curta. Sem fades, barras ou blocos de explicação;
- não exibir percentual, etapas fictícias ou uma barra que chega a 100% por
  tempo decorrido. A API síncrona não informa progresso de processamento;
- manter o estado acessível com anúncio de status; em movimento reduzido,
  manter somente a rotação funcional do spinner mais lenta (2 s), sem parar
  o indicador. Trocar temas sem transições;
- encerrar os indicadores ao receber sucesso ou erro, sem atrasos artificiais.

## Relatório

Hierarquia:

1. cabeçalho único com resultado geral, nome do arquivo e ação `Novo documento`;
2. contagem por status;
3. avisos de leitura e OCR sempre visíveis, fora das abas;
4. aba `Achados` inicialmente ativa, com busca, filtros e paginação;
5. aba `Documento e seções`, com qualidade da leitura acima das seções.

Usar busca por texto, regra, requisito, referência ou evidência, combinável com
situação e seção (incluindo achados gerais, sem seção específica). Exibir seis
achados por página inicialmente, com opções de 12 ou 24, contador e controles
de navegação. Reiniciar na primeira página ao mudar filtros ou tamanho da página.

Os totais por situação são somente informativos, sem comportamento de botão ou
filtro. A toolbar permite combinar filtros, com opções apenas para situações e
seções que possuam achados na resposta atual. Seções identificadas sem achados
continuam disponíveis na aba do documento. Não ocultar resultados sem oferecer
um contador e uma ação clara para limpar os filtros.

Reutilizar `Tabs` e `Pagination`. Abas devem funcionar por clique e teclado
(setas, Home e End). Em `Documento e seções`, usar dois blocos de largura total,
um abaixo do outro, com alturas independentes; não esticar o painel de qualidade
para acompanhar a lista de seções. Os títulos das seções e as evidências
expandidas não devem ser truncados.

Cada achado deve apresentar:

- status por texto, cor e ícone;
- seção e regra;
- mensagem e requisito;
- referência normativa;
- página e evidência;
- confiança, quando disponível;
- campos encontrados, ausentes ou indeterminados.

Não ocultar warnings atrás de interações pouco perceptíveis.

## Temas

- O Zustand mantém `isDark` e aplica a classe `dark` no `<html>`.
- O `globals.css` define tokens semânticos para os dois temas e registra a
  variante de classe exigida pelo Tailwind CSS 4.
- Não aplicar `transition`, `transition-colors`, `duration-*` ou transições
  globais às propriedades afetadas pela troca de tema.
- Revisar gráficos, ícones, bordas, estados e foco em ambos os temas.
- O tema inicial deve respeitar a preferência do sistema até existir uma escolha
  salva do usuário.

## Interação e movimento

- Abertura e fechamento da sidebar podem ter feedback espacial curto somente se
  não atrasarem a troca de tema e respeitarem movimento reduzido.
- Não adicionar entradas com fade e deslocamento em cada seção.
- Hover não substitui foco e não deve ser necessário para descobrir informação.
- Expansão de evidências deve preservar o contexto do achado.

## Scrollbars

- A Home ocupa a altura disponível abaixo do header e não possui rolagem. O
  conteúdo essencial deve se reorganizar para caber em desktop e mobile, nunca
  ser simplesmente cortado.
- As demais áreas devem exibir a barra sempre que houver conteúdo rolável.
- Quando uma barra for necessária, ela deve ser fina,
  arredondada e usar os tokens de superfície e borda dos temas claro e escuro.
- Não usar a aparência padrão do navegador e não esconder uma barra necessária
  nem o conteúdo para evitá-la.

## Diálogos de confirmação

- Usar um único componente reutilizável para confirmar ações neutras, positivas
  e destrutivas.
- O título deve nomear a ação, e a descrição deve explicar a consequência em
  linguagem direta.
- Ações destrutivas usam o token de perigo e deixam o foco inicial na opção de
  cancelar. A cor nunca substitui texto e ícone.
- O diálogo fecha por `Escape`, clique fora ou botão de fechar enquanto nenhuma
  operação estiver em andamento, bloqueia a rolagem do fundo e mantém foco
  visível.
- Usar o elemento nativo `dialog` com `showModal()` para preservar foco interno,
  tornar o fundo inerte e restaurar foco ao fechar. Conteúdos longos devem poder
  rolar dentro do diálogo.
- A ação só é executada após confirmação explícita; abrir o diálogo não inicia
  requisições nem altera dados.

## Linguagem

- Usar “Analisar FDS”, “Analisando documento” e “Análise concluída”.
- Usar “Não conforme”, “Revisão humana”, “Atenção”, “Não avaliável” e
  “Conforme” de forma consistente.
- Erros devem dizer o que ocorreu e como o usuário pode continuar.
- Não usar linguagem promocional ou conclusões absolutas sobre conformidade
  legal.
- Não repetir textos genéricos de apoio profissional no rodapé do relatório.
  Preservar os avisos específicos retornados pela análise e as ressalvas dos achados.

## Checklist visual

Antes de concluir uma interface:

- conferir temas claro e escuro;
- conferir desktop e mobile;
- conferir navegação por teclado e foco visível;
- verificar contraste e significado sem cor;
- testar textos longos, erros, campos ausentes e listas extensas;
- remover decoração que não organize ou explique informação;
- revisar se a tela parece específica para análise de FDS, e não um dashboard
  genérico reutilizado.
