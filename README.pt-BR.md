# Call Center / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de call center em Angular 19 + Tailwind: dashboard (chamadas, TMA, nível de serviço), softphone com discador e controles de chamada, fila de chamadas, agentes ao vivo, histórico com gravação mock e campanhas de discagem. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Softphone com discador e controles de chamada
- Filas e agentes ao vivo (status)
- Histórico de chamadas + gravação mock
- Dashboard: TMA, nível de serviço, abandono
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Atendimento: Softphone e fila
- Chamadas: Histórico e gravação
- Agentes: Status ao vivo
- Dashboard: TMA e nível de serviço

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `agente@callcenter.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, cc, layout, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/callcenter-react
- Vue 3: https://github.com/danilo62x/callcenter-vue3
- Laravel 11: https://github.com/danilo62x/callcenter-laravel
- HTML estático: https://github.com/danilo62x/callcenter-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
