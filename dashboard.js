
/* =====================================
   ZYPHOR DASHBOARD
   SISTEMA DE PÁGINAS
===================================== */

const ZYPhorDashboard = {
  initialized: false,

  modules: {
    servers: {
      title: "Meus servidores",
      description: "Visualize e gerencie os servidores onde o Gojo está instalado.",
      message: "A lista real de servidores será carregada pela integração Discord."
    },
    moderation: {
      title: "Central de moderação",
      description: "Gerencie as ferramentas de moderação.",
      items: ["Histórico de punições", "Advertências", "Limpeza de mensagens", "Relatórios"]
    },
    security: {
      title: "Central de segurança",
      description: "Configure as proteções automáticas.",
      items: ["Anti-Spam", "Anti-Raid", "Anti-Link", "Anti-Flood", "Proteção de cargos"]
    },
    tickets: {
      title: "Sistema de tickets",
      description: "Configure o atendimento do seu servidor.",
      items: ["Painel de abertura", "Categorias", "Equipe de suporte", "Registros"]
    },
    welcome: {
      title: "Boas-vindas",
      description: "Configure a chegada de novos membros.",
      items: ["Mensagem de boas-vindas", "Canal de destino", "Imagem", "Cargos automáticos"]
    },
    automations: {
      title: "Automações",
      description: "Gerencie tarefas automáticas do Gojo.",
      items: ["Mensagens automáticas", "Agendamentos", "Ações programadas", "Regras"]
    },
    economy: {
      title: "ZYPhor Economy",
      description: "Gerencie a economia virtual.",
      items: ["Moedas", "Loja virtual", "Inventário", "Recompensas", "Transferências"]
    },
    battle: {
      title: "ZYPhor Battle",
      description: "Configure o sistema de batalhas.",
      items: ["Batalhas", "Forças e unidades", "Classes", "Recompensas", "Histórico"]
    },
    music: {
      title: "ZYPhor Music",
      description: "Configure o sistema musical.",
      items: ["Reprodução", "Fila", "Canais de voz", "Permissões", "Volume"]
    },
    levels: {
      title: "Níveis e recompensas",
      description: "Configure a progressão dos membros.",
      items: ["Sistema de XP", "Cargos por nível", "Ranking", "Recompensas"]
    },
    creator: {
      title: "ZYPhor Creator",
      description: "Ferramentas para criadores de conteúdo.",
      items: ["Perfil de criador", "Portfólio", "Publicações", "Calendário", "Parcerias"]
    },
    plans: {
      title: "Planos VIP",
      description: "Escolha o plano VIP para personalizar o Gojo no seu servidor.",
      message: "VIP mensal: R$ 7,90 por 30 dias. VIP anual: R$ 94,80 por 12 meses.",
      items: ["Plano mensal", "Plano anual", "Consultar assinatura"]
    },
    store: {
      title: "Loja ZYPhor",
      description: "Acesse os itens disponíveis para servidores VIP.",
      message: "Os produtos e compras serão exibidos após a conexão com o sistema de loja."
    },
    orders: {
      title: "Pedidos",
      description: "Acompanhe seus pedidos e pagamentos.",
      message: "O histórico será carregado pelo sistema de pagamentos."
    },
    statistics: {
      title: "Estatísticas",
      description: "Acompanhe o desempenho do servidor.",
      message: "As estatísticas reais dependem da conexão com o Gojo."
    },
    integrations: {
      title: "Integrações",
      description: "Gerencie as conexões da plataforma.",
      items: ["Discord", "ZYPhor API", "Supabase", "Serviços externos"]
    },
    settings: {
      title: "Configurações",
      description: "Personalize o funcionamento do Gojo.",
      items: ["Prefixo", "Idioma", "Canais de registro", "Permissões"]
    },
    support: {
      title: "Suporte",
      description: "Precisa de ajuda com o ZYPhor?",
      message: "Entre no servidor oficial da comunidade para receber suporte."
    },
    owner: {
      title: "Owner Panel",
      description: "Painel global de gerenciamento ZYPhor.",
      message: "Área restrita ao proprietário global."
    }
  },

  init() {
    if (this.initialized) return;

    document.addEventListener("zyphor:pageChanged", event => {
      this.render(event.detail.page);
    });

    this.initialized = true;
  },

  createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;

    return element;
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

    const heading = this.createElement("div", "section-heading");
    const title = this.createElement("h2", "", module.title);
    const description = this.createElement("p", "", module.description);

    heading.append(title, description);
    container.appendChild(heading);

    if (module.message) {
      const notice = this.createElement("article", "dashboard-card module-notice");
      notice.appendChild(this.createElement("p", "", module.message));
      container.appendChild(notice);
    }

    if (module.items?.length) {
      const card = this.createElement("article", "dashboard-card module-actions");
      card.appendChild(this.createElement("h3", "", "Recursos"));

      const list = this.createElement("div", "quick-actions");

      module.items.forEach(item => {
        const row = this.createElement("div", "quick-action-item");
        row.appendChild(this.createElement("span", "", item));
        row.appendChild(this.createElement("span", "module-status", "Aguardando conexão"));
        list.appendChild(row);
      });

      card.appendChild(list);
      container.appendChild(card);
    }

    if (page === "support") {
      const link = this.createElement("a", "primary-button", "Abrir suporte oficial");
      link.href = "https://discord.gg/7NMvAFPNgD";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      container.appendChild(link);
    }
  },

  renderOverview() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();

    const banner = this.createElement("section", "welcome-banner");
    banner.appendChild(this.createElement("h2", "", "ZYPhor Dashboard"));
    banner.appendChild(this.createElement(
      "p",
      "",
      "Gerencie seus servidores e os recursos do Gojo em um só lugar."
    ));

    container.appendChild(banner);

    const heading = this.createElement("div", "section-heading");
    heading.appendChild(this.createElement("h2", "", "Visão geral"));
    heading.appendChild(this.createElement(
      "p",
      "",
      "Os dados serão exibidos quando as integrações estiverem conectadas."
    ));

    container.appendChild(heading);

    const grid = this.createElement("div", "stats-grid");

    [
      ["Servidores", "Não carregado"],
      ["Membros", "Não carregado"],
      ["Módulos ativos", "Não carregado"],
      ["Status do Gojo", "Não verificado"]
    ].forEach(([label, value]) => {
      const card = this.createElement("article", "stat-card");
      card.appendChild(this.createElement("span", "stat-label", label));
      card.appendChild(this.createElement("strong", "", value));
      card.appendChild(this.createElement("small", "", "Aguardando integração"));
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }
};

window.ZYPhorDashboard = ZYPhorDashboard;
