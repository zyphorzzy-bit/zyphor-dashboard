
/* =====================================
   ZYPHOR DASHBOARD
   PÁGINAS E MÓDULOS
===================================== */

const ZYPhorDashboard = {

  initialized: false,

  modules: {
    servers: {
      title: "Gerenciamento de servidores",
      description: "Selecione e gerencie seus servidores Discord.",
      cards: [
        ["Servidores conectados", "--", "Aguardando API"],
        ["Servidor selecionado", "Nenhum", "Selecione um servidor"],
        ["Permissões", "--", "Aguardando API"]
      ]
    },

    moderation: {
      title: "Central de moderação",
      description: "Ferramentas para manter seu servidor organizado.",
      cards: [
        ["Banimentos", "--", "Aguardando API"],
        ["Advertências", "--", "Aguardando API"],
        ["Membros em timeout", "--", "Aguardando API"]
      ],
      actions: [
        "Histórico de punições",
        "Gerenciamento de advertências",
        "Limpeza de mensagens",
        "Relatórios de moderação"
      ]
    },

    security: {
      title: "Central de segurança",
      description: "Configure as proteções automáticas do servidor.",
      cards: [
        ["Anti-Spam", "Desativado", "Aguardando configuração"],
        ["Anti-Raid", "Desativado", "Aguardando configuração"],
        ["Anti-Link", "Desativado", "Aguardando configuração"]
      ],
      actions: [
        "Anti-Flood",
        "Anti-Bot",
        "Anti-Mass Mention",
        "Proteção de cargos",
        "Proteção da equipe",
        "ZYPhor AI Vision"
      ]
    },

    tickets: {
      title: "Sistema de tickets",
      description: "Configure o atendimento e suporte.",
      cards: [
        ["Tickets abertos", "--", "Aguardando API"],
        ["Tickets fechados", "--", "Aguardando API"],
        ["Equipe de suporte", "--", "Aguardando API"]
      ],
      actions: [
        "Painel de abertura",
        "Categorias",
        "Cargos de suporte",
        "Registros de atendimento"
      ]
    },

    welcome: {
      title: "Sistema de boas-vindas",
      description: "Configure a chegada de novos membros.",
      actions: [
        "Mensagem de boas-vindas",
        "Canal de destino",
        "Imagem de boas-vindas",
        "Cargos automáticos"
      ]
    },

    automations: {
      title: "Central de automações",
      description: "Gerencie as tarefas automáticas do ZYPhor.",
      actions: [
        "Mensagens automáticas",
        "Agendamentos",
        "Ações programadas",
        "Regras automáticas"
      ]
    },

    economy: {
      title: "ZYPhor Economy",
      description: "Configure a economia virtual do servidor.",
      cards: [
        ["Moedas em circulação", "--", "Aguardando API"],
        ["Jogadores", "--", "Aguardando API"],
        ["Transações", "--", "Aguardando API"]
      ],
      actions: [
        "Configuração de moedas",
        "Loja virtual",
        "Inventário",
        "Recompensas",
        "Transferências"
      ]
    },

    battle: {
      title: "ZYPhor Battle System",
      description: "Configure o sistema de batalhas e forças.",
      actions: [
        "Configuração de batalhas",
        "Forças e unidades",
        "Classes e atributos",
        "Recompensas",
        "Histórico de batalhas"
      ]
    },

    music: {
      title: "ZYPhor Music",
      description: "Configure a experiência musical do servidor.",
      actions: [
        "Painel de reprodução",
        "Fila de músicas",
        "Canais de voz",
        "Permissões de reprodução",
        "Configurações de volume"
      ]
    },

    levels: {
      title: "Níveis e recompensas",
      description: "Configure progressão e benefícios.",
      actions: [
        "Sistema de XP",
        "Cargos por nível",
        "Cartões de ranking",
        "Recompensas",
        "Classificação"
      ]
    },

    creator: {
      title: "ZYPhor Creator",
      description: "Ferramentas para criadores de conteúdo.",
      actions: [
        "Perfil de criador",
        "Portfólio",
        "Divulgação de publicações",
        "Estatísticas",
        "Calendário de conteúdo",
        "Parcerias"
      ]
    },

    statistics: {
      title: "Estatísticas",
      description: "Acompanhe o desempenho do servidor.",
      cards: [
        ["Membros", "--", "Aguardando API"],
        ["Mensagens", "--", "Aguardando API"],
        ["Atividade", "--", "Aguardando API"]
      ]
    },

    integrations: {
      title: "Integrações",
      description: "Gerencie as conexões do ZYPhor.",
      actions: [
        "Discord",
        "ZYPhor API",
        "Supabase",
        "Serviços externos"
      ]
    },

    settings: {
      title: "Configurações do servidor",
      description: "Personalize o funcionamento do ZYPhor.",
      actions: [
        "Prefixo do servidor",
        "Idioma",
        "Canais de registro",
        "Permissões",
        "Preferências"
      ]
    }
  },

  init() {
    if (this.initialized) return;

    document.addEventListener("zyphor:pageChanged", (event) => {
      this.render(event.detail.page);
    });

    this.initialized = true;
  },

  render(page) {
    const container = document.getElementById("pageContent");

    if (!container) return;

    if (page === "overview") {
      this.renderOverview();
      return;
    }

    const module = this.modules[page];

    if (!module) return;

    container.replaceChildren();

    const heading = document.createElement("div");
    heading.className = "section-heading";

    const information = document.createElement("div");

    const title = document.createElement("h2");
    title.textContent = module.title;

    const description = document.createElement("p");
    description.textContent = module.description;

    information.append(title, description);
    heading.appendChild(information);
    container.appendChild(heading);

    if (module.cards?.length) {
      const grid = document.createElement("div");
      grid.className = "stats-grid";

      module.cards.forEach(([label, value, detail]) => {
        const card = document.createElement("article");
        card.className = "stat-card";

        const cardLabel = document.createElement("span");
        cardLabel.className = "stat-label";
        cardLabel.textContent = label;

        const cardValue = document.createElement("strong");
        cardValue.textContent = value;

        const cardDetail = document.createElement("small");
        cardDetail.textContent = detail;

        card.append(cardLabel, cardValue, cardDetail);
        grid.appendChild(card);
      });

      container.appendChild(grid);
    }

    if (module.actions?.length) {
      const card = document.createElement("article");
      card.className = "dashboard-card module-actions";

      const cardTitle = document.createElement("h3");
      cardTitle.textContent = "Recursos disponíveis";

      const list = document.createElement("div");
      list.className = "quick-actions";

      module.actions.forEach((action) => {
        const button = document.createElement("button");
        button.type = "button";
        button.disabled = true;
        button.textContent = action + " — Em preparação";
        list.appendChild(button);
      });

      card.append(cardTitle, list);
      container.appendChild(card);
    }

    const notice = document.createElement("div");
    notice.className = "dashboard-card module-notice";

    const noticeTitle = document.createElement("strong");
    noticeTitle.textContent = "Conexão com a API pendente";

    const noticeText = document.createElement("p");
    noticeText.textContent =
      "Esta seção já possui sua estrutura visual. As configurações reais serão habilitadas quando a API do ZYPhor estiver conectada.";

    notice.append(noticeTitle, noticeText);
    container.appendChild(notice);
  },

  renderOverview() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();

    const banner = document.createElement("div");
    banner.className = "welcome-banner";

    const title = document.createElement("h2");
    title.textContent = "Controle seu servidor.";

    const description = document.createElement("p");
    description.textContent =
      "Gerencie os recursos do ZYPhor em um único lugar.";

    banner.append(title, description);
    container.appendChild(banner);

    const heading = document.createElement("div");
    heading.className = "section-heading";

    const headingTitle = document.createElement("h2");
    headingTitle.textContent = "Visão geral";

    const headingDescription = document.createElement("p");
    headingDescription.textContent =
      "Os dados aparecerão após a conexão com a API.";

    heading.append(headingTitle, headingDescription);
    container.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "stats-grid";

    [
      ["Servidores", "--"],
      ["Membros", "--"],
      ["Módulos ativos", "--"],
      ["Status do bot", "Pendente"]
    ].forEach(([label, value]) => {
      const card = document.createElement("article");
      card.className = "stat-card";

      const cardLabel = document.createElement("span");
      cardLabel.className = "stat-label";
      cardLabel.textContent = label;

      const cardValue = document.createElement("strong");
      cardValue.textContent = value;

      const detail = document.createElement("small");
      detail.textContent = "Aguardando API";

      card.append(cardLabel, cardValue, detail);
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

};

window.ZYPhorDashboard = ZYPhorDashboard;
