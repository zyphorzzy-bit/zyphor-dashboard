
/* =====================================
   ZYPHOR DASHBOARD
   COMPONENTS
===================================== */

const ZYPhorComponents = {

  // NOTIFICAÇÕES
  notify(message, type = "info") {
    const container = this.getNotificationContainer();

    const notification = document.createElement("div");
    notification.className = `zy-notification ${type}`;

    const icons = {
      success: "✓",
      error: "!",
      warning: "⚠",
      info: "i"
    };

    const icon = document.createElement("span");
    icon.className = "zy-notification-icon";
    icon.textContent = icons[type] || icons.info;

    const text = document.createElement("span");
    text.className = "zy-notification-text";
    text.textContent = String(message);

    notification.append(icon, text);
    container.appendChild(notification);

    requestAnimationFrame(() => {
      notification.classList.add("visible");
    });

    setTimeout(() => {
      notification.classList.remove("visible");

      setTimeout(() => {
        notification.remove();
      }, 250);
    }, 3500);
  },

  // CONTAINER DE NOTIFICAÇÕES
  getNotificationContainer() {
    let container = document.getElementById("zyNotifications");

    if (!container) {
      container = document.createElement("div");
      container.id = "zyNotifications";
      container.className = "zy-notifications";

      document.body.appendChild(container);
    }

    return container;
  },

  // ESTADO VAZIO
  emptyState(title, description, icon = "◇") {
    const container = document.createElement("div");
    container.className = "empty-state";

    const symbol = document.createElement("div");
    symbol.className = "empty-icon";
    symbol.textContent = icon;

    const heading = document.createElement("strong");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = description;

    container.append(symbol, heading, paragraph);

    return container;
  },

  // CARTÃO
  createCard(title, description = "") {
    const card = document.createElement("article");
    card.className = "dashboard-card";

    const heading = document.createElement("div");
    heading.className = "card-heading";

    const titleElement = document.createElement("h3");
    titleElement.textContent = title;

    heading.appendChild(titleElement);

    if (description) {
      const paragraph = document.createElement("p");
      paragraph.textContent = description;
      heading.appendChild(paragraph);
    }

    card.appendChild(heading);

    return card;
  },

  // BOTÃO
  createButton(text, callback, className = "") {
    const button = document.createElement("button");

    button.type = "button";
    button.className = `zy-button ${className}`.trim();
    button.textContent = text;

    if (typeof callback === "function") {
      button.addEventListener("click", callback);
    }

    return button;
  },

  // INDICADOR DE CARREGAMENTO
  createLoader(message = "Carregando...") {
    const loader = document.createElement("div");
    loader.className = "zy-loader";

    const spinner = document.createElement("div");
    spinner.className = "zy-spinner";

    const text = document.createElement("p");
    text.textContent = message;

    loader.append(spinner, text);

    return loader;
  },

  // CONFIRMAÇÃO
  confirm(message) {
    return window.confirm(message);
  },

  // FORMATAÇÃO DE DATA
  formatDate(date) {
    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return "--";
    }

    return new Intl.DateTimeFormat(
      "pt-BR",
      {
        dateStyle: "short",
        timeStyle: "short"
      }
    ).format(value);
  },

  // FORMATAÇÃO DE NÚMEROS
  formatNumber(number) {
    return new Intl.NumberFormat("pt-BR").format(
      Number(number) || 0
    );
  }

};


// DISPONIBILIZA GLOBALMENTE
window.ZYPhorComponents = ZYPhorComponents;
