import { useEffect, useMemo, useState } from "react";

type Channel = { id: string; name: string };
type Role = { id: string; name: string };
type TicketSettings = {
  enabled: boolean;
  creationMode: "channel" | "thread";
  categoryId: string | null;
  parentChannelId: string | null;
  supportRoleId: string | null;
  logChannelId: string | null;
};
type TicketOption = { label: string; description?: string; value: string; emoji?: string; supportRoleId?: string | null };
type TicketMenu = { id: string; placeholder: string; options: TicketOption[] };
type TicketButton = TicketOption & { id: string; style?: "primary" | "secondary" | "success" | "danger" };
type TicketPanel = {
  name: string;
  title: string;
  description: string;
  image: string | null;
  channelId: string | null;
  messageId: string | null;
  menus: TicketMenu[];
  buttons: TicketButton[];
};
type Props = {
  guildId: string;
  token: string;
  channels: Channel[];
  categories: Channel[];
  roles: Role[];
  onNotice: (message: string, kind?: "success" | "error" | "info") => void;
};
const API = "https://gojo-zyphor.fadehost.app/api";
const defaults = (): TicketPanel => ({
  name: "Atendimento",
  title: "Central de Atendimento",
  description: "Selecione abaixo o assunto desejado para abrir um atendimento com nossa equipe.",
  image: "",
  channelId: null,
  messageId: null,
  menus: [{ id: "principal", placeholder: "Selecione o tipo de atendimento", options: [
    { label: "Suporte", description: "Preciso de ajuda.", value: "suporte", emoji: "ticket" }
  ] }],
  buttons: []
});
const newId = (prefix: string) => prefix + "_" + Math.random().toString(36).slice(2, 8);

export default function Tickets({ guildId, token, channels, categories, roles, onNotice }: Props) {
  const [settings, setSettings] = useState<TicketSettings>({
    enabled: false, creationMode: "channel", categoryId: null,
    parentChannelId: null, supportRoleId: null, logChannelId: null
  });
  const [panels, setPanels] = useState<Record<string, TicketPanel>>({});
  const [panelId, setPanelId] = useState("");
  const [draft, setDraft] = useState<TicketPanel>(defaults());
  const [publishChannel, setPublishChannel] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(API + path, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers
      },
      cache: "no-store"
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.error) throw new Error(String(result.error || result.message || "Falha na API do Gojo."));
    return result as T;
  }

  async function load() {
    if (!guildId || !token) return;
    setLoaded(false);
    try {
      const result = await request<{ tickets?: Partial<TicketSettings> & { panels?: Record<string, TicketPanel> } }>(
        `/servers/${encodeURIComponent(guildId)}/tickets`
      );
      const config = result.tickets || {};
      setSettings({
        enabled: config.enabled === true,
        creationMode: config.creationMode === "thread" ? "thread" : "channel",
        categoryId: config.categoryId || null,
        parentChannelId: config.parentChannelId || null,
        supportRoleId: config.supportRoleId || null,
        logChannelId: config.logChannelId || null
      });
      const saved = config.panels || {};
      setPanels(saved);
      const first = Object.keys(saved)[0];
      if (first) {
        setPanelId(first);
        setDraft({ ...defaults(), ...saved[first], menus: saved[first].menus || [], buttons: saved[first].buttons || [] });
        setPublishChannel(saved[first].channelId || "");
      } else {
        setPanelId("");
        setDraft(defaults());
        setPublishChannel("");
      }
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível carregar os tickets.", "error");
    } finally { setLoaded(true); }
  }

  useEffect(() => { void load(); }, [guildId, token]);

  const panelEntries = useMemo(() => Object.entries(panels), [panels]);

  function choosePanel(id: string) {
    const panel = panels[id];
    if (!panel) return;
    setPanelId(id);
    setDraft({ ...defaults(), ...panel, menus: panel.menus || [], buttons: panel.buttons || [] });
    setPublishChannel(panel.channelId || "");
  }

  function updateDraft(patch: Partial<TicketPanel>) {
    setDraft(current => ({ ...current, ...patch }));
  }

  async function saveSettings() {
    setBusy(true);
    try {
      const result = await request<{ tickets: TicketSettings }>(`/servers/${encodeURIComponent(guildId)}/tickets`, {
        method: "PUT", body: JSON.stringify(settings)
      });
      setSettings(current => ({ ...current, ...(result.tickets || {}) }));
      onNotice("Configurações gerais dos tickets salvas.", "success");
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível salvar.", "error");
    } finally { setBusy(false); }
  }

  async function createPanel() {
    const id = `painel-${Date.now().toString(36)}`;
    setBusy(true);
    try {
      const result = await request<{ panel: TicketPanel; panelId: string }>(`/servers/${encodeURIComponent(guildId)}/tickets/panels`, {
        method: "POST", body: JSON.stringify({ panelId: id.trim(), panel: defaults() })
      });
      setPanels(current => ({ ...current, [result.panelId]: result.panel }));
      setPanelId(result.panelId);
      setDraft({ ...defaults(), ...result.panel, buttons: result.panel.buttons || [] });
      setPublishChannel("");
      onNotice("Painel criado. Personalize os menus e botões e salve.", "success");
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível criar o painel.", "error");
    } finally { setBusy(false); }
  }

  async function savePanel(): Promise<boolean> {
    if (!panelId) return false;
    if (draft.menus.length + draft.buttons.length === 0) {
      onNotice("Adicione pelo menos um botão ou select menu antes de salvar.", "error");
      return false;
    }
    setBusy(true);
    try {
      const result = await request<{ panel: TicketPanel }>(`/servers/${encodeURIComponent(guildId)}/tickets/panels/${encodeURIComponent(panelId)}`, {
        method: "PUT", body: JSON.stringify({ ...draft, channelId: publishChannel || null })
      });
      const saved = { ...draft, ...result.panel, buttons: result.panel.buttons || [] };
      setDraft(saved);
      setPanels(current => ({ ...current, [panelId]: saved }));
      onNotice("Painel salvo. Se já estiver publicado, o Gojo atualiza a mensagem.", "success");
      return true;
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível salvar o painel.", "error");
      return false;
    } finally { setBusy(false); }
  }

  async function publishPanel() {
    if (!panelId || !publishChannel) {
      onNotice("Selecione o canal onde o painel será publicado.", "error");
      return;
    }
    setBusy(true);
    try {
      const saved = await savePanel();
      if (!saved) return;
      const result = await request<{ channelId: string; messageId: string }>(`/servers/${encodeURIComponent(guildId)}/tickets/panels/${encodeURIComponent(panelId)}/publish`, {
        method: "POST", body: JSON.stringify({ channelId: publishChannel })
      });
      setDraft(current => ({ ...current, channelId: result.channelId, messageId: result.messageId }));
      setPanels(current => ({ ...current, [panelId]: { ...current[panelId], ...draft, channelId: result.channelId, messageId: result.messageId } }));
      onNotice("Painel publicado/atualizado no Discord.", "success");
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível publicar o painel.", "error");
    } finally { setBusy(false); }
  }

  async function deletePanel() {
    if (!panelId || !window.confirm("Excluir este painel de tickets?")) return;
    setBusy(true);
    try {
      await request(`/servers/${encodeURIComponent(guildId)}/tickets/panels/${encodeURIComponent(panelId)}`, { method: "DELETE" });
      const next = { ...panels };
      delete next[panelId];
      setPanels(next);
      const first = Object.keys(next)[0];
      if (first) choosePanel(first);
      else { setPanelId(""); setDraft(defaults()); setPublishChannel(""); }
      onNotice("Painel excluído.", "success");
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível excluir o painel.", "error");
    } finally { setBusy(false); }
  }

  function addMenu() {
    if (draft.menus.length + Math.ceil(draft.buttons.length / 5) >= 5) { onNotice("O painel já atingiu o limite de 5 linhas de componentes do Discord.", "error"); return; }
    updateDraft({ menus: [...draft.menus, { id: newId("menu"), placeholder: "Escolha uma opção", options: [{ label: "Nova opção", description: "", value: newId("op"), emoji: "" }] }] });
  }
  function addButton() {
    if (draft.buttons.length >= 25 || draft.menus.length + Math.ceil((draft.buttons.length + 1) / 5) > 5) { onNotice("O painel atingiu o limite de componentes do Discord (5 linhas e até 25 botões).", "error"); return; }
    updateDraft({ buttons: [...draft.buttons, { id: newId("btn"), label: "Abrir atendimento", description: "", value: newId("op"), emoji: "", style: "primary" }] });
  }
  function updateMenu(index: number, patch: Partial<TicketMenu>) {
    updateDraft({ menus: draft.menus.map((item, i) => i === index ? { ...item, ...patch } : item) });
  }
  function updateMenuOption(menuIndex: number, optionIndex: number, patch: Partial<TicketOption>) {
    updateDraft({ menus: draft.menus.map((menu, mi) => mi !== menuIndex ? menu : { ...menu, options: menu.options.map((option, oi) => oi === optionIndex ? { ...option, ...patch } : option) }) });
  }
  function addMenuOption(index: number) {
    const menu = draft.menus[index];
    if (menu.options.length >= 25) { onNotice("Cada select menu aceita até 25 opções.", "error"); return; }
    updateMenu(index, { options: [...menu.options, { label: "Nova opção", description: "", value: newId("op"), emoji: "" }] });
  }

  if (!loaded) return <div className="content-card"><p>Carregando sistema de tickets...</p></div>;

  return <>
    <div className="section-heading"><div><h2>Central de Tickets</h2><p>Configure o atendimento e monte os painéis com botões e menus interativos.</p></div></div>
    <div className="content-card">
      <div className="security-master"><div><h3>Sistema de tickets</h3><p className="card-help">Ative para permitir a abertura de novos atendimentos.</p></div><button type="button" className={settings.enabled ? "primary-btn" : "ghost-btn"} onClick={() => setSettings(current => ({ ...current, enabled: !current.enabled }))}>{settings.enabled ? "ATIVO" : "DESATIVADO"}</button></div>
      <div className="form-grid">
        <label className="field-label">Formato de criação<select value={settings.creationMode} onChange={event => setSettings(current => ({ ...current, creationMode: event.target.value as "channel" | "thread" }))}><option value="channel">Canal privado</option><option value="thread">Tópico privado</option></select></label>
        {settings.creationMode === "channel" ? <label className="field-label">Categoria dos tickets<select value={settings.categoryId || ""} onChange={event => setSettings(current => ({ ...current, categoryId: event.target.value || null }))}><option value="">Sem categoria</option>{categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label> : <label className="field-label">Canal-base dos tópicos<select value={settings.parentChannelId || ""} onChange={event => setSettings(current => ({ ...current, parentChannelId: event.target.value || null }))}><option value="">Selecione um canal</option>{channels.map(item => <option key={item.id} value={item.id}>#{item.name}</option>)}</select></label>}
        <label className="field-label">Cargo de suporte<select value={settings.supportRoleId || ""} onChange={event => setSettings(current => ({ ...current, supportRoleId: event.target.value || null }))}><option value="">Sem cargo específico</option>{roles.map(item => <option key={item.id} value={item.id}>@{item.name}</option>)}</select></label>
        <label className="field-label">Canal de logs<select value={settings.logChannelId || ""} onChange={event => setSettings(current => ({ ...current, logChannelId: event.target.value || null }))}><option value="">Sem canal de logs</option>{channels.map(item => <option key={item.id} value={item.id}>#{item.name}</option>)}</select></label>
      </div>
      <button className="primary-btn" disabled={busy} onClick={() => void saveSettings()}>{busy ? "Salvando..." : "Salvar configurações gerais"}</button>
    </div>

    <div className="content-card">
      <div className="security-master"><div><h3>Painéis publicados</h3><p className="card-help">Crie vários painéis e publique cada um no canal desejado.</p></div><button className="primary-btn" disabled={busy} onClick={() => void createPanel()}>+ Criar painel</button></div>
      {panelEntries.length === 0 ? <p className="muted">Nenhum painel criado ainda.</p> : <div className="form-grid"><label className="field-label">Painel<select value={panelId} onChange={event => choosePanel(event.target.value)}>{panelEntries.map(([id, panel]) => <option key={id} value={id}>{panel.name || id} · {id}</option>)}</select></label><div className="field-label">Status da publicação<p className="card-help">{draft.messageId ? "Publicado no Discord" : "Ainda não publicado"}</p></div></div>}
    </div>

    {panelId && <div className="content-card">
      <h3>Personalizar painel · {panelId}</h3>
      <div className="form-grid">
        <label className="field-label">Nome interno<input value={draft.name} maxLength={80} onChange={event => updateDraft({ name: event.target.value })}/></label>
        <label className="field-label">Título<input value={draft.title} maxLength={256} onChange={event => updateDraft({ title: event.target.value })}/></label>
        <label className="field-label">Descrição<textarea value={draft.description} maxLength={4000} onChange={event => updateDraft({ description: event.target.value })}/></label>
        <label className="field-label">Imagem do painel (URL HTTPS)<input value={draft.image || ""} placeholder="https://..." onChange={event => updateDraft({ image: event.target.value || null })}/></label>
        <label className="field-label">Canal para publicar<select value={publishChannel} onChange={event => setPublishChannel(event.target.value)}><option value="">Selecione um canal</option>{channels.map(item => <option key={item.id} value={item.id}>#{item.name}</option>)}</select></label>
      </div>
      <div className="security-master"><div><h3>Menus de seleção</h3><p className="card-help">Adicione/remova menus e edite cada opção. Cada opção abre um atendimento.</p></div><button className="ghost-btn" onClick={addMenu} disabled={busy || draft.menus.length + Math.ceil(draft.buttons.length / 5) >= 5}>+ Adicionar select menu</button></div>
      {draft.menus.map((menu, mi) => <div key={menu.id} className="ticket-builder-block">
        <div className="security-master"><b>Menu {mi + 1}</b><button className="danger-btn" onClick={() => updateDraft({ menus: draft.menus.filter((_, i) => i !== mi) })}>Remover menu</button></div>
        <label className="field-label">Texto do menu<input value={menu.placeholder} maxLength={150} onChange={event => updateMenu(mi, { placeholder: event.target.value })}/></label>
        {menu.options.map((option, oi) => <div className="ticket-option-editor" key={option.value}>
          <div className="security-master"><b>Opção {oi + 1}</b><button className="danger-btn" onClick={() => updateMenu(mi, { options: menu.options.filter((_, i) => i !== oi) })} disabled={menu.options.length <= 1}>Remover opção</button></div>
          <div className="form-grid">
            <label className="field-label">Nome<input value={option.label} maxLength={100} onChange={event => updateMenuOption(mi, oi, { label: event.target.value })}/></label>
            <label className="field-label">Descrição<input value={option.description || ""} maxLength={100} onChange={event => updateMenuOption(mi, oi, { description: event.target.value })}/></label>
            <label className="field-label">Valor interno<input value={option.value} maxLength={100} onChange={event => updateMenuOption(mi, oi, { value: event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "_") })}/></label>
            <label className="field-label">Emoji<input value={option.emoji || ""} placeholder="ticket ou emoji Discord" onChange={event => updateMenuOption(mi, oi, { emoji: event.target.value })}/></label>
            <label className="field-label">Cargo de suporte específico<select value={option.supportRoleId || ""} onChange={event => updateMenuOption(mi, oi, { supportRoleId: event.target.value || null })}><option value="">Usar cargo geral</option>{roles.map(role => <option key={role.id} value={role.id}>@{role.name}</option>)}</select></label>
          </div>
        </div>)}
        <button className="ghost-btn" onClick={() => addMenuOption(mi)} disabled={menu.options.length >= 25}>+ Adicionar opção ao menu</button>
      </div>)}

      <div className="security-master"><div><h3>Botões de abertura</h3><p className="card-help">Botões também abrem tickets diretamente, sem precisar escolher um menu.</p></div><button className="ghost-btn" onClick={addButton} disabled={draft.buttons.length >= 25 || draft.menus.length + Math.ceil((draft.buttons.length + 1) / 5) > 5}>+ Adicionar botão</button></div>
      {draft.buttons.map((button, bi) => <div className="ticket-option-editor" key={button.id}>
        <div className="security-master"><b>Botão {bi + 1}</b><button className="danger-btn" onClick={() => updateDraft({ buttons: draft.buttons.filter((_, i) => i !== bi) })}>Remover botão</button></div>
        <div className="form-grid">
          <label className="field-label">Texto do botão<input value={button.label} maxLength={80} onChange={event => updateDraft({ buttons: draft.buttons.map((item, i) => i === bi ? { ...item, label: event.target.value } : item) })}/></label>
          <label className="field-label">Descrição do atendimento<input value={button.description || ""} maxLength={100} onChange={event => updateDraft({ buttons: draft.buttons.map((item, i) => i === bi ? { ...item, description: event.target.value } : item) })}/></label>
          <label className="field-label">Valor interno<input value={button.value} maxLength={100} onChange={event => updateDraft({ buttons: draft.buttons.map((item, i) => i === bi ? { ...item, value: event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "_") } : item) })}/></label>
          <label className="field-label">Emoji<input value={button.emoji || ""} placeholder="ticket ou emoji Discord" onChange={event => updateDraft({ buttons: draft.buttons.map((item, i) => i === bi ? { ...item, emoji: event.target.value } : item) })}/></label>
          <label className="field-label">Estilo<select value={button.style || "primary"} onChange={event => updateDraft({ buttons: draft.buttons.map((item, i) => i === bi ? { ...item, style: event.target.value as TicketButton["style"] } : item) })}><option value="primary">Azul</option><option value="secondary">Cinza</option><option value="success">Verde</option><option value="danger">Vermelho</option></select></label>
          <label className="field-label">Cargo de suporte específico<select value={button.supportRoleId || ""} onChange={event => updateDraft({ buttons: draft.buttons.map((item, i) => i === bi ? { ...item, supportRoleId: event.target.value || null } : item) })}><option value="">Usar cargo geral</option>{roles.map(role => <option key={role.id} value={role.id}>@{role.name}</option>)}</select></label>
        </div>
      </div>)}
      <div className="ticket-panel-actions"><button className="primary-btn" disabled={busy} onClick={() => void savePanel()}>{busy ? "Salvando..." : "Salvar painel"}</button><button className="ghost-btn" disabled={busy || !publishChannel} onClick={() => void publishPanel()}>Publicar / atualizar no Discord</button><button className="danger-btn" disabled={busy} onClick={() => void deletePanel()}>Excluir painel</button></div>
    </div>}
  </>;
}
