# Arquitetura do frontend

## Objetivo

O projeto usa Next.js com App Router e organização por features. O diretório
`app` define rotas e layouts; os domínios de negócio vivem em `features`.

Essa separação permite acrescentar novos fluxos sem transformar páginas ou uma
pasta global de componentes em pontos de acoplamento.

## Estrutura planejada

```text
Analise-FDS-FrontEnd/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── cadastro/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── analises/page.tsx
│   │   └── usuarios/page.tsx
│   ├── api/
│   │   └── [...path]/route.ts
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── layout/
│   └── ui/
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   ├── analyses/
│   │   ├── components/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── types/
│   │   └── utils/
│   └── users/
│       ├── components/
│       ├── services/
│       ├── stores/
│       ├── types/
│       └── utils/
├── lib/
│   ├── api/
│   ├── env/
│   └── utils/
├── stores/
├── types/
├── docs/
└── public/
```

Pastas devem ser criadas conforme forem necessárias. Não adicionar diretórios
vazios apenas para reproduzir toda a árvore antecipadamente.

## Responsabilidades

### `app`

- Define URLs, layouts, metadata e limites entre Server e Client Components.
- Faz a composição de alto nível das telas.
- Contém os Route Handlers usados como proxy do backend.
- Não concentra regras de negócio ou contratos extensos.

Grupos de rota como `(auth)` e `(dashboard)` organizam layouts sem alterar a URL.

### `features`

Cada feature representa um domínio funcional e pode possuir:

- `components`: componentes que conhecem o domínio;
- `services`: chamadas e operações do domínio;
- `stores`: estado compartilhado apenas dentro da feature;
- `types`: interfaces, tipos e contratos;
- `utils`: funções puras específicas do domínio.

Inicialmente, os domínios previstos são:

- `auth`: cadastro, login e sessão;
- `analyses`: upload, processamento e relatório da FDS;
- `users`: listagem de usuários.

Usar nomes de diretório em inglês para manter consistência com o ecossistema e
nomes apresentados na interface em português.

### `components`

- `components/ui`: primitivas reutilizáveis e sem regra de negócio, como botão,
  campo, diálogo e badge.
- `components/ui/global-spinner.tsx`: padrão de loading baseado no GlobalSpinner
  do `graphics-bi-frontend`, com overlay, blur e caixa central com Loader2 de 32 px.
  Usar dentro de um ancestral posicionado; `fullScreen` usa portal no body.
  Tipos em `types/global-spinner.ts`; sem fades. Rotação funcional de 0,9 s,
  reduzida para 2 s sob `prefers-reduced-motion`, sem parar o indicador.
- `components/ui/view-modal.tsx`: diálogo nativo reutilizável de visualização,
  com Escape, foco contido e restauração do foco. Usuários abre por duplo clique,
  Enter/espaço na linha ou toque no e-mail no mobile, sem coluna de ações/olho. Exibe somente
  e-mail e identificador já recebidos da API, sem edição ou requisição adicional.
- `components/ui/select.tsx`: dropdown customizado em portal, adaptado dos
  projetos de referência, com navegação por teclado e limites do viewport.
  Contrato em `types/select.ts`.
- `components/ui/tabs.tsx` e `components/ui/pagination.tsx`: navegação reutilizável
  com contratos em `types/tabs.ts` e `types/pagination.ts`.
- `components/layout`: shell da aplicação, header, sidebar e estruturas
  compartilhadas entre páginas.

Listagens usam `components/layout/table-toolbar.tsx` para contador e busca e
`components/ui/table-panel.tsx` para a superfície com rolagem interna e rodapé.
Seus contratos ficam em `types/table.ts`. As colunas e os estados da consulta
continuam na feature; esses componentes não conhecem o contrato de usuários.
O shell disponibiliza toda a largura e a altura restante para `/usuarios`,
com margens de 8/16 px. O relatório usa essas mesmas margens e toda a largura;
o painel inicial de upload mantém sua composição centralizada.

O relatório é composto por `analysis-report`, `finding-filters`, `finding-card`
e `document-overview`, com contratos em `features/analyses/types/report.ts`.
Busca, situação, seção e paginação são estados locais de apresentação. O índice
de busca e as opções dos filtros são derivados da resposta em memória por
`features/analyses/utils/filter-findings.ts`, sem alterar o resultado do Zustand,
chamar novamente a API ou persistir dados. Totais do resumo são somente leitura.

O shell compõe `header.tsx`, `sidebar.tsx` e `user-menu.tsx`. O header é
responsável pelo contexto da rota, enquanto o shell coordena restauração da
sessão e confirmação de logout. A Home fica em `features/home`.

Primitivas como `IconBadge`, `NavigationCard`, `DocumentArt` e
`ConfirmationDialog` ficam em `components/ui`; contratos compartilhados ficam
em `types`. Estilos de enquadramento por viewport são centralizados no CSS global.

Um componente que conhece `AnalysisResponse` pertence à feature `analyses`, não
a `components/ui`.

### `lib`

Infraestrutura independente das features:

- cliente HTTP e normalização de erro;
- leitura e validação de variáveis de ambiente;
- utilitários genéricos.

### `stores`

Stores globais de interface, como:

- `theme-store.ts` para `isDark`;
- `layout-store.ts` para o estado da sidebar.

Estado específico deve permanecer dentro da feature correspondente.

### `types`

Somente tipos compartilhados por mais de um domínio. Contratos específicos da
API de análise permanecem em `features/analyses/types`.

## Fluxo de dependências

```text
app
 ├─> features
 ├─> components/layout
 └─> components/ui

features
 ├─> components/ui
 ├─> lib
 └─> types compartilhados

components/ui
 └─> lib/utils
```

Regras:

- Uma feature não deve importar arquivos internos de outra feature diretamente.
- Quando dois domínios precisarem do mesmo contrato ou componente, extrair uma
  abstração compartilhada deliberadamente.
- `components/ui` não importa features.
- `lib` não importa componentes nem features.
- Evitar arquivos `index.ts` globais que escondam ciclos de dependência.

## Comunicação com o backend

A URL real fica em `FDS_API_URL`, disponível apenas no servidor. Route Handlers
do Next.js funcionam como uma camada BFF/proxy:

```text
Componente ou serviço do cliente
        |
        v
Route Handler /api/* no Next.js
        |
        v
API FDS /api/v1/*
```

Essa camada deve:

- usar Axios tanto no cliente interno quanto na chamada ao backend;
- acrescentar a URL base somente no servidor;
- encaminhar método, query, corpo e headers permitidos;
- encaminhar cookies da requisição;
- devolver `Set-Cookie`, status e corpo do backend;
- preservar uploads como `multipart/form-data` sem definir boundary manualmente;
- usar uma lista explícita de caminhos permitidos, evitando um proxy aberto.

## Server e Client Components

- Usar Server Components por padrão.
- Adicionar `"use client"` somente quando houver estado, evento, API do
  navegador ou uso do Zustand.
- Manter a menor fronteira cliente possível.
- Não acessar variáveis privadas em Client Components.
- Não colocar objetos sensíveis da análise em URLs ou parâmetros serializados.

## Estado e ciclo da análise

```text
arquivo selecionado
        |
        v
validação no cliente
        |
        v
upload único ──> estado "analisando"
        |
        ├─ erro ──> orientação de correção/tentativa
        |
        v
resultado em memória ──> resumo + achados + evidências
```

O store da análise deve impedir submissões simultâneas e representar
explicitamente os estados `idle`, `uploading`, `success` e `error`. O backend não
oferece recuperação do resultado depois de um reload.

## Convenções

- Arquivos e diretórios: `kebab-case`.
- Componentes e tipos: `PascalCase`.
- Funções e variáveis: `camelCase`.
- Stores Zustand: sufixo `Store` no hook, por exemplo `useLayoutStore`.
- Serviços: verbos que descrevam a ação, como `login`, `registerUser` e
  `analyzeFds`.
- Componentes devem exportar props tipadas em arquivo de tipos quando o contrato
  for relevante ao domínio; props triviais e privadas podem permanecer junto ao
  componente.

## Evolução

Novas features devem ser adicionadas somente quando houver um domínio ou fluxo
real. A arquitetura pode crescer sem exigir pastas vazias ou camadas que não
tenham responsabilidade concreta.
