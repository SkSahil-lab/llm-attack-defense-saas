import { useState } from "react";

type Section = "Overview" | "AI Assistant" | "Documents" | "Team & Roles" | "Activity" | "Settings";

const navigation: { label: Section; icon: string }[] = [
  { label: "Overview", icon: "◫" },
  { label: "AI Assistant", icon: "✳" },
  { label: "Documents", icon: "▤" },
  { label: "Team & Roles", icon: "♧" },
  { label: "Activity", icon: "◷" },
  { label: "Settings", icon: "⚙" },
];

const setupItems = [
  { title: "Connect your workspace", detail: "Organization identity and membership", state: "Not configured" },
  { title: "Invite your team", detail: "Add admins and members with clear access", state: "Not configured" },
  { title: "Add a private document", detail: "Upload a file visible only to permitted people", state: "Not configured" },
  { title: "Start a grounded conversation", detail: "Ask questions using your approved sources", state: "Not configured" },
];

function App() {
  const [active, setActive] = useState<Section>("Overview");
  const [workspace, setWorkspace] = useState("Company Alpha");
  const [workspaceMenu, setWorkspaceMenu] = useState(false);

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <a className="wordmark" href="#" onClick={(event) => { event.preventDefault(); setActive("Overview"); }}>
          <span className="mark">t</span>
          <span>traceveil<small>AI WORKSPACE</small></span>
        </a>

        <div className="workspace-picker-wrap">
          <button className="workspace-picker" onClick={() => setWorkspaceMenu(!workspaceMenu)} aria-expanded={workspaceMenu}>
            <span className="workspace-avatar">{workspace === "Company Alpha" ? "A" : "B"}</span>
            <span className="workspace-name"><strong>{workspace}</strong><small>Preview workspace</small></span>
            <span className="chevron">⌄</span>
          </button>
          {workspaceMenu && (
            <div className="workspace-menu">
              {["Company Alpha", "Company Beta"].map((name) => (
                <button key={name} onClick={() => { setWorkspace(name); setWorkspaceMenu(false); }}>
                  <span className="workspace-avatar small">{name === "Company Alpha" ? "A" : "B"}</span>
                  <span>{name}</span>
                  {workspace === name && <span className="selected-mark">✓</span>}
                </button>
              ))}
              <p>Visual preview only. Tenant isolation is not implemented yet.</p>
            </div>
          )}
        </div>

        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Workspace navigation">
          {navigation.map((item) => (
            <button key={item.label} className={active === item.label ? "nav-item active" : "nav-item"} onClick={() => setActive(item.label)}>
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === "AI Assistant" && <span className="nav-soon">SETUP</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">?</span>
            <div><strong>Need a hand?</strong><small>Workspace guidance</small></div>
            <span className="help-arrow">↗</span>
          </div>
          <button className="profile-button">
            <span className="profile-avatar">SA</span>
            <span className="profile-copy"><strong>Preview account</strong><small>Admin · not signed in</small></span>
            <span className="profile-more">···</span>
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{active}</strong></div>
          <div className="topbar-right">
            <span className="preview-label"><i /> LOCAL PREVIEW</span>
            <button className="icon-button" aria-label="Notifications" title="Notifications">♧</button>
            <span className="topbar-divider" />
            <span className="topbar-avatar">SA</span>
          </div>
        </header>

        <div className="preview-notice">
          <span className="notice-symbol">i</span>
          <span><strong>Interface preview.</strong> Authentication, live data and tenant enforcement are not connected yet. No real account or workspace data is being shown.</span>
        </div>

        {active === "Overview" ? (
          <section className="page-content">
            <div className="page-heading">
              <div>
                <div className="overline">YOUR WORKSPACE</div>
                <h1>Good to have you here.</h1>
                <p>Set up your team and private knowledge space to get started.</p>
              </div>
              <button className="button button-primary" onClick={() => setActive("Team & Roles")}>Set up your team <span>→</span></button>
            </div>

            <div className="overview-grid">
              <section className="setup-panel">
                <div className="panel-heading">
                  <div><span className="section-kicker">GETTING STARTED</span><h2>Build your workspace</h2></div>
                  <span className="progress-count">0 <i>/</i> 4</span>
                </div>
                <div className="setup-progress"><span /></div>
                <div className="setup-list">
                  {setupItems.map((item, index) => (
                    <div className="setup-row" key={item.title}>
                      <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
                      <div className="setup-copy"><strong>{item.title}</strong><small>{item.detail}</small></div>
                      <span className="not-configured">{item.state}</span>
                      <span className="row-arrow">↗</span>
                    </div>
                  ))}
                </div>
              </section>

              <aside className="workspace-aside">
                <div className="aside-card identity-card">
                  <div className="aside-top"><span className="section-kicker">WORKSPACE IDENTITY</span><span className="identity-icon">⌘</span></div>
                  <div className="identity-avatar">{workspace === "Company Alpha" ? "A" : "B"}</div>
                  <h3>{workspace}</h3>
                  <p>Separate space for your people, documents and AI activity.</p>
                  <div className="identity-foot"><span>STATUS</span><strong>Not configured</strong></div>
                </div>
                <div className="aside-card privacy-card">
                  <span className="privacy-icon">◇</span>
                  <div><strong>Private by design</strong><p>Access should be checked on the server for every workspace action—not just hidden in the interface.</p></div>
                </div>
              </aside>
            </div>

            <div className="lower-grid">
              <section className="empty-panel">
                <div className="empty-panel-head"><div><span className="section-kicker">KNOWLEDGE BASE</span><h2>Your documents</h2></div><button className="text-action" onClick={() => setActive("Documents")}>View documents <span>→</span></button></div>
                <div className="empty-state"><span className="empty-symbol">▤</span><strong>No documents yet</strong><p>Private files will appear here once secure upload and access controls are connected.</p></div>
              </section>
              <section className="empty-panel">
                <div className="empty-panel-head"><div><span className="section-kicker">WORKSPACE HISTORY</span><h2>Recent activity</h2></div><button className="text-action" onClick={() => setActive("Activity")}>View activity <span>→</span></button></div>
                <div className="empty-state"><span className="empty-symbol">◷</span><strong>Nothing to show yet</strong><p>Verified workspace events will appear here. Activity is not generated from sample data.</p></div>
              </section>
            </div>
          </section>
        ) : (
          <section className="page-content secondary-page">
            <div className="page-heading">
              <div><div className="overline">WORKSPACE</div><h1>{active}</h1><p>{sectionDescription(active)}</p></div>
            </div>
            <div className="coming-panel">
              <span className="coming-symbol">{navigation.find((item) => item.label === active)?.icon}</span>
              <span className="section-kicker">FOUNDATION IN PROGRESS</span>
              <h2>This area is being built.</h2>
              <p>{sectionDescription(active)} The interface will be connected to real, permission-checked services before this feature is marked available.</p>
              <button className="button button-secondary" onClick={() => setActive("Overview")}>Back to overview</button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function sectionDescription(section: Section) {
  const descriptions: Record<Section, string> = {
    "Overview": "Your workspace at a glance.",
    "AI Assistant": "Ask questions grounded in documents you are allowed to access.",
    "Documents": "Manage private files and their access permissions.",
    "Team & Roles": "Manage workspace members and what each person can do.",
    "Activity": "Review a traceable history of workspace events.",
    "Settings": "Manage organization details and security preferences.",
  };
  return descriptions[section];
}

export default App;
