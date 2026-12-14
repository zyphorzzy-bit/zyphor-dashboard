/* =====================================
   ZYPHOR DASHBOARD
   INICIALIZADOR PRINCIPAL
===================================== */

const ZYPhorApp = {

  initialized: false,

  init() {
    if (this.initialized) return;

    console.log("ZYPhor Dashboard iniciando...");

    this.checkDependencies();

    if (window.ZYPhorDashboard) {
      ZYPhorDashboard.init();
    }

    if (window.ZYPhorNavigation) {
      ZYPhorNavigation.init();
    }

    this.initializeNotifications();
    this.initializeLanguage();
    this.initializeAccount();
    this.initializeServiceStatus();

    this.initialized = true;

    console.log("ZYPhor Dashboard iniciado com sucesso.");

    this.notifyReady();
  },

  checkDependencies() {
    const dependencies = [
      "ZYPhorConfig",
      "ZYPhorComponents",
      "ZYPhorTranslations",
      "ZYPhorNavigation",
      "ZYPhorDashboard"
    ];

    dependencies.forEach((dependency) => {
      if (!window[dependency]) {
        console.error(
          "Dependência não encontrada:",
          dependency
        );
      }
    });
  },

  initializeNotifications() {
    const button = document.getElementById(
      "notificationsButton"
    );

    if (!button) return;

    button.addEventListener("click", () => {
      ZYPhorComponents.notify(
        "Você não possui notificações novas.",
        "info"
      );
    });
  },

  initializeLanguage() {
    if (!window.ZYPhorLanguage) return;

    const savedLanguage = "pt-BR";

    ZYPhorLanguage.set(savedLanguage);

    document.addEventListener(
      "zyphor:languageChanged",
      (event) => {
        console.log(
          "Idioma alterado:",
          event.detail.language
        );
      }
    );
  },

  initializeAccount() {
    document.querySelectorAll(
      ".account-button"
    ).forEach((button) => {
      button.addEventListener("click", () => {
        ZYPhorComponents.notify(
          "O login com Discord será ativado na etapa de integração.",
          "info"
        );
      });
    });
  },

  initializeServiceStatus() {
    const config = window.ZYPhorConfig;

    if (!config?.api?.enabled) {
      console.info(
        "ZYPhor API ainda não está conectada."
      );
    }
  },

  notifyReady() {
    if (!window.ZYPhorComponents) return;

    ZYPhorComponents.notify(
      "ZYPhor Dashboard carregado.",
      "success"
    );
  }

};


/* =====================================
   INICIALIZAÇÃO SEGURA
===================================== */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    () => ZYPhorApp.init(),
    { once: true }
  );
} else {
  ZYPhorApp.init();
}

window.ZYPhorApp = ZYPhorApp;
