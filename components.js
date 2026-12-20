
/* =====================================
   ZYPHOR DASHBOARD
   COMPONENTES GLOBAIS
===================================== */

const ZYPhorComponents = {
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

    window.setTimeout(() => {
      notification.classList.remove("visible");

      window.setTimeout(() => notification.remove(), 250);
    }, 3500);
  },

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

  emptyState(title, description, icon = "—") {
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

  createButton(text, callback, className = "") {
    const button = document.createElement("button");

    button.type = "button";
    button.className = `zy-button ${className}`.trim();
    button.textContent = text;

    if (typeof callback === "function") {
      button.addEventListener("click", callback);
    } else {
      button.disabled = true;
    }

    return button;
  },

  createLoader(message = "Carregando...") {
    const loader = document.createElement("div");
    loader.className = "zy-loader";

    const spinner = document.createElement("div");
    spinner.className = "zy-spinner";
    spinner.setAttribute("aria-hidden", "true");

    const text = document.createElement("p");
    text.textContent = message;

    loader.append(spinner, text);
    return loader;
  },

  confirm(message) {
    return window.confirm(String(message));
  },

  formatDate(date) {
    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
      return "--";
    }

    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short"
    }).format(value);
  },

  formatNumber(number) {
    const value = Number(number);

    if (!Number.isFinite(value)) {
      return "--";
    }

    return new Intl.NumberFormat("pt-BR").format(value);
  }
};

window.ZYPhorComponents = ZYPhorComponents;
