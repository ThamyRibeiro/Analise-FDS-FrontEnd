# Regras do projeto

Este arquivo reúne as regras obrigatórias para qualquer implementação feita no
front-end do projeto Análise de FDS. Elas devem ser consultadas antes de alterar
componentes, páginas, estado, integração com a API ou estilos.

## Princípios gerais

- Nunca implementar gambiarras ou simular no frontend uma responsabilidade que
  pertence ao backend. Quando uma funcionalidade exigir mudança de contrato,
  endpoint, autenticação ou persistência no backend, interromper essa parte,
  informar claramente a necessidade e solicitar a alteração ao responsável pelo
  backend.
- Usar TypeScript em modo estrito e evitar `any`.
- Implementar por domínio de negócio, seguindo a arquitetura de features
  descrita em `docs/architecture.md`.
- Manter as páginas do diretório `app` enxutas. Regras de negócio, componentes,
  serviços, stores e tipos pertencem às respectivas features.
- Preferir componentes pequenos, reutilizáveis e com responsabilidade clara.
- Antes de criar um componente, verificar se já existe uma abstração compatível
  em `components/ui`, `components/layout` ou na própria feature.
- Não criar abstrações prematuras. Um componente compartilhado deve representar
  um padrão real da interface, e não apenas um trecho usado uma única vez.
- Textos visíveis ao usuário devem ser escritos em português claro, com voz
  ativa e nomes consistentes para a mesma ação em todo o fluxo.
- Toda tela deve ter estados de carregamento, vazio, sucesso e erro quando esses
  estados forem possíveis.
- Não chamar o resultado da análise de “certificado”, “aprovação” ou “aprovação
  automática”. A aplicação é uma ferramenta de apoio ao profissional de
  química.

## Componentes

- Componentes genéricos e reutilizáveis ficam em `components/ui`.
- Header, sidebar e estruturas de página ficam em `components/layout`.
- Componentes que conhecem regras de um domínio ficam em
  `features/<feature>/components`.
- Uma página deve compor componentes; ela não deve concentrar grandes blocos de
  interface e regra de negócio no mesmo arquivo.
- Componentes interativos devem ser acessíveis por teclado e possuir foco
  visível.
- Usar exclusivamente `lucide-react` para os ícones da interface, com imports
  nomeados. Os nomes compartilhados ficam em `components/ui/icons.tsx`; não
  desenhar ícones manualmente com SVG nem misturar outras bibliotecas de ícones.
- Ícones usados isoladamente em botões devem ter nome acessível.
- Não depender somente de cor para comunicar status.
- Dropdowns devem usar o componente reutilizável `Select`, adaptado dos projetos
  de referência. Não usar o menu nativo de `<select>`. Preservar navegação por
  teclado, fechamento por Escape/clique fora, portal e limites do viewport.
- Confirmações de ações devem usar o componente reutilizável de diálogo, com
  variantes para ações neutras, positivas e destrutivas. Não criar modais
  específicos duplicando estrutura e comportamento.
- Ações sensíveis, como sair ou excluir, só podem ser executadas depois da
  confirmação explícita do usuário.

## Estilização e temas

- Usar Tailwind CSS para estilização.
- Os temas claro e escuro são obrigatórios em toda implementação.
- O estado `isDark` será gerenciado por Zustand e refletido pela classe `dark`
  no elemento `<html>`.
- Configurar no `globals.css` a variante baseada na classe `dark`, compatível
  com o Tailwind CSS 4.
- Usar tokens semânticos de cor em vez de espalhar cores literais pelos
  componentes.
- Conferir contraste, legibilidade, foco, hover, estado desabilitado e status
  tanto no tema claro quanto no escuro.
- Toda implementação visual deve ser planejada e validada também na versão
  mobile. Não considerar uma interface pronta avaliando apenas o desktop.
- Não usar classes `transition-*`, `duration-*` ou transições CSS globais que
  atrasem visualmente a troca entre os temas.
- Movimento só deve ser usado quando explicar uma ação do usuário, respeitando
  `prefers-reduced-motion`.
- Seguir `docs/design-system.md` e a skill `frontend-design` ao criar ou alterar
  interfaces.

## Layout da aplicação

- A área autenticada terá um header e uma sidebar flutuante.
- O header terá um controle para abrir e fechar a sidebar.
- O header deve mostrar a rota atual em um indicador compacto ao lado do ícone
  da Home. Não repetir dentro da página títulos cuja única função seja informar
  em qual tela o usuário está.
- A Home não deve aparecer como item da sidebar; ela será acessada pelo ícone
  de casa no header.
- O estado da sidebar será mantido em um store global do Zustand.
- A sidebar inicia fechada, abre sobre o conteúdo sem deslocá-lo e fecha ao
  clicar fora, escolher uma rota ou pressionar `Escape`.
- O layout deve funcionar em desktop e dispositivos móveis.
- Telas de listagem devem ocupar a largura disponível, sem cards limitados por
  `max-width` ou margens externas acumuladas. Usar 8 px de margem no mobile e
  16 px a partir de `sm`, com toolbar compacta e tabela aproveitando a altura
  restante abaixo do header. Reutilizar `TableToolbar` e `TablePanel`.
- Listas extensas rolam dentro da tabela, com cabeçalho fixo, scrollbar
  personalizada e área rolável acessível por teclado. Não esticar as linhas
  para preencher a tela quando houver poucos registros.
- Em telas menores, a sidebar deve funcionar como painel sobreposto, com
  fechamento por botão, clique fora e tecla `Escape`.
- O conteúdo não pode ficar inacessível ou encoberto pela sidebar.
- Telas de tarefa com pouco conteúdo, como o envio inicial da FDS, devem ter
  composição centralizada na altura disponível. Usar altura mínima, permitindo
  rolagem natural quando a tela ou o conteúdo exigir.
- O dimensionamento deve considerar também arquivo selecionado, carregamento e
  mensagens de erro. Reduzir espaços flexíveis antes de gerar rolagem; nunca
  esconder alertas, ações ou a barra para simular que o conteúdo cabe.
- A Home deve caber integralmente na área disponível abaixo do header, sem
  rolagem e sem esconder conteúdo essencial. Sua composição deve se adaptar à
  altura e à largura do dispositivo, inclusive no mobile.
- Login e cadastro devem caber integralmente no viewport de desktop, sem barra
  de rolagem. Compactar espaçamentos e dimensionar o painel ilustrado conforme a
  altura disponível; no mobile, preservar rolagem natural quando necessária.
- Outras telas com conteúdo maior que a área visível devem exibir uma barra de
  rolagem personalizada, sem esconder a indicação visual de que há mais
  conteúdo.
- Toda barra de rolagem deve usar a estilização global do projeto, compatível
  com os temas claro e escuro. Nunca usar a aparência padrão do navegador nem
  ocultar uma scrollbar necessária.

## Gerenciamento de estado

- Usar Zustand para estados compartilhados no cliente.
- Estados globais de interface, como tema e sidebar, ficam em `stores`.
- Estados exclusivos de uma feature ficam em `features/<feature>/stores`.
- Estado local simples continua dentro do componente; não mover tudo para o
  Zustand sem necessidade.
- O resultado da análise pode ser mantido no estado do frontend, mas não deve
  ser persistido automaticamente, pois pode conter informações sensíveis.
- O backend não mantém histórico. Ao recarregar a página, o resultado só
  continuará disponível se houver uma ação explícita e segura de exportação ou
  persistência aprovada no futuro.

## Tipos e interfaces

- Interfaces e tipos devem ficar separados da implementação visual.
- Tipos específicos ficam em `features/<feature>/types`.
- Tipos realmente compartilhados entre domínios ficam em `types`.
- Não duplicar o mesmo contrato da API em várias features.
- Não declarar grandes interfaces de domínio dentro de páginas ou componentes.
- Uniões literais devem representar os status retornados pela API sempre que o
  contrato for fechado.

## Integração com a API

- Usar Axios como cliente HTTP em todas as requisições da aplicação.
- Não usar `fetch` diretamente nos services, componentes, páginas ou Route
  Handlers.
- Manter uma instância centralizada do Axios com a configuração comum da
  aplicação e normalização dos erros públicos da API.
- Nunca escrever a URL do backend diretamente no código-fonte.
- A URL deve ficar em `FDS_API_URL`, uma variável de ambiente disponível apenas
  no servidor.
- Não usar o prefixo `NEXT_PUBLIC_` para a URL real da API: esse prefixo expõe o
  valor no bundle do navegador.
- O navegador deve chamar rotas internas do Next.js; os Route Handlers devem
  atuar como proxy para o backend.
- O proxy deve usar Axios e encaminhar corretamente cookies, corpo, status e
  `Set-Cookie`.
- Preservar o `Origin` recebido pelo proxy. Um `403 CSRF_ORIGIN_REJECTED` exige
  verificar a autorização da origem exata no backend (protocolo, domínio e
  porta). Nunca omitir ou falsificar `Origin`, desativar CSRF ou simular sucesso
  para contornar esse erro; solicitar a correção ao responsável pelo backend.
- Requisições autenticadas usam o cookie JWT `HttpOnly`; nunca tentar ler o
  token no JavaScript nem enviar `Authorization: Bearer`.
- Não definir manualmente `Content-Type: multipart/form-data` no upload. O
  navegador deve gerar o boundary.
- Centralizar chamadas e normalização de erros nos serviços e no cliente HTTP.
- Tratar `401` redirecionando o usuário para o login.
- Não fazer polling da análise. A resposta completa chega na mesma requisição.
- Enquanto a análise estiver em andamento, mostrar o componente reutilizável
  `GlobalSpinner`, baseado no `graphics-bi-frontend/components/ui/GlobalSpinner.tsx`,
  com overlay translúcido, blur, caixa central e Loader2 giratório, sem barra. Não inventar
  percentuais, etapas concluídas ou contagem regressiva: a API não fornece
  progresso. Parar o loading quando a requisição terminar, com sucesso ou erro.
- Animações de loading devem afetar apenas o movimento, nunca a troca de cores
  do tema. O spinner de processamento é a única exceção funcional à redução
  de movimento: mantém rotação lenta (2 s) para não parecer travado. Demais
  animações permanecem reduzidas.
- Impedir envios duplicados enquanto uma análise estiver em andamento.
- Os achados do relatório devem oferecer busca, filtros combináveis por situação
  e seção e paginação. Filtrar a resposta completa em memória, sem novas
  requisições, sem persistir evidências e sem modificar o resultado original.
- Busca e filtros devem alcançar também achados gerais (sem seção específica).
  Reiniciar a paginação ao alterar filtros e explicar quando não houver resultados.
- Oferecer nos dropdowns apenas situações e seções que possuam achados na
  resposta atual, além das opções de todos. Seções identificadas sem achados
  continuam visíveis na aba do documento, mas não entram no filtro.
- Os totais do resumo são exclusivamente informativos. Não transformá-los em
  filtros, botões ou áreas com hover/seleção.
- Nome do arquivo e ação `Novo documento` ficam no cabeçalho de `Resultado da
  análise`, sem uma faixa separada de conclusão. Não adicionar rodapés genéricos
  ao relatório; preservar os avisos específicos da análise.
- No seletor de quantidade por página, reservar espaço para o número inteiro e
  o check da seleção. Opções como `24` nunca devem quebrar em duas linhas.
- Avisos da análise e problemas de leitura não podem ser ocultados pelos filtros
  ou pelas abas. Separar dados do documento dos achados sem remover informações.

## Autenticação e acesso

- O primeiro acesso sem o cookie `fds_access_token` deve abrir a tela de login.
- As rotas `/home`, `/analises` e `/usuarios` são privadas e devem ser
  protegidas no servidor pelo `proxy.ts`.
- Usuários autenticados não devem voltar para login ou cadastro sem antes
  encerrar a sessão.
- Após o cadastro, redirecionar para o login; cadastro não inicia uma sessão.
- Após o login, direcionar para a Home ou para a rota privada originalmente
  solicitada.
- Quando não houver uma rota privada originalmente solicitada, a Home deve ser
  o primeiro contato do usuário após o login.
- Ao carregar a área autenticada, consultar `GET /auth/me` para validar o cookie
  e restaurar os dados do usuário. Não persistir uma cópia do usuário em
  `localStorage` como fonte da sessão.
- O header deve exibir um menu de usuário com as informações disponíveis e a
  ação de sair.
- A ação de sair deve chamar um endpoint real do backend, responsável por
  invalidar ou expirar o cookie `fds_access_token`. Não simular logout apenas
  removendo estado local ou forçando a expiração no frontend.
- O sucesso de `POST /auth/logout` é `204 No Content`; não tentar interpretar
  corpo JSON nessa resposta.

## Privacidade e segurança

- Não registrar no console de produção o JSON completo da análise.
- Não enviar evidências, texto extraído ou conteúdo da FDS para analytics.
- Não persistir ou reenviar o PDF sem autorização explícita do usuário.
- Não expor senha, JWT, cookies, variáveis privadas ou dados da FDS em logs.
- Mensagens de autenticação não devem revelar se determinado e-mail existe.
- Tratar conteúdo retornado pela API como dados, nunca como HTML confiável.

## Qualidade

- Validar lint, TypeScript e build antes de concluir mudanças relevantes.
- Verificar os fluxos principais em viewport de desktop e mobile.
- Revisar visualmente os temas claro e escuro.
- Revisões visuais devem incluir celular em retrato e paisagem, textos longos,
  navegação por teclado e ausência de sobreposições. Dados simulados são
  permitidos apenas em testes isolados, nunca no fluxo real da aplicação.
- Em mudanças de Next.js, consultar primeiro a documentação local instalada em
  `node_modules/next/dist/docs`, conforme determinado pelo `AGENTS.md`.
- Não considerar uma tarefa concluída quando apenas o cenário de sucesso tiver
  sido implementado.
- Executar `npm run test:filters` com Node.js 22.18 ou superior para testar a
  busca e os filtros. Fixtures em `tests/fixtures` são sintéticas e não podem
  ser importadas pelo código da aplicação.
