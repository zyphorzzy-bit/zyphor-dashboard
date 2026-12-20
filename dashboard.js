"use strict";

const ZYPhorDashboard = {
  initialized: false,
  servers: [],
  selectedServer: null,
  serverData: null,
  isGlobalOwner: false,
  apiAvailable: false,

  modules: {
    moderation: ["Moderação", "Histórico de punições", "Advertências"],
    security: ["Segurança", "Anti-Spam", "Anti-Raid", "Anti-Link"],
    tickets: ["Tickets", "Painel de abertura", "Categorias", "Equipe de suporte"],
    welcome: ["Boas-vindas", "Mensagem de entrada", "Canal de destino"],
    automations: ["Automações", "Mensagens automáticas", "Agendamentos"],
    economy: ["Economia", "Moedas", "Inventário", "Recompensas"],
    battle: ["Batalhas", "Cartas", "Recompensas"],
    music: ["Música", "Reprodução", "Fila"],
    levels: ["Níveis", "Sistema de XP", "Cargos por nível"],
    creator: ["Creator", "Perfil de criador", "Publicações"],
    integrations: ["Integrações", "Discord", "ZYPhor API"],
    statistics: ["Estatísticas", "Dados do servidor"],
    orders: ["Pedidos", "Histórico de pedidos"],
    store: ["Loja do servidor", "Produtos", "Estoque", "Pedidos"]
  },

  init() {
    if (this.initialized) return;
    this.initialized = true;

    document.addEventListener("zyphor:authChanged", event => {
      const data = event.detail || {};
      this.servers = Array.isArray(data.servers) ? data.servers : [];
      this.isGlobalOwner = data.isGlobalOwner === true;
      this.apiAvailable = data.apiAvailable === true;
      this.updateOwnerNavigation();
      this.updateServerSelector();
      this.renderCurrentPage();
    });

    document.addEventListener("zyphor:serversLoaded", event => {
      const data = event.detail || {};
      this.servers = Array.isArray(data.servers) ? data.servers : [];
      this.isGlobalOwner = data.isGlobalOwner === true;
      this.apiAvailable = true;
      this.updateOwnerNavigation();
      this.updateServerSelector();
      this.renderCurrentPage();
    });

    document.addEventListener("zyphor:pageChanged", event => {
      this.render(event.detail?.page || "overview");
    });

    this.updateOwnerNavigation();
    this.updateServerSelector();
  },

  el(tag, className = "", content = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined && content !== null) {
      node.textContent = String(content);
    }
    return node;
  },

  button(label, action, className = "primary-button") {
    const node = this.el("button", className, label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  },

  card(title, description = "") {
    const node = this.el("article", "dashboard-card");
    if (title) node.appendChild(this.el("h3", "", title));
    if (description) node.appendChild(this.el("p", "", description));
    return node;
  },

  notice(message) {
    return this.el("article", "dashboard-card module-notice", message);
  },

  notify(message, type = "info") {
    window.ZYPhorApp?.notify(message, type);
  },

  formatNumber(value) {
    const number = Number(value);
    return Number.isFinite(number)
      ? new Intl.NumberFormat("pt-BR").format(number)
      : "--";
  },

  formatMoney(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  },

  updateOwnerNavigation() {
    const nav = document.getElementById("ownerPanelNavigation");
    if (nav) nav.hidden = !this.isGlobalOwner;
  },

  updateServerSelector() {
    const selector = document.querySelector(".server-selector");
    if (!selector) return;

    selector.replaceChildren();

    const avatar = this.el(
      "div",
      "server-avatar",
      this.selectedServer?.name?.charAt(0)?.toUpperCase() || "Z"
    );

    if (this.selectedServer?.icon) {
      avatar.textContent = "";
      avatar.style.backgroundImage = `url("${this.selectedServer.icon}")`;
      avatar.style.backgroundSize = "cover";
      avatar.style.backgroundPosition = "center";
    }

    const info = this.el("div", "server-info");
    info.append(
      this.el("strong", "", this.selectedServer?.name || "Selecionar servidor"),
      this.el(
        "span",
        "",
        this.selectedServer
          ? `${this.formatNumber(this.selectedServer.memberCount)} membros`
          : `${this.servers.length} servidores disponíveis`
      )
    );

    selector.append(avatar, info, this.el("span", "selector-arrow", "⌄"));
    selector.style.cursor = this.servers.length ? "pointer" : "default";
    selector.onclick = () => this.render("servers");
  },

  async selectServer(serverId) {
    const server = this.servers.find(item => item.id === serverId);
    if (!server) return;

    this.selectedServer = server;
    this.serverData = null;
    this.updateServerSelector();
    this.render("settings");

    try {
      const result = await window.ZYPhorApp.getServer(serverId);
      this.serverData = result.server || null;
      this.render("settings");
    } catch (error) {
      this.notify(error.message, "error");
    }
  },

  renderCurrentPage() {
    const page = window.ZYPhorNavigation?.currentPage || "overview";
    this.render(page);
  },

  render(page) {
    const container = document.getElementById("pageContent");
    if (!container) return;

    if (page === "overview") return this.renderOverview();
    if (page === "servers") return this.renderServers();
    if (page === "plans") return this.renderPlans();
    if (page === "settings") return this.renderSettings();
    if (page === "owner") return this.renderOwner();
    if (page === "support") return this.renderSupport();

    if (!this.selectedServer) {
      container.replaceChildren(
        this.notice("Selecione um servidor antes de continuar."),
        this.button("Ver servidores", () => this.render("servers"))
      );
      return;
    }

    const items = this.modules[page];
    if (!items) return;

    container.replaceChildren();
    container.append(
      this.el("h2", "", items[0]),
      this.el("p", "", `Servidor selecionado: ${this.selectedServer.name}`),
      this.notice(
        "Este módulo ainda não está conectado aos comandos e sistemas do Gojo. Nenhuma configuração será simulada como se estivesse funcionando."
      )
    );

    const list = this.card("Recursos previstos");
    items.slice(1).forEach(item => list.appendChild(this.el("p", "", item)));
    container.appendChild(list);
  },

  renderOverview() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();

    const banner = this.el("section", "welcome-banner");
    const heroCopy = this.el("div", "hero-copy");

    heroCopy.append(
      this.el("span", "welcome-label", "PAINEL DE CONTROLE"),
      this.el("h2", "", "O seu Gojo. Do seu jeito."),
      this.el("p", "", "Gerencie seus servidores, acompanhe seus recursos e personalize sua experiência com a ZYPhor.")
    );

    const heroMark = this.el("div", "welcome-decoration", "五条");
    heroMark.setAttribute("aria-hidden", "true");
    banner.append(heroCopy, heroMark);
    container.appendChild(banner);

    const heading = this.el("div", "section-heading");
    const headingCopy = this.el("div");

    headingCopy.append(
      this.el("h2", "", "Visão geral"),
      this.el("p", "", this.apiAvailable
        ? "Dados recebidos da API do Gojo."
        : "Aguardando conexão com a API do Gojo.")
    );

    const connection = this.el(
      "span",
      "connection-label",
      this.apiAvailable ? "● API conectada" : "● API pendente"
    );

    heading.append(headingCopy, connection);
    container.appendChild(heading);

    const members = this.servers.reduce(
      (sum, server) => sum + (Number(server.memberCount) || 0),
      0
    );

    const vip = this.servers.filter(
      server => String(server.plan).toLowerCase() === "vip"
    ).length;

    const grid = this.el("div", "stats-grid");

    [
      ["Servidores conectados", this.apiAvailable ? this.formatNumber(this.servers.length) : "--"],
      ["Membros alcançados", this.apiAvailable ? this.formatNumber(members) : "--"],
      ["Servidores VIP", this.apiAvailable ? this.formatNumber(vip) : "--"],
      ["Status da API", this.apiAvailable ? "Online" : "Pendente"]
    ].forEach(([label, value]) => {
      const item = this.el("article", "stat-card");
      item.append(
        this.el("span", "stat-label", label),
        this.el("strong", "", value)
      );
      grid.appendChild(item);
    });

    container.appendChild(grid);

    const lowerGrid = this.el("div", "overview-grid");

    const plansCard = this.el("section", "dashboard-card overview-plans");
    const plansHeading = this.el("div", "card-heading");

    plansHeading.append(
      this.el("h3", "", "Planos VIP"),
      this.el("p", "", "Desbloqueie mais possibilidades para o seu Gojo.")
    );

    plansCard.appendChild(plansHeading);

    const planOptions = this.el("div", "plan-preview-grid");

    const plans = [
      {
        name: "VIP Mensal",
        price: window.ZYPHOR_CONFIG?.PLANS?.MONTHLY?.price ?? 7.90,
        period: "por mês",
        note: "Acesso por 30 dias"
      },
      {
        name: "VIP Anual",
        price: window.ZYPHOR_CONFIG?.PLANS?.YEARLY?.price ?? 90.70,
        period: "por ano",
        note: "Acesso por 365 dias",
        featured: true
      }
    ];

    plans.forEach(plan => {
      const card = this.el(
        "article",
        plan.featured ? "plan-preview featured" : "plan-preview"
      );

      card.append(
        this.el("span", "plan-preview-name", plan.name),
        this.el("strong", "plan-preview-price", this.formatMoney(plan.price)),
        this.el("span", "plan-preview-period", plan.period),
        this.el("small", "plan-preview-note", plan.note)
      );

      planOptions.appendChild(card);
    });

    plansCard.append(
      planOptions,
      this.button("Conhecer planos VIP", () => this.render("plans"))
    );

    lowerGrid.appendChild(plansCard);

    const featuresCard = this.el("section", "dashboard-card overview-features");
    const featureHeading = this.el("div", "card-heading");

    featureHeading.append(
      this.el("h3", "", "Recursos VIP"),
      this.el("p", "", "Personalize o visual e a experiência do Gojo.")
    );

    const featureList = this.el("div", "feature-list");

    [
      "Personalizar avatar do Gojo",
      "Trocar banner do bot",
      "Alterar nome e biografia",
      "Usar prefixo personalizado",
      "Acessar recursos da loja VIP"
    ].forEach(label => {
      const item = this.el("div", "feature-item");
      item.append(
        this.el("span", "feature-check", "✓"),
        this.el("span", "", label)
      );
      featureList.appendChild(item);
    });

    featuresCard.append(featureHeading, featureList);
    lowerGrid.appendChild(featuresCard);

    container.appendChild(lowerGrid);

    const actions = this.el("div", "overview-actions");

    actions.append(
      this.button(
        "Visualizar meus servidores",
        () => this.render("servers"),
        "secondary-button"
      ),
      this.button(
        "Abrir configurações",
        () => this.render("settings"),
        "primary-button"
      )
    );

    container.appendChild(actions);
  },

  renderServers() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren(
      this.el("h2", "", "Meus servidores"),
      this.el("p", "", "Servidores em que sua conta possui permissão de gerenciamento.")
    );

    if (!this.apiAvailable) {
      container.appendChild(this.notice("A API ainda não está conectada."));
      return;
    }

    if (!this.servers.length) {
      container.appendChild(
        this.notice("Nenhum servidor disponível. Confira se o Gojo está no servidor e se sua conta tem permissão de gerenciamento.")
      );
      return;
    }

    const grid = this.el("div", "server-grid");

    this.servers.forEach(server => {
      const card = this.el("article", "dashboard-card server-card");
      const top = this.el("div", "server-card-top");

      const avatar = this.el(
        "div",
        "server-card-avatar",
        server.name?.charAt(0)?.toUpperCase() || "?"
      );

      if (server.icon) {
        avatar.textContent = "";
        avatar.style.backgroundImage = `url("${server.icon}")`;
        avatar.style.backgroundSize = "cover";
        avatar.style.backgroundPosition = "center";
      }

      const info = this.el("div", "server-card-information");

      info.append(
        this.el("strong", "", server.name || "Servidor"),
        this.el("small", "", `${this.formatNumber(server.memberCount)} membros`)
      );

      top.append(avatar, info);

      card.append(
        top,
        this.el(
          "p",
          "server-card-plan",
          `Plano: ${String(server.plan).toLowerCase() === "vip" ? "VIP" : "Free"}`
        ),
        this.button(
          this.selectedServer?.id === server.id
            ? "Selecionado"
            : "Gerenciar servidor",
          () => this.selectServer(server.id)
        )
      );

      grid.appendChild(card);
    });

    container.appendChild(grid);
  },

  async startVipCheckout(serverId, duration, button) {
    if (!serverId) {
      this.notify("Selecione o servidor que receberá o VIP.", "warning");
      return;
    }

    if (![30, 365].includes(Number(duration))) {
      this.notify("Duração do plano inválida.", "error");
      return;
    }

    if (typeof window.ZYPhorApp?.createVipCheckout !== "function") {
      this.notify("A função de checkout não foi encontrada. Atualize o script.js.", "error");
      return;
    }

    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = "Gerando Pix...";

    try {
      const result = await window.ZYPhorApp.createVipCheckout(
        serverId,
        Number(duration)
      );

      const container = document.getElementById("pageContent");
      if (!container) return;

      const pixCard = this.card(
        "Pagamento Pix",
        "Copie o código abaixo e conclua o pagamento no aplicativo do seu banco."
      );

      pixCard.appendChild(
        this.el("p", "", `Pedido: ${result.orderId || "Criado"}`)
      );

      pixCard.appendChild(
        this.el("strong", "", this.formatMoney(result.amount))
      );

      const pixInput = this.el("textarea", "zy-input");
      pixInput.readOnly = true;
      pixInput.rows = 4;
      pixInput.value = result.pixCode;
      pixInput.setAttribute("aria-label", "Código Pix copia e cola");

      const copyButton = this.button(
        "Copiar código Pix",
        async () => {
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(pixInput.value);
            } else {
              pixInput.focus();
              pixInput.select();

              const copied = document.execCommand("copy");
              if (!copied) {
                throw new Error("Não foi possível copiar automaticamente.");
              }
            }

            this.notify("Código Pix copiado.", "success");
          } catch (error) {
            this.notify("Selecione e copie o código Pix manualmente.", "warning");
            pixInput.focus();
            pixInput.select();
          }
        }
      );

      pixCard.append(pixInput, copyButton);

      if (result.expiresAt) {
        pixCard.appendChild(
          this.el(
            "p",
            "",
            `Expiração: ${new Date(result.expiresAt).toLocaleString("pt-BR")}`
          )
        );
      }

      pixCard.appendChild(
        this.notice("O VIP será ativado após a confirmação do pagamento pela Wyvi Pay. Não feche esta página antes de copiar o código.")
      );

      container.appendChild(pixCard);
      pixCard.scrollIntoView?.({ behavior: "smooth", block: "center" });

      this.notify("Cobrança Pix criada.", "success");
    } catch (error) {
      this.notify(error.message || "Não foi possível criar o Pix.", "error");
      button.disabled = false;
      button.textContent = originalText;
    }
  },

  renderPlans() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren(
      this.el("h2", "", "Planos do Gojo"),
      this.el("p", "", "Escolha o servidor que receberá o plano e gere seu pagamento Pix.")
    );

    if (!this.apiAvailable) {
      container.appendChild(
        this.notice("Conecte sua conta e aguarde a API carregar seus servidores.")
      );
      return;
    }

    if (!this.servers.length) {
      container.appendChild(
        this.notice("Nenhum servidor disponível. Adicione o Gojo a um servidor e entre com uma conta que possa gerenciá-lo.")
      );
      return;
    }

    const serverCard = this.card("Servidor do plano");
    const serverSelect = this.el("select", "zy-input");

    const placeholder = this.el("option", "", "Selecione um servidor");
    placeholder.value = "";
    serverSelect.appendChild(placeholder);

    this.servers.forEach(server => {
      const option = this.el("option", "", server.name || server.id);
      option.value = server.id;
      serverSelect.appendChild(option);
    });

    if (this.selectedServer?.id) {
      serverSelect.value = this.selectedServer.id;
    }

    const serverLabel = this.el("label", "", "Servidor que receberá o VIP");
    serverLabel.appendChild(serverSelect);
    serverCard.appendChild(serverLabel);
    container.appendChild(serverCard);

    const free = this.card("Free", "Funções gratuitas do Gojo.");
    free.append(
      this.el("strong", "", "Gratuito"),
      this.el("p", "", "Sem cobrança.")
    );
    container.appendChild(free);

    const monthly = this.card(
      "VIP Mensal",
      "Personalização e recursos VIP durante 30 dias."
    );

    monthly.append(
      this.el("strong", "", "R$ 7,90 / mês"),
      this.el("p", "", "Acesso VIP por 30 dias.")
    );

    const monthlyButton = this.button(
      "Gerar Pix mensal",
      () => this.startVipCheckout(serverSelect.value, 30, monthlyButton)
    );

    monthly.appendChild(monthlyButton);
    container.appendChild(monthly);

    const yearly = this.card(
      "VIP Anual",
      "Personalização e recursos VIP durante 365 dias."
    );

    yearly.append(
      this.el("strong", "", "R$ 90,70 / ano"),
      this.el("p", "", "Acesso VIP por 365 dias.")
    );

    const yearlyButton = this.button(
      "Gerar Pix anual",
      () => this.startVipCheckout(serverSelect.value, 365, yearlyButton)
    );

    yearly.appendChild(yearlyButton);
    container.appendChild(yearly);
  },

  async renderSettings() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren(
      this.el("h2", "", "Configurações do servidor")
    );

    if (!this.selectedServer) {
      container.append(
        this.notice("Selecione um servidor para continuar."),
        this.button("Meus servidores", () => this.render("servers"))
      );
      return;
    }

    container.appendChild(
      this.el("p", "", `Servidor selecionado: ${this.selectedServer.name}`)
    );

    if (!this.serverData) {
      container.appendChild(this.notice("Carregando configurações..."));
      return;
    }

    const settings = this.serverData.settings?.settings || {};
    const currentPlan = this.serverData.plan?.id || "free";
    const isVip = currentPlan === "vip";

    const prefix = this.el("input", "zy-input");
    prefix.type = "text";
    prefix.value = settings.prefix || "z.";
    prefix.maxLength = 5;
    prefix.placeholder = "Prefixo";
    prefix.disabled = !isVip;

    const prefixLabel = this.el("label", "", "Prefixo do Gojo");
    prefixLabel.appendChild(prefix);

    const language = this.el("select", "zy-input");

    [
      ["pt-BR", "Português"],
      ["en-US", "English"]
    ].forEach(([value, label]) => {
      const option = this.el("option", "", label);
      option.value = value;
      language.appendChild(option);
    });

    language.value = settings.language || "pt-BR";

    const languageLabel = this.el("label", "", "Idioma");
    languageLabel.appendChild(language);

    const save = this.button(
      "Salvar configurações",
      async () => {
        const updates = { language: language.value };

        if (isVip) updates.prefix = prefix.value.trim();

        if (isVip && !/^[^\s]{1,5}$/.test(updates.prefix)) {
          this.notify(
            "O prefixo deve ter entre 1 e 5 caracteres, sem espaços.",
            "warning"
          );
          return;
        }

        save.disabled = true;
        save.textContent = "Salvando...";

        try {
          await window.ZYPhorApp.saveServerSettings(
            this.selectedServer.id,
            updates
          );

          const result = await window.ZYPhorApp.getServer(
            this.selectedServer.id
          );

          this.serverData = result.server || null;
          this.notify("Configurações atualizadas.", "success");
          this.render("settings");
        } catch (error) {
          this.notify(error.message, "error");
          save.disabled = false;
          save.textContent = "Salvar configurações";
        }
      }
    );

    const card = this.card("Preferências");
    card.append(prefixLabel, languageLabel, save);
    container.appendChild(card);

    container.appendChild(
      this.notice(`Plano atual: ${currentPlan.toUpperCase()}.`)
    );

    if (!isVip) {
      container.appendChild(
        this.notice("No plano Free, você pode alterar o idioma. O prefixo personalizado é exclusivo do VIP.")
      );
    }
  },

  async renderOwner() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    if (!this.isGlobalOwner) {
      container.replaceChildren(
        this.notice("Acesso restrito ao proprietário global.")
      );
      return;
    }

    container.replaceChildren();

    container.append(
      this.el("h2", "", "Owner Panel"),
      this.notice("Painel global privado. Somente o proprietário autorizado pode gerenciar planos e visualizar vendas VIP.")
    );

    const grantCard = this.card(
      "Conceder plano",
      "Aplique Free ou VIP diretamente a um servidor."
    );

    const serverSelect = this.el("select", "zy-input");

    const emptyServer = this.el("option", "", "Selecione um servidor");
    emptyServer.value = "";
    serverSelect.appendChild(emptyServer);

    this.servers.forEach(server => {
      const option = this.el("option", "", server.name || server.id);
      option.value = server.id;
      serverSelect.appendChild(option);
    });

    const planSelect = this.el("select", "zy-input");

    [
      ["free", "Free"],
      ["vip", "VIP"]
    ].forEach(([value, label]) => {
      const option = this.el("option", "", label);
      option.value = value;
      planSelect.appendChild(option);
    });

    const durationSelect = this.el("select", "zy-input");

    [
      ["30", "30 dias"],
      ["365", "365 dias"]
    ].forEach(([value, label]) => {
      const option = this.el("option", "", label);
      option.value = value;
      durationSelect.appendChild(option);
    });

    const durationLabel = this.el("label", "", "Duração do VIP");
    durationLabel.appendChild(durationSelect);
    durationLabel.hidden = true;

    planSelect.addEventListener("change", () => {
      durationLabel.hidden = planSelect.value !== "vip";
    });

    const serverLabel = this.el("label", "", "Servidor");
    serverLabel.appendChild(serverSelect);

    const planLabel = this.el("label", "", "Plano");
    planLabel.appendChild(planSelect);

    const grantButton = this.button(
      "Conceder plano",
      async () => {
        const guildId = serverSelect.value;
        const planId = planSelect.value;
        const days = Number(durationSelect.value);

        if (!guildId) {
          this.notify("Selecione um servidor.", "warning");
          return;
        }

        const server = this.servers.find(item => item.id === guildId);

        const message = planId === "vip"
          ? `Conceder VIP por ${days} dias para ${server?.name || guildId}?`
          : `Definir Free para ${server?.name || guildId}?`;

        if (!window.confirm(message)) return;

        grantButton.disabled = true;
        grantButton.textContent = "Aplicando...";

        try {
          await window.ZYPhorApp.grantOwnerPlan(
            guildId,
            planId,
            planId === "vip" ? days : 30
          );

          this.notify("Plano atualizado com sucesso.", "success");
          await this.renderOwner();
        } catch (error) {
          this.notify(error.message, "error");
          grantButton.disabled = false;
          grantButton.textContent = "Conceder plano";
        }
      }
    );

    grantCard.append(
      serverLabel,
      planLabel,
      durationLabel,
      grantButton
    );

    container.appendChild(grantCard);

    try {
      const [plansResult, salesResult] = await Promise.all([
        window.ZYPhorApp.getOwnerPlans(),
        window.ZYPhorApp.getOwnerSales()
      ]);

      const revenue = this.card("Receita das vendas VIP");

      revenue.appendChild(
        this.el("strong", "", this.formatMoney(salesResult.revenue))
      );

      container.appendChild(revenue);

      const salesCard = this.card("Vendas VIP");
      const sales = Array.isArray(salesResult.sales)
        ? salesResult.sales
        : [];

      if (!sales.length) {
        salesCard.appendChild(
          this.el("p", "", "Nenhuma venda registrada.")
        );
      } else {
        sales.forEach(sale => {
          salesCard.appendChild(
            this.el(
              "p",
              "",
              `${sale.customerName || sale.userId || "Cliente"} — ${this.formatMoney(sale.amount)} — ${sale.status || "Pendente"}`
            )
          );
        });
      }

      container.appendChild(salesCard);

      const planCard = this.card("Planos dos servidores");

      const serverPlans = Array.isArray(plansResult.servers)
        ? plansResult.servers
        : [];

      if (!serverPlans.length) {
        planCard.appendChild(
          this.el("p", "", "Nenhum plano registrado.")
        );
      }

      serverPlans.forEach(item => {
        const row = this.el("div", "module-action-item");

        row.appendChild(
          this.el(
            "span",
            "",
            `${item.serverName || item.guildId} — ${String(item.plan).toUpperCase()}${item.expiresAt ? ` — expira ${new Date(item.expiresAt).toLocaleDateString("pt-BR")}` : ""}`
          )
        );

        if (String(item.plan).toLowerCase() === "vip") {
          row.appendChild(
            this.button("Remover VIP", async () => {
              if (!window.confirm(
                `Remover o VIP de ${item.serverName || item.guildId}?`
              )) {
                return;
              }

              try {
                await window.ZYPhorApp.removeOwnerPlan(item.guildId);
                this.notify("Plano alterado para Free.", "success");
                await this.renderOwner();
              } catch (error) {
                this.notify(error.message, "error");
              }
            })
          );
        }

        planCard.appendChild(row);
      });

      container.appendChild(planCard);
    } catch (error) {
      container.appendChild(
        this.notice(`Não foi possível carregar os dados do Owner Panel: ${error.message}`)
      );
    }
  },

  renderSupport() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren(
      this.el("h2", "", "Suporte"),
      this.notice("Entre na comunidade oficial para receber ajuda com o Gojo e o ZYPhor Dashboard.")
    );

    const link = this.el("a", "primary-button", "Abrir suporte oficial");
    link.href = "https://discord.gg/7NMvAFPNgD";
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    container.appendChild(link);
  }
};

window.ZYPhorDashboard = ZYPhorDashboard;
