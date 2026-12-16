# marcelosenna.com

Site pessoal e portfólio de Marcelo Senna, desenvolvedor de software. Código, textos e animações feitos por mim.

## Páginas

| Rota | O que tem |
| --- | --- |
| `/` | Nome e apresentação, centralizados na tela |
| `/about` | Sobre mim |
| `/portfolio` | Projetos separados em Backend, Fullstack e Frontend; o card abre um diálogo com a descrição |
| `/blog` | Ainda sem conteúdo e fora do menu |
| `/dream` | Página privada, acessível só com a chave definida em `DREAM_SECRET_KEY` |

## Destaques

- **Chuva de fundo** em canvas 2D: parte das gotas mira nos cards visíveis, com velocidade independente da taxa de atualização do monitor.
- **Gotas nos cards:** a chuva molha as thumbnails; as gotas escorrem, se juntam, pingam e reagem ao cursor.
- **Acessibilidade:** com "menos movimento" ligado no sistema, a chuva fica leve e as gotas param de escorrer.
- **Três temas:** claro, escuro e o do sistema, com a escolha salva no navegador.
- **Ícones e manifest** para favoritos e instalação na tela inicial.

## Tecnologias

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · componentes shadcn/ui (Radix UI) · lucide-react e react-icons · fontes Kaigo, Roboto Mono e Slabo 27px · deploy na Vercel.

## Como rodar

Requer Node.js e [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

A rota `/dream` precisa da variável `DREAM_SECRET_KEY` em um arquivo `.env.local`. O restante do site funciona sem ela.

| Comando | Para quê |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento com Turbopack |
| `pnpm build` | Build de produção |
| `pnpm start` | Serve o build |
| `pnpm lint` | ESLint (regras do Next e do TypeScript) |
| `pnpm typecheck` | Checagem de tipos |

Não rode `pnpm build` com o `pnpm dev` aberto: os dois usam a pasta `.next`.

## Estrutura

```
src/
  app/                  rotas, layout, ícones e manifest
  components/
    RainEffect.tsx      chuva do fundo
    WetGlass.tsx        gotas sobre os cards
    rain.ts             ligação entre a chuva e os cards
    Card.tsx            card de projeto
    CardDialog.tsx      detalhes do projeto
    Header.tsx, MenuList.tsx, Footer.tsx, SocialLinks.tsx, ThemeChanger.tsx
    ui/                 componentes shadcn/ui
  contexts/             tema
assets/                 fonte, originais dos ícones e arquivos fora de uso (não são publicados como estáticos)
public/                 imagens servidas pelo site
```

## Adicionar um projeto

Os projetos ficam na lista em `src/app/portfolio/page.tsx`. Cada um tem nome, tipo (`Backend`, `Fullstack` ou `Frontend`), descrição, até 4 tags e duas thumbnails de 1400×352 em `public/`:

- `thumbnail_black`: aparece no tema **claro**;
- `thumbnail_white`: aparece no tema **escuro**.

## Publicação

A Vercel publica automaticamente o que chega na branch `main`.
