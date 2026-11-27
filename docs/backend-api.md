# Integração com a API de análise de FDS

## Visão geral

A API recebe uma Ficha com Dados de Segurança (FDS) em PDF, extrai o conteúdo,
identifica as 16 seções obrigatórias e executa regras baseadas na ABNT NBR
14725:2023.

A análise é síncrona: o frontend envia o arquivo e mantém a requisição aberta
até receber o JSON completo. Não existe fila, progresso percentual, histórico
ou endpoint para recuperar o resultado posteriormente.

O backend não armazena o PDF, o texto extraído ou o resultado da análise.

## Ambientes

- Produção: `https://fds.137-131-247-103.nip.io`
- Desenvolvimento local: `http://127.0.0.1:8000`

O endereço deve ser configurado no servidor Next.js:

```env
FDS_API_URL=https://fds.137-131-247-103.nip.io
```

Não usar `NEXT_PUBLIC_FDS_API_URL` se o requisito for manter a origem real fora
do bundle do navegador. O frontend deverá chamar um proxy interno implementado
com Route Handlers do Next.js.

Todas as requisições HTTP do projeto devem usar Axios. Uma instância centralizada
é responsável pelo `baseURL` interno, envio de credenciais e normalização dos
erros; o Route Handler também usa Axios ao se comunicar com o backend.

## Autenticação

A autenticação usa JWT armazenado em cookie `HttpOnly`.

- O token não é retornado no JSON.
- O JavaScript do navegador não acessa o token.
- Não existe uso de `Authorization: Bearer`.
- O cookie precisa acompanhar todas as rotas protegidas.
- O proxy do Next.js deve encaminhar o `Set-Cookie` recebido no login e os
  cookies enviados nas chamadas seguintes.

Em produção, o cookie é `HttpOnly`, `Secure`, `SameSite=Lax` e tem validade de
604.800 segundos, equivalentes a 7 dias.

Ainda não existem endpoints para refresh token, recuperação ou troca de senha e
confirmação de e-mail.

O frontend valida a sessão com `GET /auth/me` ao carregar a área autenticada e
encerra a sessão com `POST /auth/logout`. Quando o JWT expirar ou for inválido,
a API retorna `401`; o frontend deve limpar seu estado de sessão e encaminhar o
usuário ao login.

## Endpoints

Todos os caminhos abaixo usam o prefixo `/api/v1` no backend.

### Verificar disponibilidade

```http
GET /api/v1/health
```

Não exige autenticação. Resposta `200`:

```json
{
  "status": "ok",
  "service": "fds-validator-api",
  "version": "0.1.0"
}
```

### Verificar prontidão

```http
GET /api/v1/health/ready
```

Confirma a disponibilidade da API e do PostgreSQL. Este endpoint consta na
documentação do backend, embora não esteja presente na Collection do Postman
recebida.

Resposta `200`:

```json
{
  "status": "ready",
  "database": "ok"
}
```

Se o serviço não estiver pronto, o corpo segue o formato padrão de erro com o
código `SERVICE_NOT_READY`.

### Cadastrar usuário

```http
POST /api/v1/auth/register
Content-Type: application/json
```

Body:

```json
{
  "email": "usuario@exemplo.com",
  "password": "senha-do-usuario"
}
```

Regras:

- o e-mail deve ser válido;
- a senha deve ter entre 3 e 128 caracteres;
- campos adicionais são rejeitados;
- a conta é ativada imediatamente.

Resposta `201`:

```json
{
  "id": "a66b3b4b-018d-4121-959a-faccd0e58a31",
  "email": "usuario@exemplo.com"
}
```

Erros esperados:

- `409 REGISTRATION_UNAVAILABLE`: usuário já cadastrado;
- `422 INVALID_REQUEST`: corpo, e-mail ou senha inválidos;
- `429 RATE_LIMIT_EXCEEDED`: muitas tentativas.

### Login

```http
POST /api/v1/auth/login
Content-Type: application/json
```

Body:

```json
{
  "email": "usuario@exemplo.com",
  "password": "senha-do-usuario"
}
```

Resposta `200`:

```json
{
  "expires_in": 604800,
  "user": {
    "id": "a66b3b4b-018d-4121-959a-faccd0e58a31",
    "email": "usuario@exemplo.com"
  }
}
```

O JWT é enviado separadamente no header `Set-Cookie`.

Erros esperados:

- `401 INVALID_CREDENTIALS`: e-mail ou senha incorretos;
- `422 INVALID_REQUEST`: corpo inválido;
- `429 RATE_LIMIT_EXCEEDED`: muitas tentativas;
- `503 AUTH_NOT_CONFIGURED`: configuração JWT indisponível.

A mensagem de credenciais inválidas é intencionalmente genérica para não
revelar se o e-mail existe.

### Consultar usuário autenticado

```http
GET /api/v1/auth/me
```

Exige o cookie de autenticação. Resposta `200`:

```json
{
  "id": "a66b3b4b-018d-4121-959a-faccd0e58a31",
  "email": "usuario@exemplo.com"
}
```

Sem um cookie válido, responde `401 INVALID_AUTHENTICATION`. O frontend usa
este endpoint para validar a sessão e restaurar os dados do usuário depois de
recarregar a página, sem persistir uma cópia em `localStorage`.

### Logout

```http
POST /api/v1/auth/logout
```

Expira o cookie `fds_access_token` e responde `204 No Content`, sem JSON. A
operação também responde com sucesso quando o cookie já está ausente ou
expirado. O frontend não deve tentar interpretar o corpo da resposta.

O backend valida a origem da requisição. Uma origem não autorizada responde
`403 CSRF_ORIGIN_REJECTED`; a URL exata do frontend publicado deve ser incluída
na configuração de CORS do backend.

### Listar usuários

```http
GET /api/v1/auth/users
```

Exige autenticação. Resposta `200`:

```json
[
  {
    "id": "a66b3b4b-018d-4121-959a-faccd0e58a31",
    "email": "usuario@exemplo.com"
  }
]
```

A API nunca retorna senha, hash ou JWT.

### Enviar uma FDS para análise

```http
POST /api/v1/analyses
Content-Type: multipart/form-data
```

Exige autenticação. O campo do `FormData` deve se chamar `file`.

Regras do arquivo:

- exatamente um arquivo;
- extensão `.pdf`;
- MIME `application/pdf`;
- assinatura interna de PDF válida;
- tamanho máximo de 50 MiB;
- máximo de 100 páginas;
- arquivos corrompidos não são aceitos;
- arquivos protegidos por senha não são aceitos.

O frontend não deve definir manualmente o header `Content-Type` no upload. O
navegador precisa incluir o boundary correto.

## Comportamento da análise

- A chamada pode levar aproximadamente 60 segundos.
- A infraestrutura executa somente uma análise pesada por vez.
- Não existe progresso percentual.
- Exibir um estado persistente como “Analisando documento”.
- Não fazer polling.
- Bloquear um novo envio enquanto a requisição atual estiver aberta.
- Em caso de `ANALYSIS_CAPACITY_EXCEEDED`, orientar o usuário a tentar novamente
  em instantes.

## Contrato da análise

```ts
type RuleStatus =
  | "conforme"
  | "nao_conforme"
  | "atencao"
  | "revisao_humana"
  | "nao_avaliavel";

type RuleFieldStatus =
  | "presente"
  | "vazio"
  | "nao_aplicavel"
  | "nao_disponivel"
  | "ausente"
  | "nao_identificado";

type AnalysisResponse = {
  api_version: "v1";
  rule_set_version: string;
  overall_status: RuleStatus;
  summary: {
    total: number;
    conforme: number;
    nao_conforme: number;
    conformity_percent: number;
    atencao: number;
    revisao_humana: number;
    nao_avaliavel: number;
  };
  document: {
    size_bytes: number;
    page_count: number;
    text_extraction_quality: "boa" | "parcial" | "insuficiente";
    text_page_count: number;
    empty_page_count: number;
    failed_page_count: number;
    ocr_attempted_page_count: number;
    ocr_page_count: number;
    low_confidence_ocr_page_count: number;
    ocr_average_confidence: number | null;
  };
  sections: Array<{
    number: number;
    displayed_number: string;
    title: string;
    start_page: number;
    end_page: number;
    numbering_matches: boolean;
  }>;
  findings: Array<{
    rule_id: string;
    status: RuleStatus;
    section_number: number | null;
    requirement: string;
    normative_reference: string;
    message: string;
    correction: string | null;
    evidence: Array<{
      page: number;
      text: string;
      source_text: string;
      found: string;
      expected: string | null;
      correction: string | null;
      bounding_box: [number, number, number, number] | null;
    }>;
    fields: Array<{
      field_id: string;
      label: string;
      status: RuleFieldStatus;
      page: number | null;
      evidence: string | null;
      correction: string | null;
      bounding_box: [number, number, number, number] | null;
    }>;
    confidence: number | null;
  }>;
  warnings: Array<{
    code: string;
    message: string;
    pages: number[];
  }>;
  ai_assistance: {
    enabled: boolean;
    attempted: number;
    accepted: number;
    estimated_cost_usd: number | null;
    assessments: unknown[];
    rejections: unknown[];
  };
};
```

## Interpretação do resultado

### Resultado geral

`overall_status` representa o resultado consolidado:

- `conforme`: todas as regras foram consideradas conformes;
- `nao_conforme`: existe pelo menos uma não conformidade;
- `atencao`: existem pontos que precisam de atenção;
- `revisao_humana`: uma decisão depende do profissional responsável;
- `nao_avaliavel`: não houve qualidade ou evidência suficiente.

Prioridade visual e operacional:

1. `nao_conforme`
2. `revisao_humana`
3. `atencao`
4. `nao_avaliavel`
5. `conforme`

### Resumo e documento

`summary` contém a contagem de regras por status. `document` reúne métricas de
leitura, páginas e OCR. Quando `text_extraction_quality` for `parcial` ou
`insuficiente`, destacar que o resultado pode exigir revisão humana.

### Seções, achados e campos

- `sections` informa as seções detectadas e seus intervalos de página; não traz
  o texto integral.
- `findings` é a parte principal do relatório e já chega ordenada por seção e
  gravidade.
- Cada achado pode conter evidências, páginas, referência normativa, confiança e
  campos detalhados.
- `correction` deve ser `null` quando o achado estiver `conforme`; orientações de
  correção são exclusivas dos estados que exigem ação ou revisão.
- Mostrar página e evidência sempre que disponíveis.
- Um campo pode estar presente, vazio, ausente, não aplicável, não disponível ou
  não identificado.

### Gerar o PDF revisado

```http
POST /api/v1/analyses/review-pdf
Content-Type: multipart/form-data
```

O endpoint recebe novamente o arquivo original no campo `file` e retorna um PDF
com as marcações e o relatório anexado. A geração deve acontecer somente após o
clique do usuário. Manter o `File` em memória na tela de resultado, enviar
credenciais e não definir manualmente o `Content-Type` do `FormData`.

O backend não persiste o documento nem a análise. Depois de recarregar a página,
o usuário precisa selecionar o arquivo novamente.

### Avisos e assistência de IA

Todo item de `warnings` deve ficar visível. Avisos podem representar problemas
de OCR, baixa qualidade ou falhas de extração.

`ai_assistance` existe para estabilidade do contrato, mas atualmente a IA está
desativada. O frontend não deve depender desse recurso.

## Formato padrão de erro

```ts
type ApiError = {
  error: {
    code: string;
    message: string;
    details: Record<string, unknown>;
  };
};
```

Erros importantes do upload:

| HTTP | Código | Significado |
| ---: | --- | --- |
| 400 | `INVALID_MULTIPART` | FormData enviado incorretamente |
| 400 | `MULTIPLE_FILES_NOT_ALLOWED` | Mais de um arquivo |
| 401 | `INVALID_AUTHENTICATION` | Cookie ausente, inválido ou expirado |
| 403 | `CSRF_ORIGIN_REJECTED` | Origem do frontend não autorizada |
| 413 | `PDF_TOO_LARGE` | PDF acima de 50 MiB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | Extensão ou MIME inválidos |
| 422 | `INVALID_PDF` | PDF corrompido ou inválido |
| 422 | `ENCRYPTED_PDF` | PDF protegido por senha |
| 422 | `PAGE_LIMIT_EXCEEDED` | Mais de 100 páginas |
| 422 | `TEXT_EXTRACTION_FAILED` | Conteúdo ilegível |
| 429 | `RATE_LIMIT_EXCEEDED` | Limite de requisições atingido |
| 503 | `ANALYSIS_CAPACITY_EXCEEDED` | Outra análise está em execução |
| 503 | `RULES_NOT_CONFIGURED` | Catálogo de regras indisponível |
| 503 | `SERVICE_NOT_READY` | API ou banco indisponível |
| 504 | `ANALYSIS_TIMEOUT` | Tempo máximo excedido |

Não substituir indiscriminadamente a mensagem pública da API. Quando existir
uma orientação útil, complementar a mensagem com o próximo passo recomendado.

## Limites

- Cadastro e login: até 10 tentativas por IP a cada 60 segundos.
- Análise: até 5 solicitações por usuário a cada 60 segundos.
- Concorrência: uma análise pesada por vez.
- Timeout: 60 segundos.
- O `429` não possui atualmente header `Retry-After`; orientar nova tentativa em
  aproximadamente 60 segundos.

## CORS, cookies e publicação

O backend aceita apenas origens configuradas explicitamente. Antes da
publicação, a URL exata do frontend deve ser autorizada, incluindo protocolo,
domínio e porta.

### Diagnóstico de origem no desenvolvimento

Em 16/09/2026, requisições sem cookie e sem documento, com
`Origin: http://localhost:3001`, retornaram `403 CSRF_ORIGIN_REJECTED` em
`POST /api/v1/auth/logout` e `POST /api/v1/analyses`, tanto diretamente no
backend de produção quanto pelo proxy `/api/fds` do Next.js.

O cliente usa Axios com credenciais; o upload envia `FormData` com o campo
`file`, sem forçar `Content-Type`. O proxy preserva a origem recebida. O erro
reproduzido diretamente no backend aponta para sua validação de origem, não
para o PDF ou o parse da resposta de logout.

**Alteração solicitada ao backend:** autorizar a origem exata
`http://localhost:3001` na política de origens confiáveis/CSRF e na configuração
de CORS aplicável. Se houver listas separadas, verificar ambas. Não desativar
CSRF nem usar autorização irrestrita de origens. `localhost`, `127.0.0.1` e
portas diferentes são origens distintas; cadastrar somente as utilizadas.

Após a atualização, verificar logout `204` (inclusive sem cookie) e análise
com uma sessão válida. Sem autenticação, o teste de análise deve continuar
sendo recusado; autorizar a origem não dispensa o cookie. A URL de produção
do frontend também precisará de autorização explícita quando for definida.

O proxy do Next.js reduz a exposição da origem e simplifica a comunicação do
navegador, mas sua implementação precisa preservar corretamente os cookies e as
respostas do backend. Se o acesso direto ao backend for adotado no futuro,
revisar CORS e `SameSite` antes da mudança.

## Privacidade

- Não enviar conteúdo ou evidências da FDS para analytics.
- Não registrar o resultado completo no console em produção.
- Não persistir o PDF sem autorização.
- Não assumir que será possível restaurar o resultado após recarregar a página.
- Oferecer exportação somente quando o formato e a política de privacidade forem
  definidos explicitamente.
