# AGENTS.md: como manter este portfólio

Portfólio do Ryan Matheus em Next.js 16 (App Router), TypeScript, Tailwind v4, next-intl
(en padrão, pt, es) e GSAP 3.15. A direção visual é o **Manifesto de Despacho**: cada sistema
entregue aparece como uma carga liberada, com o manifesto carimbado em cada posto. Os detalhes
estão em `DESIGN.md` (sistema visual) e `PRODUCT.md` (verdade do produto e regras de conteúdo).

## Onde mexer

| Quero mudar… | Arquivo |
|---|---|
| Texto do hero e dos 3 cases da home | `messages/<idioma>/manifest.json` |
| Sobre, formação, outros projetos, FAQ, contato | `messages/<idioma>/lower.json` |
| Páginas de case (`/work/<slug>`) | `messages/<idioma>/case.json` e `messages/<idioma>.json` → `work.<slug>` |
| Serviços (sites, sistemas, vídeos e imagens com IA) | `messages/<idioma>/lower.json` → `services` e `src/components/lower/Services.tsx` (vídeo em `public/video/`) |
| Navegação, metadados, nomes e tipos dos projetos | `messages/<idioma>.json` |
| E-mail, WhatsApp, LinkedIn, GitHub, domínio, headline | `src/content/site.ts` |
| Adicionar ou editar projetos | `src/content/projects.ts` (+ nome e tipo nos 3 `messages/<idioma>.json`, + print em `public/shots/`) |
| Cores, tipos, carimbos, linhas, botões | `src/styles/manifest.css` (tokens em `src/app/globals.css`) |
| Tempos e curvas de animação | `src/lib/motion.ts` (fonte única) |
| Hero e cases fixados (pin) da home | `src/components/manifest/` |
| Seções de baixo da home | `src/components/lower/` |
| Páginas de case | `src/app/[locale]/work/[slug]/page.tsx` e `src/components/case/` |

As mensagens são mescladas em `src/i18n/request.ts`. Toda frase existe nos três idiomas, com
as mesmas chaves e os mesmos fatos.

## Regras de design

- Fundo ardósia, tinta clara, **cobalto só para carimbo e ação**. Cantos retos, sem sombras,
  sem vidro, sem gradiente, sem brilho, sem verde.
- Carimbo (`Stamp`) só onde marca um estado verdadeiro (posto liberado, site no ar, documento
  registrado).
- Rótulos em mono (`.mf-code`) para códigos, números e rótulos. Botões e texto em Archivo.
- Motion (tudo em `src/lib/motion.ts`): entrada de 600 a 900ms em expo.out, carimbo em 180ms
  power4.out com o anel desenhado por DrawSVG. O nome sobe por linha com scramble. A partir de
  1024px os 3 cases são uma faixa horizontal fixada (pin + scrub) com parallax no print. As
  seções com fundo próprio entram com uma cunha diagonal (`.mf-wipe`). O cursor customizado e os
  botões magnéticos ficam em `Cursor.tsx`, só em mouse. O trilho de rota fica em `RouteRail.tsx`.
  O marquee de stack fica em `lower/Marquee.tsx`. O Flip home → case fica em `src/lib/shotFlip.ts`.
  Cada print vira um filme do site real rolando (`SiteReel.tsx`, arquivos em `public/reels/`,
  gravados com `node scripts/record-sites.mjs <slug>`).
  O hero mostra os projetos no ar em um baralho (`HeroDeck.tsx`; a ordem é `DECK` em `page.tsx`).
  Títulos h2 sobem por linha (`lower/LowerMotion.tsx`), a galeria abre por máscara
  (`lower/GalleryMotion.tsx`) e a rota do processo é desenhada pelo scroll (`lower/ProcessMotion.tsx`).
  O vídeo dos serviços é um loop mudo; o player nativo só é montado no clique (`lower/ServiceVideo.tsx`),
  porque os controles nativos travavam a rolagem.
  Os números dos fatos do hero contam até o valor real. Com `prefers-reduced-motion` ou sem JS,
  nada se move, os cases voltam a ser uma pilha e os carimbos já aparecem batidos.

## Regras de texto

- Nunca invente métricas, clientes, depoimentos, preços, prazos ou resultados.
- Nunca cite o nome de ferramenta de IA. Descreva o processo em termos gerais.
- Os 3 cases principais foram feitos pelo Ryan sozinho: nada de linguagem de equipe.
- Tom sóbrio e factual, em primeira pessoa. Sem travessão (—) em texto novo.
- Nada de CLT ou vaga. O título é só "Desenvolvedor Full Stack" (`meta.role`).

## Comandos

```bash
npm run dev          # desenvolvimento
npm run typecheck    # tsc --noEmit
npm run build        # build de produção
npm run launch-check # lista fatos que ainda faltam; use --strict para falhar o build
```

## Antes de publicar

1. `npm run typecheck` e `npm run build` com saída 0.
2. `npm run launch-check` sem pendências.
3. Conferir em 390px e 1440px, nos temas claro e escuro, e com "reduzir movimento" ligado.
4. Conferir que os três idiomas têm as mesmas chaves.
