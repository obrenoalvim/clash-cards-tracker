[English](README.md) | Português

# Clash Cards Tracker

[![CI](https://github.com/obrenoalvim/clash-cards-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/obrenoalvim/clash-cards-tracker/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live:** [clash-cards-tracker.vercel.app](https://clash-cards-tracker.vercel.app/)

Aplicação web em React + TypeScript para acompanhar sua coleção de cartas do evento **Clash of Cards** Temporada 2 (Clash of Clans, 1 a 31 de janeiro de 2027). Busque, filtre e marque as cartas que você já tem — tudo salvo localmente no navegador, sem backend.

## Visão Geral
- Grade com as 61 cartas do evento (24 Equipamentos Comuns, 19 Equipamentos Épicos, 12 Mascotes e 6 Heróis), com ícones reais resolvidos via API do Fandom Wiki.
- Seletor de idioma (EN/PT/ES) no header — nomes das cartas ficam em inglês (como no jogo), o resto da interface traduz.
- Clique em qualquer parte de uma carta para marcá-la como coletada; use +/- para registrar duplicatas.
- Progresso geral, progresso por categoria e marcos de recompensa (10/20/30/40/50/61 cartas), espelhando os números do evento.
- Compartilhe sua coleção via link (estado codificado na URL, sem servidor).

## Funcionalidades
- Busca por nome da carta ou do herói e filtros por status (todas / coletadas / faltando) e categoria.
- Persistência local via `localStorage` — sua coleção continua salva ao fechar o navegador.
- Link de compartilhamento somente-leitura (`#c=...`) para mostrar sua coleção a outra pessoa. Quem abre vê quais trocas pode fazer com você.
- Até 10 contas, com sugestões de troca entre elas.
- Reset de coleção com opção de desfazer.

## Tecnologias
- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- lucide-react (ícones)
- Arte das cartas vinda da [Clash of Clans Wiki](https://clashofclans.fandom.com)
- Uma página estática por idioma (`/`, `/pt/`, `/es/`), gerada no build por `src/seo.ts`

## Requisitos
- Node.js 18+ (recomendado para Vite 5)
- npm

## Instalação e Execução
```bash
# Instalar dependências
npm install

# Ambiente de desenvolvimento
npm run dev
# Abra http://localhost:5173

# Build de produção
npm run build

# Pré-visualização do build
npm run preview

# Lint, checagem de tipos e testes
npm run lint
npm run typecheck
npm run test
```

## Estrutura do Projeto
```
.
├─ index.html
├─ package.json
├─ src/
│  ├─ App.tsx                 # UI: header, filtros, grade de cartas, progresso
│  ├─ main.tsx                # Bootstrap da aplicação
│  ├─ seo.ts                 # Páginas por idioma e dados estruturados
│  ├─ index.css                # Tailwind + estilos globais
│  ├─ data/
│  │  └─ cards.ts             # As 61 cartas, metadados de categoria e recompensas
│  └─ vite-env.d.ts
├─ tailwind.config.js
├─ postcss.config.js
├─ tsconfig*.json
└─ eslint.config.js
```

## Scripts Disponíveis
- `dev`: inicia o servidor de desenvolvimento (Vite)
- `build`: gera o bundle de produção
- `preview`: sobe um servidor para pré-visualizar o build
- `lint`: executa o ESLint
- `typecheck`: roda o `tsc --noEmit`
- `test`: roda os testes (Vitest) — hoje cobre a integridade do roster de 61 cartas

## Aviso
Projeto feito por fã, sem afiliação com a Supercell. Clash of Clans é marca registrada da Supercell. Ícones das cartas vêm do [Clash of Clans Wiki](https://clashofclans.fandom.com/wiki/Clash_of_Cards) (Fandom).

## Licença
[MIT](LICENSE)
