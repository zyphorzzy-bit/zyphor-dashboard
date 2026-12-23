import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Gift, RefreshCw, Trophy, Users, RotateCcw, StopCircle } from "lucide-react";

type Channel = { id: string; name: string; type?: number };
type Giveaway = {
  id: string; title: string; description?: string; prize: string; image?: string | null;
  winnerCount: number; duration: number; createdAt: number; endsAt: number;
  participants: string[]; winners?: string[]; status: string; channelId: string;
  messageId?: string | null; endedAt?: number;
};

type Props = {
  guildId: string;
  token: string;
  channels: Channel[];
  onNotice: (message: string, kind?: "success" | "error" | "info") => void;
};

const API = "https://gojo-zyphor.fadehost.app/api";

export default function Giveaways({ guildId, token, channels, onNotice }: Props) {
  const [active, setActive] = useState<Giveaway[]>([]);
  const [history, setHistory] = useState<Giveaway[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [prize, setPrize] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [channelId, setChannelId] = useState("");
  const [winnerCount, setWinnerCount] = useState("1");
  const [duration, setDuration] = useState("86400000");

  const request = useCallback(async (path: string, init: RequestInit = {}) => {
    const response = await fetch(API + path, {
      ...init,
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers
      },
      cache: "no-store"
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.error) throw new Error(String(result.error || result.message || "Falha ao comunicar com o Gojo."));
    return result;
  }, [token]);

  const reload = useCallback(async () => {
    if (!guildId || !token) return;
    setLoading(true);
    try {
      const result = await request("/servers/" + encodeURIComponent(guildId) + "/giveaways");
      setActive(Array.isArray(result.active) ? result.active : []);
      setHistory(Array.isArray(result.history) ? result.history : []);
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível carregar os sorteios.", "error");
    } finally {
      setLoading(false);
    }
  }, [guildId, token, request, onNotice]);

  useEffect(() => { void reload(); }, [reload]);

  async function createGiveaway(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!guildId) return;
    setSaving(true);
    try {
      await request("/servers/" + encodeURIComponent(guildId) + "/giveaways", {
        method: "POST",
        body: JSON.stringify({
          title, prize, description, image: image.trim() || null, channelId,
          winnerCount: Number(winnerCount), duration: Number(duration)
        })
      });
      setTitle(""); setPrize(""); setDescription(""); setImage("");
      onNotice("Sorteio publicado no Discord.", "success");
      await reload();
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível publicar o sorteio.", "error");
    } finally { setSaving(false); }
  }

  async function runAction(id: string, action: "end" | "reroll") {
    if (!window.confirm(action === "end" ? "Encerrar este sorteio agora e escolher os ganhadores?" : "Sortear novos ganhadores para este sorteio?")) return;
    setSaving(true);
    try {
      const result = await request("/servers/" + encodeURIComponent(guildId) + "/giveaways/" + encodeURIComponent(id) + "/" + action, { method: "POST" });
      onNotice(action === "end" ? "Sorteio encerrado e resultado publicado." : "Novo resultado publicado.", "success");
      if (action === "reroll" && Array.isArray(result.winners)) {
        onNotice("Novos ganhadores: " + result.winners.map((id: string) => "<@" + id + ">").join(", "), "info");
      }
      await reload();
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "A ação não foi concluída.", "error");
    } finally { setSaving(false); }
  }

  const date = (value: number) => value ? new Date(value).toLocaleString("pt-BR") : "—";

  if (!guildId) return <div className="content-card"><h2>Selecione um servidor</h2><p className="card-help">Escolha um servidor para gerenciar os sorteios do Gojo.</p></div>;

  return (
    <>
      <div className="section-heading">
        <div><h2><Gift size={22} style={{ verticalAlign: "middle", marginRight: 8 }} />Central de sorteios</h2><p>Crie sorteios no Discord e acompanhe participantes, encerramentos e resultados.</p></div>
        <button className="ghost-btn" onClick={() => void reload()} disabled={loading || saving}><RefreshCw size={16} /> Atualizar</button>
      </div>

      <form className="content-card" onSubmit={createGiveaway}>
        <h3>Criar sorteio</h3>
        <p className="card-help">A publicação é feita pelo próprio Gojo no canal selecionado.</p>
        <label className="field-label">Título do sorteio<input required maxLength={150} value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Sorteio de lançamento" /></label>
        <label className="field-label">Prêmio<input required maxLength={300} value={prize} onChange={e => setPrize(e.target.value)} placeholder="O que será sorteado?" /></label>
        <label className="field-label">Descrição<textarea rows={3} maxLength={1500} value={description} onChange={e => setDescription(e.target.value)} placeholder="Informações adicionais (opcional)" /></label>
        <label className="field-label">Imagem / banner (URL HTTPS)<input type="url" value={image} onChange={e => setImage(e.target.value)} placeholder="https://..." /></label>
        <div className="form-grid">
          <label className="field-label">Canal de publicação<select required value={channelId} onChange={e => setChannelId(e.target.value)}><option value="">Selecione o canal</option>{channels.filter(ch => [0,5].includes(ch.type || 0)).map(ch => <option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
          <label className="field-label">Quantidade de ganhadores<select value={winnerCount} onChange={e => setWinnerCount(e.target.value)}>{Array.from({length:20},(_,i)=>i+1).map(n=><option key={n} value={n}>{n}</option>)}</select></label>
          <label className="field-label">Duração<select value={duration} onChange={e => setDuration(e.target.value)}><option value="3600000">1 hora</option><option value="21600000">6 horas</option><option value="43200000">12 horas</option><option value="86400000">24 horas</option><option value="172800000">2 dias</option><option value="604800000">7 dias</option><option value="2592000000">30 dias</option></select></label>
        </div>
        {image.trim() && <div className="giveaway-preview"><b>Prévia da imagem</b><img src={image} alt="Prévia do banner do sorteio" onError={e => { e.currentTarget.style.display = "none"; }} /></div>}
        <button className="primary-btn" type="submit" disabled={saving || !title.trim() || !prize.trim() || !channelId}>{saving ? "Publicando..." : "Publicar sorteio"}</button>
      </form>

      <div className="content-card">
        <div className="security-master"><div><h3>Sorteios ativos</h3><p className="card-help">Ações refletem diretamente na mensagem publicada pelo Gojo.</p></div><span className="status-pill is-on">{active.length} ATIVO(S)</span></div>
        {loading ? <p className="muted">Carregando sorteios...</p> : active.length ? active.map(item => (
          <div className="data-row giveaway-row" key={item.id}>
            <span><b>{item.title}</b><small>Prêmio: {item.prize} · <Users size={13} style={{verticalAlign:"middle"}} /> {item.participants?.length || 0} participantes · <Trophy size={13} style={{verticalAlign:"middle"}} /> {item.winnerCount} ganhador(es)</small><small>Encerra: {date(item.endsAt)} · Canal: #{channels.find(ch=>ch.id===item.channelId)?.name || item.channelId}</small>{item.participants?.length > 0 && <details><summary>Ver participantes ({item.participants.length})</summary><p>{item.participants.map(id => "@" + id).join(", ")}</p></details>}</span>
            <button className="danger-btn" disabled={saving} onClick={() => void runAction(item.id,"end")}><StopCircle size={15}/> Encerrar</button>
          </div>
        )) : <p className="muted">Nenhum sorteio ativo neste servidor.</p>}
      </div>

      <div className="content-card">
        <h3><Trophy size={18} style={{verticalAlign:"middle",marginRight:8}}/>Histórico de sorteios</h3>
        {history.length ? history.map(item => (
          <div className="data-row giveaway-row" key={item.id}>
            <span><b>{item.title}</b><small>Prêmio: {item.prize} · {item.participants?.length || 0} participantes · Encerrado: {date(item.endedAt || item.endsAt)}</small><small>Ganhadores: {item.winners?.length ? item.winners.map(id=>"@" + id).join(", ") : "Nenhum"}</small></span>
            <button className="ghost-btn" disabled={saving || !(item.participants?.length)} onClick={() => void runAction(item.id,"reroll")}><RotateCcw size={15}/> Novo sorteio</button>
          </div>
        )) : <p className="muted">Ainda não há sorteios encerrados.</p>}
      </div>
    </>
  );
}
