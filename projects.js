/**
 * ==========================================================================
 * JOSHUA BRITO — BANCO DE DADOS DE PROJETOS REAIS (projects.js)
 * ==========================================================================
 * 3 projetos técnicos estruturados rigorosamente no modelo de 5 passos FIAP:
 *  1. Problema
 *  2. Abordagem & Arquitetura
 *  3. Resultado & Impacto
 *  4. Evidências
 *  5. Aprendizados
 */

window.PROJECTS_DATA = [
  {
    id: "zelo-saude-publica",
    index: "01",
    title: "Zelo — Plataforma Multiagente de Saúde Pública",
    subtitle:
      "Sistema multiagente de IA para triagem e consulta de disponibilidade em UBS públicas via web e WhatsApp",
    category: "IA & Automação",
    status: "Concluído",
    year: "2026",
    role: "Arquitetura Multiagente & Back-End",
    context: "Hackathon AKCIT Camp Nordeste / CESAR School",
    image: "./assets/zelo.jpg",
    visualPattern: "nodes",
    summary:
      "Sistema multiagente de IA para triagem e consulta de disponibilidade em UBS públicas via web e WhatsApp (Hackathon AKCIT Camp Nordeste / CESAR School).",
    problema:
      "Cidadãos enfrentam filas, desinformação e dificuldade para verificar a disponibilidade real de atendimentos e serviços nas Unidades Básicas de Saúde (UBS) públicas.",
    abordagem:
      "Arquitetura multiagente com Agente de Triagem e Sentinela Operacional utilizando RAG e Function Calling em Node.js para consultar dados operacionais com precisão, modelado como SaaS B2G.",
    resultado:
      "Protótipo funcional entregue durante o hackathon no CESAR School, acompanhado de Business Model Canvas (BMC), vídeo demo e pitch validado.",
    evidencias: {
      github: "https://github.com/Joshua-Brito/ZELO-AKCIT-CAMP",
      linkedin: "https://lnkd.in/p/d8dHxu8x",
      repoLabel: "ZELO-AKCIT-CAMP",
      note: "Repositório público no GitHub com documentação técnica completa, Business Model Canvas (BMC) e demonstração do protótipo."
    },
    aprendizados:
      "Orquestração de agentes de IA, uso de Function Calling para mitigar alucinações em dados críticos e estruturação de solução técnica voltada ao setor público.",
    stack: ["Node.js", "Antigravity AI", "RAG", "Function Calling", "GitHub"]
  },
  {
    id: "rede-conecta-voluntarios",
    index: "02",
    title: "Rede Conecta Voluntários",
    subtitle:
      "Plataforma web PWA para gestão de voluntariado, check-in digital, certificação e transparência (Projeto Integrador FICR)",
    category: "Sistemas Web",
    status: "Em Desenvolvimento",
    year: "2026",
    role: "Engenharia Full-Stack & Segurança",
    context: "Projeto Integrador ADS — FICR / Porto Digital",
    image: "./assets/rede-conecta-voluntarios.jpg",
    visualPattern: "matrix",
    summary:
      "Plataforma web PWA para gestão de voluntariado, check-in digital, certificação e transparência desenvolvida no Projeto Integrador de ADS (FICR / Porto Digital).",
    problema:
      "Organizações sociais e voluntários carecem de uma plataforma centralizada e transparente para conectar demandas reais, validar cadastros, registrar presença e emitir certificações confiáveis.",
    abordagem:
      "Estruturação em 4 épicos (cadastro/validação, matching, check-in digital e dashboards). Back-end em PostgreSQL/Supabase com Row Level Security (RLS), APIs Next.js 15 com controle RBAC, interface PWA mobile-first e testes com Vitest.",
    resultado:
      "Arquitetura completa construída em 5 etapas com segurança nativa a nível de linha no banco de dados e experiência instalável no celular.",
    evidencias: {
      github: "https://github.com/Joshua-Brito/Projeto_Integrador_FICR",
      repoLabel: "Projeto_Integrador_FICR",
      note: "Repositório Projeto_Integrador_FICR no GitHub, modelagem de entidades e suíte de testes automatizados com Vitest."
    },
    aprendizados:
      "Segurança de dados com RLS no PostgreSQL, controle de acesso RBAC, engenharia de requisitos em equipe e testes automatizados.",
    stack: ["Next.js 15", "Supabase", "PostgreSQL", "RLS", "RBAC", "PWA", "Vitest"]
  },
  {
    id: "oportuniza-automacao",
    index: "03",
    title: "Oportuniza — Automação e Centralização de Oportunidades",
    subtitle:
      "Pipeline automatizado para captura, filtragem e organização centralizada de vagas e editais",
    category: "IA & Automação",
    status: "Concluído",
    year: "2026",
    role: "Automação & Integração de APIs",
    context: "Kick-off Porto Digital 2026.2",
    image: "./assets/oportuniza.jpg",
    visualPattern: "pixels",
    summary:
      "Pipeline automatizado para captura, filtragem e organização centralizada de vagas e editais utilizando Webhooks, n8n/Make e Notion API.",
    problema:
      "O acompanhamento manual de vagas, editais e oportunidades gerava perda de prazos e dispersão de informações entre diferentes canais.",
    abordagem:
      "Orquestração de fluxos automatizados conectando Webhooks, APIs REST e Node.js à Notion API para capturar, estruturar e categorizar oportunidades em tempo real.",
    resultado:
      "Eliminação da triagem manual repetitiva e centralização imediata de dados estruturados prontos para consulta.",
    evidencias: {
      github: "https://github.com/Joshua-Brito/oportuniza-mvp",
      linkedin: "https://lnkd.in/p/dXcbFRCA",
      repoLabel: "oportuniza-mvp",
      note: "Repositório oportuniza-mvp no GitHub com a arquitetura de fluxos e integrações via Webhooks."
    },
    aprendizados:
      "Integração entre plataformas via Webhooks, manipulação de payloads JSON em APIs REST e arquitetura orientada a eventos.",
    stack: ["Node.js", "n8n", "Make", "APIs REST", "Webhooks", "Notion API"]
  }
];
