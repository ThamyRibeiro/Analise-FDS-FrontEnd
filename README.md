<div align="center">
  <img src="./app/icon.svg" alt="Ícone do Análise FDS" width="72" height="72" />
  <h1>Análise FDS</h1>
  <p>Leitura documental mais clara, organizada e verificável.</p>
</div>

## Sobre o projeto

O **Análise FDS** é uma plataforma criada para apoiar a avaliação de Fichas com
Dados de Segurança conforme a ABNT NBR 14725:2023.

Uma FDS reúne muitas informações técnicas distribuídas por diferentes páginas e
seções. Conferir toda essa estrutura manualmente exige tempo e atenção. O projeto
organiza essa leitura e destaca os pontos que precisam ser revisados por um
profissional.

## Como funciona

1. O usuário entra na plataforma e seleciona uma FDS em PDF.
2. O documento é lido e sua estrutura é comparada com os critérios previstos.
3. As seções, os campos e as evidências encontradas são organizados.
4. A plataforma apresenta um resumo da análise e os achados do documento.
5. O usuário pode buscar, filtrar e consultar cada item com mais detalhes.

## Resultado da análise

Cada achado recebe uma situação que ajuda a orientar a revisão:

- **Conforme:** o requisito esperado foi identificado;
- **Não conforme:** o documento apresenta uma inconsistência verificável;
- **Atenção:** existe um ponto que merece conferência;
- **Revisão humana:** a conclusão depende de avaliação profissional;
- **Não avaliável:** não foi possível concluir com as informações disponíveis.

Além dos achados, o resultado mostra:

- as 16 seções identificadas na FDS;
- o intervalo de páginas de cada seção;
- os campos avaliados;
- as evidências que sustentam cada conclusão;
- a qualidade da leitura e da extração do texto;
- avisos sobre possíveis limitações do documento.

## Consulta do relatório

O relatório foi pensado para facilitar a revisão de documentos extensos. Os
achados podem ser pesquisados, filtrados por situação ou seção e divididos em
páginas menores.

Os totais apresentam apenas um panorama do documento. Ao abrir um achado, o
usuário encontra os campos relacionados, as páginas e os trechos usados como
evidência.

## Privacidade

O PDF é utilizado somente durante a análise solicitada. O documento, o texto
extraído e o resultado não são armazenados pelo frontend.

O relatório permanece disponível apenas enquanto a página está aberta. Depois
de recarregar ou sair da análise, é necessário enviar o documento novamente.

## Responsabilidade profissional

A plataforma é uma ferramenta de apoio e não substitui a avaliação de um
profissional de química. Seus resultados ajudam a localizar informações,
inconsistências e pontos de atenção, mas não representam aprovação automática,
certificação ou decisão técnica definitiva.
