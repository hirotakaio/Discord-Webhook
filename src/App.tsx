import { useMemo, useState } from "react";
import type { BuilderComponent, BuilderKind } from "./types";
import { buildPayload, downloadText, makeComponent, makeId } from "./utils";

const initialComponents: BuilderComponent[] = [
  {
    id: makeId(),
    kind: "container",
    accentColor: "#5865f2",
    spoiler: false,
    content: "**Welcome!**\nThis is a Components V2 container. Customize the text and accent color.",
  },
];

const palette: { kind: BuilderKind; label: string; icon: string; description: string }[] = [
  { kind: "container", label: "Container", icon: "▣", description: "Group content together" },
  { kind: "text", label: "Text display", icon: "≡", description: "Markdown-supported text" },
  { kind: "section", label: "Section", icon: "☷", description: "Text with an accessory" },
  { kind: "gallery", label: "Media gallery", icon: "▦", description: "Display image URLs" },
  { kind: "separator", label: "Separator", icon: "—", description: "Add visual spacing" },
  { kind: "actionRow", label: "Action row", icon: "▱", description: "Add a link button" },
];

function App() {
  const [components, setComponents] = useState<BuilderComponent[]>(initialComponents);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [activeTab, setActiveTab] = useState<"preview" | "json">("preview");
  const [notice, setNotice] = useState("");
  const [jsonDraft, setJsonDraft] = useState("");

  const payload = useMemo(() => buildPayload(components, username, avatarUrl), [components, username, avatarUrl]);
  const json = useMemo(() => JSON.stringify(payload, null, 2), [payload]);

  function update(id: string, patch: Partial<BuilderComponent>) {
    setComponents(current => current.map(item => item.id === id ? { ...item, ...patch } : item));
  }

  function add(kind: BuilderKind) {
    const next = makeComponent(kind);
    setComponents(current => [...current, next]);
    setNotice(`${palette.find(item => item.kind === kind)?.label} added`);
    window.setTimeout(() => setNotice(""), 1800);
  }

  function remove(id: string) {
    setComponents(current => current.filter(item => item.id !== id));
  }

  function move(index: number, direction: -1 | 1) {
    setComponents(current => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function copyJson() {
    await navigator.clipboard.writeText(json);
    setNotice("JSON copied to clipboard");
    window.setTimeout(() => setNotice(""), 2000);
  }

  async function sendWebhook() {
    if (!/^https:\/\/discord\.com\/api\/webhooks\//.test(webhookUrl.trim())) {
      setNotice("Enter a valid Discord webhook URL first");
      return;
    }
    try {
      const response = await fetch(webhookUrl.trim(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: json,
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || `Discord returned HTTP ${response.status}`);
      }
      setNotice("Webhook message sent");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to send webhook");
    }
    window.setTimeout(() => setNotice(""), 4000);
  }

  function applyJson() {
    try {
      const parsed = JSON.parse(jsonDraft) as { username?: string; avatar_url?: string; components?: unknown[] };
      if (!Array.isArray(parsed.components)) throw new Error("Payload must contain a components array.");
      setUsername(parsed.username || "");
      setAvatarUrl(parsed.avatar_url || "");
      setNotice("JSON is valid. Component editor remains unchanged for custom component structures.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Invalid JSON");
    }
    window.setTimeout(() => setNotice(""), 3500);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Webhook Studio home">
          <span className="brand-mark">W</span>
          <span>Webhook<span className="brand-light">Studio</span></span>
        </a>
        <div className="topbar-center"><span className="status-dot" /> Message builder <span className="version-pill">Components V2</span></div>
        <div className="topbar-actions">
          <button className="button button-quiet" onClick={() => { setComponents(initialComponents); setUsername(""); setAvatarUrl(""); }}>Reset</button>
          <button className="button button-secondary" onClick={() => downloadText("webhook-payload.json", json)}>↓ <span>Export JSON</span></button>
          <button className="button button-primary" onClick={sendWebhook}>Send webhook <span>↗</span></button>
        </div>
      </header>

      <main className="workspace">
        <section className="editor-column">
          <div className="panel-heading">
            <div><p className="eyebrow">MESSAGE COMPOSER</p><h1>Build your message</h1><p className="subheading">Compose a Discord message with visual components.</p></div>
            <span className="component-count">{components.length} components</span>
          </div>

          <div className="settings-card">
            <div className="field full-field">
              <label htmlFor="webhook">WEBHOOK URL</label>
              <input id="webhook" type="password" autoComplete="off" placeholder="https://discord.com/api/webhooks/..." value={webhookUrl} onChange={event => setWebhookUrl(event.target.value)} />
              <small>Your webhook URL stays in this browser session and is never added to the JSON payload.</small>
            </div>
            <div className="field-grid">
              <div className="field"><label htmlFor="username">USERNAME OVERRIDE <span>(OPTIONAL)</span></label><input id="username" placeholder="Uses webhook default" value={username} onChange={event => setUsername(event.target.value)} /></div>
              <div className="field"><label htmlFor="avatar">AVATAR URL OVERRIDE <span>(OPTIONAL)</span></label><input id="avatar" placeholder="Uses webhook default" value={avatarUrl} onChange={event => setAvatarUrl(event.target.value)} /></div>
            </div>
          </div>

          <div className="section-heading"><div><p className="eyebrow">TOP-LEVEL COMPONENTS</p><p className="section-help">Add components and edit their content below.</p></div><span className="count-bubble">{components.length}</span></div>

          <div className="component-list">
            {components.map((item, index) => (
              <article className="component-card" key={item.id}>
                <div className="component-card-head">
                  <div className="drag-label"><span className="grip">⠿</span>{item.kind === "actionRow" ? "ACTION ROW" : item.kind.toUpperCase()}</div>
                  <div className="card-controls">
                    <button aria-label="Move component up" title="Move up" disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
                    <button aria-label="Move component down" title="Move down" disabled={index === components.length - 1} onClick={() => move(index, 1)}>↓</button>
                    <button aria-label="Remove component" title="Remove" className="remove-button" onClick={() => remove(item.id)}>×</button>
                  </div>
                </div>

                {item.kind === "container" && <div className="toggle-list">
                  <label className="toggle-row"><span><strong>Accent color</strong><small>Show a colored bar on this container</small></span><input type="checkbox" checked={Boolean(item.accentColor)} onChange={event => update(item.id, { accentColor: event.target.checked ? "#5865f2" : undefined })} /></label>
                  {item.accentColor && <label className="color-row">Accent color <input type="color" value={item.accentColor} onChange={event => update(item.id, { accentColor: event.target.value })} /></label>}
                  <label className="toggle-row"><span><strong>Spoiler</strong><small>Hide container contents until clicked</small></span><input type="checkbox" checked={Boolean(item.spoiler)} onChange={event => update(item.id, { spoiler: event.target.checked })} /></label>
                </div>}
                {item.kind === "container" && <div className="field component-field"><label>CONTAINER CONTENT <span>(MARKDOWN SUPPORTED)</span></label><textarea rows={3} value={item.content || ""} onChange={event => update(item.id, { content: event.target.value })} placeholder="Write inside the container..." /></div>}

                {item.kind === "text" && <div className="field component-field"><label>CONTENT <span>(MARKDOWN SUPPORTED)</span></label><textarea rows={3} value={item.content || ""} onChange={event => update(item.id, { content: event.target.value })} placeholder="Write your message..." /></div>}
                {item.kind === "section" && <div className="field component-field"><label>SECTION TEXT</label><textarea rows={3} value={item.content || ""} onChange={event => update(item.id, { content: event.target.value })} /><div className="field-grid compact"><div className="field"><label>LINK LABEL</label><input value={item.accessoryLabel || ""} onChange={event => update(item.id, { accessoryLabel: event.target.value })} /></div><div className="field"><label>LINK URL</label><input value={item.accessoryUrl || ""} onChange={event => update(item.id, { accessoryUrl: event.target.value })} /></div></div></div>}
                {item.kind === "gallery" && <div className="field component-field"><label>IMAGE URLS <span>(ONE PER LINE)</span></label><textarea rows={3} value={(item.galleryUrls || []).join("\n")} onChange={event => update(item.id, { galleryUrls: event.target.value.split("\n").map(value => value.trim()).filter(Boolean) })} placeholder="https://example.com/image.png" /></div>}
                {item.kind === "separator" && <div className="field-grid compact separator-options"><label className="toggle-row"><span><strong>Show divider line</strong></span><input type="checkbox" checked={item.divider !== false} onChange={event => update(item.id, { divider: event.target.checked })} /></label><div className="field"><label>SPACING</label><select value={item.spacing || "small"} onChange={event => update(item.id, { spacing: event.target.value as "small" | "large" })}><option value="small">Small</option><option value="large">Large</option></select></div></div>}
                {item.kind === "actionRow" && <div className="field-grid compact component-field"><div className="field"><label>BUTTON LABEL</label><input value={item.buttonLabel || ""} onChange={event => update(item.id, { buttonLabel: event.target.value })} /></div><div className="field"><label>BUTTON URL</label><input value={item.buttonUrl || ""} onChange={event => update(item.id, { buttonUrl: event.target.value })} /></div></div>}
              </article>
            ))}
            {components.length === 0 && <div className="empty-state">No components yet. Choose a component below to get started.</div>}
          </div>

          <div className="add-section">
            <div className="section-heading"><div><p className="eyebrow">ADD COMPONENT</p><p className="section-help">Choose a block to add to your message.</p></div></div>
            <div className="palette-grid">
              {palette.map(item => <button className="palette-button" key={item.kind} onClick={() => add(item.kind)}><span className="palette-icon">{item.icon}</span><span><strong>{item.label}</strong><small>{item.description}</small></span><span className="plus">+</span></button>)}
            </div>
          </div>
        </section>

        <aside className="preview-column">
          <div className="preview-sticky">
            <div className="preview-tabs">
              <button className={activeTab === "preview" ? "active" : ""} onClick={() => setActiveTab("preview")}>Preview</button>
              <button className={activeTab === "json" ? "active" : ""} onClick={() => { setJsonDraft(json); setActiveTab("json"); }}>JSON payload</button>
            </div>
            {activeTab === "preview" ? <div className="discord-preview">
              <div className="bot-avatar">{username.trim() ? username.trim().slice(0, 1).toUpperCase() : "W"}</div>
              <div className="message-content">
                <div className="message-meta"><strong>{username.trim() || "Webhook bot"}</strong><span className="app-tag">APP</span><time>now</time></div>
                <div className="message-body">
                  {components.length === 0 && <p className="muted-preview">Your message preview will appear here.</p>}
                  {components.map(item => <PreviewComponent key={item.id} item={item} />)}
                </div>
              </div>
            </div> : <div className="json-panel">
              <div className="json-toolbar"><span>application/json</span><button onClick={copyJson}>Copy JSON</button></div>
              <textarea spellCheck={false} value={jsonDraft || json} onChange={event => setJsonDraft(event.target.value)} />
              <button className="button button-secondary apply-json" onClick={applyJson}>Validate JSON</button>
              <p className="json-note">The generated payload uses Discord's Components V2 message flag (32768).</p>
            </div>}
            <div className="preview-footer"><span className="status-dot" /> Live preview <span className="footer-divider">·</span> Discord Components V2</div>
          </div>
        </aside>
      </main>

      {notice && <div className="toast" role="status">{notice}</div>}
      <footer className="site-footer"><span>Webhook Studio</span><span>Built for Discord webhooks · Your webhook URL is not saved</span></footer>
    </div>
  );
}

function PreviewComponent({ item }: { item: BuilderComponent }) {
  if (item.kind === "container") return <div className={`preview-container ${item.spoiler ? "spoiler" : ""}`} style={item.accentColor ? { borderLeftColor: item.accentColor } : undefined}><div className="preview-text">{(item.content || "Container content").split("\\n").map((line, index) => <p key={index}>{renderInline(line)}</p>)}</div>{item.spoiler && <span className="spoiler-label">SPOILER</span>}</div>;
  if (item.kind === "text") return <div className="preview-text">{(item.content || "").split("\n").map((line, index) => <p key={index}>{renderInline(line)}</p>)}</div>;
  if (item.kind === "section") return <div className="preview-section"><div className="preview-text">{(item.content || "").split("\n").map((line, index) => <p key={index}>{renderInline(line)}</p>)}</div>{item.accessoryLabel && <a href={item.accessoryUrl || "#"} onClick={event => event.preventDefault()} className="preview-link-button">{item.accessoryLabel} ↗</a>}</div>;
  if (item.kind === "gallery") return <div className="preview-gallery">{(item.galleryUrls || []).map(url => <img key={url} src={url} alt="Webhook gallery item" onError={event => { event.currentTarget.style.display = "none"; }} />)}</div>;
  if (item.kind === "separator") return <div className={`preview-separator ${item.spacing === "large" ? "large" : ""}`}>{item.divider !== false && <span />}</div>;
  return <div className="preview-actions"><a href={item.buttonUrl || "#"} onClick={event => event.preventDefault()}>{item.buttonLabel || "Open link"}</a></div>;
}

function renderInline(line: string) {
  const pieces = line.split(/(\*\*.*?\*\*|\*.*?\*|~~.*?~~|\`.*?\`)/g);
  return pieces.map((piece, index) => {
    if (piece.startsWith("**") && piece.endsWith("**")) return <strong key={index}>{piece.slice(2, -2)}</strong>;
    if (piece.startsWith("*") && piece.endsWith("*")) return <em key={index}>{piece.slice(1, -1)}</em>;
    if (piece.startsWith("~~") && piece.endsWith("~~")) return <del key={index}>{piece.slice(2, -2)}</del>;
    if (piece.startsWith("`") && piece.endsWith("`")) return <code key={index}>{piece.slice(1, -1)}</code>;
    return piece;
  });
}

export default App;