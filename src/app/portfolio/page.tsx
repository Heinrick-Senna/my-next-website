"use client";

import Card, { IProjectCard } from "@/components/Card";
import { useState } from "react";
import { motion } from "framer-motion";
import CardDialog from "@/components/CardDialog";

const projects: IProjectCard[] = [
  {
    name: "Integração de ERP para BPO",
    projectType: "Backend",
    thumbnail_white: "/thumbnails/pll-dark.png",
    thumbnail_black: "/thumbnails/pll-light.jpg",
    description: (
      <>
        <p>
          Criei e mantenho a API que liga o sistema B2B/BPO do{" "}
          <a className="text-blue-600" target="_blank" href="https://grupopll.com.br">
            Grupo PLL
          </a>{" "}
          ao ERP da empresa. O primeiro commit é meu, de agosto de 2024, e assino cerca de 720 dos
          950 commits do repositório. A API envia ao ERP os cadastros de produtos, clientes,
          categorias, famílias, modelos e endereços de estoque. Ela também cuida do ciclo de peças da
          ordem de serviço no laboratório (pedido, reserva, casamento de frações, cancelamento e troca
          de BOM) e gera os relatórios de CMV.
        </p>
        <p>
          A stack é Node.js com NestJS e TypeScript, sobre MySQL com SQL escrito à mão. Há um banco
          master e um banco por empresa, e a conexão troca de banco conforme a OS. A API autentica no
          ERP via OAuth (Keycloak) e grava os relatórios em planilhas Excel no S3, entregues por URL
          pré-assinada. A documentação fica no Swagger. Roda em Docker, com testes unitários em Jest.
        </p>
        <p>
          O maior desafio foi manter o MySQL e o ERP consistentes numa mesma operação. Reservar ou
          mover uma peça altera os dois sistemas, e um rollback no banco não desfaz o que já foi
          gravado no ERP. Para isso, criei um registro de compensações ligado à transação: cada efeito
          confirmado no ERP guarda a sua ação inversa, e no rollback essas ações rodam em ordem
          reversa.
        </p>
        <p>
          Nos cadastros, montei uma classe base de filas que todas as entidades usam. Antes de cada
          envio, ela remonta o payload a partir do estado atual do cadastro. Ela também tem prioridade
          por fila, para que uma carga em massa não passe na frente do que chegou depois, e um
          processamento em lotes com parada e acompanhamento de progresso.
        </p>
        <p>
          No deploy, montei o pipeline (primeiro no Jenkins, hoje no GitHub Actions): atualiza o
          código, roda os testes num container descartável e só então troca o container de produção.
          As falhas viram anotações no Grafana.
        </p>
      </>
    ),
    projectTags: ["Node.js", "NestJS", "MySQL", "Docker"],
  },
  {
    name: "Integrações de Ordens de Serviço BPO-B2B",
    projectType: "Backend",
    thumbnail_white: "/thumbnails/integracoes-os-dark.webp",
    thumbnail_black: "/thumbnails/integracoes-os-light.webp",
    description: (
      <>
        <p>
          São duas APIs em NestJS que ligam o BPO de sinistros do Grupo PLL aos sistemas de
          seguradoras parceiras. Elas recebem ou buscam avisos de sinistro, criam o protocolo no BPO,
          abrem a ordem de serviço no ERP e devolvem status, eventos e documentos para a seguradora.
        </p>
        <p>
          A stack é Node.js com NestJS e TypeScript, MySQL e AWS S3 para os anexos. A autenticação usa
          JWT com controle por perfil, e a documentação dos endpoints está no Swagger. Uma das
          integrações recebe os avisos da seguradora por webhook e responde nas APIs REST dela. A
          outra consulta a API da plataforma de sinistros do parceiro, autenticada via AWS Cognito, e
          completa o fluxo com consulta de IMEI e de CEP nos Correios.
        </p>
        <p>
          O processamento é feito em filas no próprio MySQL, com etapas separadas para protocolo, OS,
          eventos, arquivos e jornada do cliente. Cada item guarda quando foi processado, se deu certo
          e o motivo da falha, e há endpoints para reprocessar itens.
        </p>
        <p>
          O problema que mais aparece no histórico foi a concorrência no banco. Corrigi deadlocks
          fazendo a validação de documentos obrigatórios e a mudança de status da OS rodarem na mesma
          conexão e transação, com rollback em caso de erro, e passei a fazer as chamadas externas
          antes de abrir a transação. O deploy em produção e homologação usa Docker Compose, com os
          testes Jest rodando antes de subir.
        </p>
      </>
    ),
    projectTags: ["Node.js", "NestJS", "TypeScript", "MySQL"],
  },
  {
    name: "Viral Analytics PLL Music",
    projectType: "Fullstack",
    thumbnail_white: "/thumbnails/pll-tiktok-dark.webp",
    thumbnail_black: "/thumbnails/pll-tiktok-light.webp",
    description: (
      <>
        <p>
          Desenvolvi o Viral Analytics, um painel web multi-empresa para acompanhar o desempenho de
          contas do TikTok: visualizações, curtidas, comentários, compartilhamentos, seguidores e
          crescimento por período. As contas são conectadas por OAuth com o TikTok, direto pelo
          painel ou por um link de convite enviado ao dono da conta, e podem ser agrupadas em
          campanhas (com hashtags e orçamento) e contratados (com meta diária de vídeos).
        </p>
        <p>
          A aplicação é feita em Next.js 16 (App Router) com React 19 e TypeScript, MySQL 8 sem ORM,
          autenticação com NextAuth v5 e interface em Tailwind CSS, shadcn/ui e Recharts. A
          integração com o TikTok usa Login Kit e Display API com OAuth 2.0 + PKCE e renovação
          automática de tokens. Roda em Docker num servidor EC2, com cron chamando as rotas de coleta,
          e também funciona como PWA.
        </p>
        <p>
          O maior desafio foi o volume do histórico de métricas. Troquei a tabela de snapshots
          intradiários por um rollup diário (uma linha por vídeo por dia), pré-calculei os baselines
          de 7 e 30 dias num cron noturno e criei um agregado diário por conta, dia e conjunto de
          hashtags. Com o agregado, a timeline de 7 dias do painel caiu de 75–91 s para cerca de
          0,6–1,5 s.
        </p>
        <p>
          O agregado por conjunto de hashtags permite filtrar a timeline por uma ou várias hashtags
          sem contar o mesmo vídeo duas vezes. Resumo na tela, exportação em PDF e planilha CSV usam a
          mesma função de cálculo, então os três mostram os mesmos números, incluindo o CPMV quando a
          campanha tem orçamento. O painel também ranqueia os contratados pelas views no período.
        </p>
      </>
    ),
    projectTags: ["Next.js", "React", "TypeScript", "MySQL"],
  },
  {
    name: "Meta Cloud API PLL",
    projectType: "Backend",
    thumbnail_black: "/thumbnails/pll-meta-light.webp",
    thumbnail_white: "/thumbnails/pll-meta-dark.webp",
    description: (
      <>
        <p>
          Desenvolvi a API que concentra o envio e o recebimento de mensagens de WhatsApp do Grupo PLL
          pela API oficial da Meta (WhatsApp Cloud API). Ela monta e envia as notificações a partir
          de templates aprovados na Meta, recebe os webhooks de status e de mensagens e repassa as
          conversas para a plataforma de atendimento. Sou autor de 210 dos 213 commits do
          repositório, de dezembro de 2024 até hoje.
        </p>
        <p>
          A stack é Node.js com NestJS e TypeScript, MySQL, Axios para a Graph API da Meta e
          autenticação JWT com controle de papéis por endpoint. Os disparos ficam numa fila no banco:
          rotinas SQL cadastradas inserem as mensagens, e a API lê a fila, valida cada item, preenche
          as variáveis do template com dados da ordem de serviço, aplica a bad list e envia. Falhas
          ficam gravadas com o tipo de erro, e os erros internos voltam para uma fila de reenvio.
        </p>
        <p>
          O desafio que mais pesou foi a confiabilidade do webhook. A Meta pode entregar a mesma
          notificação mais de uma vez, e a plataforma de atendimento nem sempre responde. Implementei
          deduplicação atômica no MySQL, passei a responder à Meta na hora e a entregar ao atendimento
          em segundo plano com nova tentativa, e na subida da aplicação reenvio o que ficou pendente
          nas últimas 24 horas.
        </p>
        <p>
          As regras de envio ficam no banco, não no código. Templates, SQL de variáveis, gatilhos e
          tipos de serviço permitidos são cadastrados em tabelas, e os templates são sincronizados com
          a Meta automaticamente. Assim um template novo entra em uso sem alterar a API. O deploy roda
          em Docker, disparado por GitHub Actions.
        </p>
      </>
    ),
    projectTags: ["Node.js", "NestJS", "TypeScript", "MySQL"],
  },
  {
    name: "Meta Cloud API Webstore",
    projectType: "Backend",
    thumbnail_black: "/thumbnails/webstore-meta-light.webp",
    thumbnail_white: "/thumbnails/webstore-meta-dark.webp",
    description: (
      <>
        <p>
          Criei a API que liga a plataforma de e-commerce Webstore à API oficial do WhatsApp da Meta
          (WhatsApp Cloud API). Ela conecta o WhatsApp Business de cada lojista pelo Embedded Signup
          da Meta, cadastra e acompanha a aprovação dos templates de mensagem, envia mensagens aos
          clientes das lojas e recebe os webhooks da Meta. Escrevi a base do projeto em agosto de
          2026, com os módulos de conexão, envio, templates, webhook, janela de 24 horas e os testes.
        </p>
        <p>
          A stack é Node.js com NestJS e TypeScript, Axios para a Graph API da Meta, Handlebars para
          a tela de conexão e Jest com Supertest nos testes. O serviço não usa banco de dados: o
          lojista recebe as próprias credenciais da Meta ao conectar, e a Webstore as guarda e reenvia
          em cada chamada. O pouco estado local (a janela de atendimento de 24 horas por cliente) fica
          em arquivo JSON num volume. Roda em Docker, servindo HTTPS direto pelo Node.
        </p>
        <p>
          A conexão do lojista foi a parte com mais etapas. Depois do login no popup da Meta, a API
          troca o token curto por um de longa duração, descobre a conta do WhatsApp Business e o
          número, inscreve o aplicativo nessa conta e devolve tudo à Webstore. Também implementei o
          caminho de coexistência, em que o lojista conecta o mesmo número que já usa no aplicativo
          WhatsApp Business.
        </p>
        <p>
          O webhook valida a assinatura HMAC-SHA256 de cada chamada da Meta sobre o corpo bruto da
          requisição e, a cada mensagem de um cliente, renova a janela de 24 horas em que a loja pode
          responder com texto livre. Fora dessa janela, a API só aceita envio por template aprovado.
          Os logs passam por uma rotina que mascara tokens e credenciais em qualquer nível do objeto.
        </p>
      </>
    ),
    projectTags: ["Node.js", "NestJS", "TypeScript", "Docker"],
  },
  {
    name: "MCP PLL",
    projectType: "Backend",
    thumbnail_white: "/thumbnails/mcp-pll-dark.webp",
    thumbnail_black: "/thumbnails/mcp-pll-light.webp",
    description: (
      <>
        <p>
          O MCP PLL é um servidor Model Context Protocol (MCP) que permite a colaboradores do Grupo
          PLL usar assistentes de IA, como o Claude, para consultar e operar sistemas internos: ordens
          de serviço do ERP, tarefas de suporte, relatórios de CMV de peças, observabilidade no
          Grafana e código no GitHub. Desenvolvi o projeto sozinho: sou o autor de todos os 43
          commits do repositório.
        </p>
        <p>
          O servidor foi escrito em NestJS com TypeScript sobre o SDK oficial do MCP, com transporte
          Streamable HTTP e MySQL como banco. O login é delegado ao ERP por um fluxo OAuth 2.0: o ERP
          autentica o usuário e devolve um código assinado com HMAC-SHA256, que o servidor valida e
          troca por um JWT RS256 com refresh token rotativo. Também atuo como cliente MCP de um
          container do Grafana MCP e reexponho as ferramentas dele sob o meu controle de acesso.
        </p>
        <p>
          O principal desafio foi o controle de acesso. As permissões ficam no banco, por perfil do
          colaborador, com dois escopos por ferramenta (uso e leitura do código-fonte). As
          ferramentas sem permissão nem aparecem para o usuário, e a autorização é conferida a cada
          chamada, então uma revogação vale na hora, sem novo login.
        </p>
        <p>
          O diferencial é a governança: toda chamada de ferramenta é auditada (quem, quando,
          parâmetros com segredos mascarados, status e duração) antes de executar. Cada ferramenta é
          classificada pelo tipo de efeito, e as escritas têm caminho de rollback. Descrições e
          diretrizes da IA ficam no banco e mudam sem novo deploy, e o deploy em produção sai via
          GitHub Actions com testes antes da troca do container.
        </p>
      </>
    ),
    projectTags: ["Node.js", "NestJS", "TypeScript", "MySQL"],
  },
  {
    name: "Payment Gateway Webstore",
    projectType: "Backend",
    thumbnail_white: "/thumbnails/payment-gateway-dark.webp",
    thumbnail_black: "/thumbnails/payment-gateway-light.webp",
    description: (
      <>
        <p>
          Serviços que conectam a plataforma de e-commerce Webstore aos meios de pagamento PagSeguro e
          Rede (e.Rede). Cada integração é uma API própria: recebe o pedido no formato da Webstore,
          traduz para a API do provedor e devolve a resposta num contrato único que a plataforma já
          entende. Escrevi a maior parte dos commits dos dois repositórios: a integração PagSeguro
          entre janeiro e março de 2024 e a integração Rede entre dezembro de 2025 e fevereiro de
          2026.
        </p>
        <p>
          As duas APIs usam Node.js, NestJS e TypeScript, com Axios. No PagSeguro implementei Pix (QR Code e
          copia-e-cola), boleto e cartão de crédito com parcelamento, cálculo de parcelas pelo BIN do
          cartão e captura posterior de cobranças pré-autorizadas. Na Rede implementei crédito e
          débito, com parcelamento de 2 a 12 vezes.
        </p>
        <p>
          Os dois serviços conectam a conta do lojista por OAuth 2.0. No PagSeguro uso authorization
          code com renovação de token; na Rede, client credentials, com um link de autorização
          assinado por JWT que expira em 1 hora. Os dados do cartão no PagSeguro são criptografados
          no navegador com o SDK do provedor, então o número do cartão não passa aberto pelo backend.
        </p>
        <p>
          A parte com mais detalhes foi traduzir as regras de cada provedor para um contrato só:
          mapear status e códigos de retorno para pago, aguardando e cancelado, ajustar dados de
          entrada e repetir automaticamente a transação sem soft descriptor quando a conta do lojista
          não tem esse recurso. Cada pedido gera um log de auditoria com dados pessoais, de cartão e
          tokens mascarados.
        </p>
      </>
    ),
    projectTags: ["Node.js", "NestJS", "TypeScript", "Axios"],
  },
  {
    name: "Scraping Precificação",
    projectType: "Backend",
    thumbnail_white: "/thumbnails/scraping-pll-dark.webp",
    thumbnail_black: "/thumbnails/scraping-pll-light.webp",
    description: (
      <>
        <p>
          Desenvolvi sozinho uma prova de conceito no Grupo PLL que coleta em vários e-commerces o
          preço de um aparelho, por modelo e memória, guarda o histórico de cada coleta e informa o
          menor e o maior preço encontrado, com a loja e o link do anúncio.
        </p>
        <p>
          O sistema é uma API em Python com FastAPI. Um worker dentro da própria API processa uma
          fila em MySQL, executando uma coleta por vez. Infelizmente não posso dar mais detalhes de 
          como a aplicação funciona. Mas é uma das aplicações mais interessante e sólida que já trabalhei. 
        </p>
        <p>
          O desafio principal foi confiar no dado coletado. As buscas das lojas devolvem acessórios,
          outros modelos e aparelhos usados marcados como novos, então escrevi um filtro de modelo
          exato e regras que aceitam só aparelhos novos lacrados. Para cada loja e memória, só os dois
          anúncios mais baratos e os dois mais caros são abertos, o que reduz o número de acessos.
        </p>
      </>
    ),
    projectTags: ["Python", "FastAPI", "MySQL"],
  },
  {
    name: "Deal Copilot Integrations",
    projectType: "Fullstack",
    thumbnail_black: "/thumbnails/deal-copilot-light.webp",
    thumbnail_white: "/thumbnails/deal-copilot-dark.webp",
    description: (
      <>
        <p>
          O Deal Copilot é um SaaS multi-tenant de copiloto de vendas com IA para times de vendas B2B:
          acompanha cada negociação ao longo de uma jornada do comprador configurável, lê as
          interações (WhatsApp, e-mail, agenda e reuniões gravadas) e propõe atualizações do deal.
          Montei a base no Supabase, subi o ambiente na VPS, defini o processo de deploy e criei 
          sozinho a suíte de testes de ponta a ponta.
        </p>
        <p>
          A plataforma usa TanStack Start (SSR full-stack com React 19) sobre Supabase (Postgres, Auth
          e RLS), com IA via AI SDK em OpenAI e Gemini (Configurável por tenant). As integrações ficam em
          serviços separados em containers Docker atrás de um Nginx: o WhatsApp entra por uma
          instância própria da Evolution API, com webhook autenticado e importação do histórico;
          e-mail e agenda do Outlook entram pelo Microsoft Graph com OAuth2 por conexão; e dois
          serviços Node.js gravam e transcrevem reuniões do Teams e do Google Meet sem entrar na
          chamada. Um serviço à parte sincroniza com a Kommo, primeiro CRM suportado.
        </p>
        <p>
          O diferencial está nos testes: criei a suíte E2E com Playwright, com 47 specs e cerca de 148
          casos, que sobe um Supabase local descartável a cada rodada e um servidor mock com estado no
          lugar de OpenAI, Gemini, Google, Microsoft, Evolution e dos gravadores. O próprio teste faz
          o papel do celular, e um agendador em grafo ordena os specs por dependência e exclusão
          mútua, rodando em paralelo.
        </p>
        <p>
          Um desafio concreto foi não perder nem duplicar mensagens do WhatsApp. Na reconciliação do histórico, mensagens
          importadas do export do WhatsApp (que não tem id nem fuso) são casadas com as que a
          Evolution devolve por contato, direção, minuto e corpo normalizado.
        </p>
      </>
    ),
    projectTags: ["TypeScript", "TanStack Start", "Supabase", "Playwright"],
  },
  {
    name: "Meu Website Pessoal",
    projectType: "Frontend",
    thumbnail_black: "/thumbnails/next-light.webp",
    thumbnail_white: "/thumbnails/next-dark.webp",
    description: (
      <>
        <p>
          Este é o meu site pessoal de portfólio. Fiz sozinho o código, os textos e as animações. Ele
          tem a página inicial, a página &quot;Sobre&quot;, o portfólio de projetos separado em
          Fullstack, Frontend e Backend, e uma página de blog.
        </p>
        <p>
          Usei Next.js 15 com App Router, React 19, TypeScript e Tailwind CSS, além de componentes no
          padrão shadcn/ui (Radix UI). As páginas de conteúdo não buscam dados nem leem a requisição,
          então o Next.js as pré-renderiza como estáticas no build.
        </p>
        <p>
          A parte mais trabalhosa foi o fundo animado de chuva, desenhado num canvas 2D com
          requestAnimationFrame. São cerca de 100 gotas com velocidade, tamanho e opacidade
          aleatórios. Quando uma gota chega ao fim da página, ela solta partículas de respingo que
          somem aos poucos e volta a cair do topo. A cor da chuva acompanha o tema ativo.
        </p>
        <p>
          O site tem três temas: claro, escuro e o do sistema. A escolha fica salva no navegador e,
          no modo sistema, o site acompanha a preferência do sistema operacional em tempo real. Nos
          cards do portfólio, as miniaturas trocam de versão conforme o tema, e as tecnologias do
          projeto aparecem quando o mouse passa por cima. As imagens foram geradas com IA e editadas
          no Photoshop CS6 para seguirem o mesmo padrão visual.
        </p>
      </>
    ),
    projectTags: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    name: "Micro-Frontend Theme",
    projectType: "Frontend",
    thumbnail_white: "/thumbnails/micro-frontend-dark.webp",
    thumbnail_black: "/thumbnails/micro-frontend-light.webp",
    description: (
      <>
        <p>
          Desenvolvi as duas partes de um tema em micro-frontend para a plataforma de e-commerce
          Webstore: os módulos HTML do tema e a CLI <code>ws</code>, o motor que compila esses módulos
          na página da loja e leva o tema da máquina do desenvolvedor até a publicação. A CLI
          substituiu os scripts Node avulsos do framework anterior; nela fiz 72 dos 76 commits.
        </p>
        <p>
          A CLI é escrita em Node.js e publicada como pacote npm. Usei yargs para os comandos e
          Inquirer.js para menus e confirmações no terminal, axios para falar com as APIs da
          Webstore, live-server para o servidor local com recarga automática e SVGO para otimizar
          ícones. Ela também integra com Git: quando a loja tem um repositório configurado, a CLI
          clona o tema e faz commit e push antes do deploy.
        </p>
        <p>
          O tema é dividido em micro-frontends: páginas-estrutura (home, listagem, produto, carrinho,
          checkout, área do cliente), includes (topo, rodapé, barras laterais) e módulos com HTML, CSS
          e JS próprios, versão própria e as etapas da loja em que carregam. O desafio foi reproduzir
          localmente a página real da loja: a CLI envia o tema para a loja em modo de edição remota,
          recebe a página renderizada, injeta os módulos da etapa atual, aplica as cores do lojista e
          serve o resultado em localhost, recompilando a cada navegação.
        </p>
        <p>
          O diferencial é o ciclo completo no terminal: configurar com o token da loja, baixar o
          tema, editar com preview da loja real, criar módulos e preferências editáveis pelo lojista
          no painel e publicar, com versionamento Git opcional e atualização automática dos módulos
          padrão.
        </p>
      </>
    ),
    projectTags: ["Node.js", "JavaScript", "Inquirer.js", "yargs"],
  },
  {
    name: "Editor Drag & Drop Webstore",
    projectType: "Frontend",
    thumbnail_white: "/thumbnails/editor-dnd-dark.webp",
    thumbnail_black: "/thumbnails/editor-dnd-light.webp",
    description: (
      <>
        <p>
          Desenvolvi o editor visual em que os lojistas da plataforma de e-commerce Webstore montam a
          página inicial da loja: arrastam seções (banners, carrosséis de produtos, fabricantes,
          newsletter, imagem, vídeo), reordenam, editam textos, cores, fontes e logo, e salvam tudo
          sem escrever código. Fiz praticamente todo o projeto: 394 dos 398 commits, entre novembro
          de 2022 e agosto de 2024.
        </p>
        <p>
          A stack é simples: JavaScript puro em classes, HTML com templates e CSS, sem framework nem
          bundler. A única biblioteca de terceiros é o vanilla-picker, usado no seletor de cores. O
          editor roda dentro da própria loja e usa o runtime de módulos do tema: cada seção arrastada
          vira uma tag de módulo, e o próprio módulo carrega os dados reais (produtos, banners,
          fabricantes) na hora.
        </p>
        <p>
          O desafio foi manter duas cópias da página sincronizadas. A página visível tem os controles
          de edição e os módulos já renderizados; uma cópia virtual, fora da tela, guarda só o HTML
          limpo que vai ser publicado. Cada ação do lojista é aplicada nas duas. Em cima disso fiz o
          desfazer/refazer com cópia profunda que também clona elementos do DOM. No salvamento, o
          editor mede cada seção e grava a altura mínima e as dimensões das imagens no HTML final,
          para a loja publicada carregar sem deslocamento de layout (CLS).
        </p>
        <p>
          O diferencial é a pré-visualização ser a própria loja, com os dados reais e o CSS do tema
          recalculado a cada mudança de preferência, nas versões desktop e mobile. Junto vão paletas
          de cores prontas por tema, dicas e vídeos de ajuda por seção e uma rotina que corrige
          layouts salvos por versões anteriores do editor.
        </p>
      </>
    ),
    projectTags: ["JavaScript", "HTML", "CSS", "vanilla-picker"],
  },
  {
    name: "Integração TikTok Shop",
    projectType: "Backend",
    thumbnail_white: "/thumbnails/tiktok-shop-dark.webp",
    thumbnail_black: "/thumbnails/tiktok-shop-light.webp",
    description: (
      <>
        <p>
          Desenvolvi a integração entre a plataforma de e-commerce Webstore e o marketplace TikTok
          Shop. O serviço recebe as chamadas da Webstore e as traduz para a API do TikTok: conexão da
          loja, cadastro e atualização de produtos, listagem e detalhe de pedidos e envio da nota
          fiscal.
        </p>
        <p>
          A aplicação é feita em NestJS com TypeScript e organizada em módulos de autorização,
          produtos e pedidos. Todas as chamadas ao TikTok passam por um cliente HTTP próprio,
          construído sobre o Axios, que assina cada requisição com HMAC-SHA256 seguindo o algoritmo
          oficial da plataforma. A conexão da loja usa o fluxo OAuth do TikTok, com troca do código
          de autorização por tokens e endpoint de renovação.
        </p>
        <p>
          O ponto mais trabalhoso foi converter o produto da Webstore no formato do TikTok:
          categorias em árvore até a folha, atributos obrigatórios por categoria, marca, depósito
          padrão, upload de imagens e variações. Também usei o GTIN (EAN) como o código UPC exigido
          pelo TikTok.
        </p>
        <p>
          No lado dos pedidos, a integração traduz os status da Webstore para os status do TikTok e
          faz o upload da NF-e em XML, exigência para vender no Brasil. Um módulo de logs registra as
          chamadas de entrada e de saída para facilitar o diagnóstico de problemas.
        </p>
      </>
    ),
    projectTags: ["Node.js", "NestJS", "TypeScript", "TikTok Shop API"],
  },
];

const SECTIONS: IProjectCard["projectType"][] = ["Backend", "Fullstack", "Frontend"];

export default function Portfolio() {
  const [selectedProject, setSelectedProject] = useState<IProjectCard | null>(null);

  return (
    <>
      <div className="flex flex-col gap-16 w-full max-w-7xl px-4">
        {SECTIONS.map((section) => {
          const sectionProjects = projects.filter((p) => p.projectType === section);
          if (sectionProjects.length === 0) return null;

          return (
            <section key={section} className="flex flex-col gap-3">
              <motion.h2
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="tracking-[0.06em] text-[3.375rem]/10 pb-2 relative"
              >
                {section}
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
                  className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-current"
                />
              </motion.h2>
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-80px" }}
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8"
              >
                {sectionProjects.map((project) => (
                  <motion.div
                    key={project.name}
                    variants={{
                      hidden: { opacity: 0, y: 40 },
                      show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
                    }}
                  >
                    <Card data={project} onClick={() => setSelectedProject(project)} />
                  </motion.div>
                ))}
              </motion.div>
            </section>
          );
        })}
      </div>

      <CardDialog selectedProject={selectedProject} setSelectedProject={setSelectedProject} />
    </>
  );
}

