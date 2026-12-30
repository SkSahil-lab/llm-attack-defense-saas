import { useState } from "react";
import {
  Button,
  EmptyState,
  PageHeading,
  PreviewNotice,
  SectionLabel,
  StatusLabel,
} from "./components/ui";

type Section =
  | "Overview"
  | "AI Assistant"
  | "Documents"
  | "Team & Roles"
  | "Activity"
  | "Settings"
  | "Onboarding"
  | "Sign in";

const navigation: { label: Exclude<Section, "Onboarding" | "Sign in">; icon: string }[] = [
  { label: "Overview", icon: "◫" },
  { label: "AI Assistant", icon: "✳" },
  { label: "Documents", icon: "▤" },
  { label: "Team & Roles", icon: "♧" },
  { label: "Activity", icon: "◷" },
  { label: "Settings", icon: "⚙" },
];

const setupItems: { title: string; detail: string; target: Section }[] = [
  { title: "Connect your workspace", detail: "Organization identity and membership", target: "Onboarding" },
  { title: "Invite your team", detail: "Add admins and members with clear access", target: "Team & Roles" },
  { title: "Add a private document", detail: "Upload a file visible only to permitted people", target: "Documents" },
  { title: "Start a grounded conversation", detail: "Ask questions using your approved sources", target: "AI Assistant" },
];

function App() {
  const [active, setActive] = useState<Section>("Overview");
  const [workspace, setWorkspace] = useState("Company Alpha");
  const [workspaceMenu, setWorkspaceMenu] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const selectSection = (section: Section) => {
    setActive(section);
    setProfileMenu(false);
    setNotificationsOpen(false);
    setHelpOpen(false);
  };

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <button className="wordmark" onClick={() => selectSection("Overview")} aria-label="TRACEVEIL workspace home">
          <span className="mark">t</span>
          <span>traceveil<small>AI WORKSPACE</small></span>
        </button>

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
              <p>Visual preview only. Server-enforced tenant isolation is not implemented yet.</p>
            </div>
          )}
        </div>

        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Workspace navigation">
          {navigation.map((item) => (
            <button key={item.label} className={active === item.label ? "nav-item active" : "nav-item"} onClick={() => selectSection(item.label)} aria-current={active === item.label ? "page" : undefined}>
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
              {item.label === "AI Assistant" && <span className="nav-soon">SETUP</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="help-card" onClick={() => setHelpOpen(!helpOpen)} aria-expanded={helpOpen}>
            <span className="help-icon">?</span>
            <span className="help-copy"><strong>Need a hand?</strong><small>Workspace guidance</small></span>
            <span className="help-arrow">↗</span>
          </button>
          {helpOpen && (
            <div className="sidebar-popover help-popover">
              <strong>Workspace guidance</strong>
              <p>This is a preview of the two-tenant target application. Sign-in, data storage and server-side access checks are still being built.</p>
              <button onClick={() => selectSection("Onboarding")}>View setup guide →</button>
            </div>
          )}
          <div className="profile-wrap">
            <button className="profile-button" onClick={() => setProfileMenu(!profileMenu)} aria-expanded={profileMenu}>
              <span className="profile-avatar">PV</span>
              <span className="profile-copy"><strong>Preview account</strong><small>Admin · not signed in</small></span>
              <span className="profile-more">···</span>
            </button>
            {profileMenu && (
              <div className="sidebar-popover profile-popover">
                <strong>Preview account</strong>
                <p>No authenticated session is active.</p>
                <button onClick={() => selectSection("Sign in")}>Open sign-in preview →</button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{active}</strong></div>
          <div className="topbar-right">
            <StatusLabel tone="warning">LOCAL PREVIEW</StatusLabel>
            <div className="topbar-action-wrap">
              <button className="icon-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}>♧</button>
              {notificationsOpen && <div className="topbar-popover"><strong>You're all caught up</strong><p>There are no real workspace notifications yet.</p></div>}
            </div>
            <span className="topbar-divider" />
            <button className="topbar-avatar" aria-label="Open account menu" onClick={() => setProfileMenu(!profileMenu)}>PV</button>
          </div>
        </header>

        <PreviewNotice>
          <strong>Interface preview.</strong> Authentication, live data and tenant enforcement are not connected yet. No real account or workspace data is being shown.
        </PreviewNotice>

        {active === "Overview" && (
          <section className="page-content">
            <PageHeading
              eyebrow="YOUR WORKSPACE"
              title="Good to have you here."
              description="Set up your team and private knowledge space to get started."
              action={<Button variant="primary" onClick={() => selectSection("Onboarding")} icon="→">Set up your workspace</Button>}
            />

            <div className="overview-grid">
              <section className="setup-panel">
                <div className="panel-heading">
                  <div><SectionLabel>GETTING STARTED</SectionLabel><h2>Build your workspace</h2></div>
                  <span className="progress-count">0 <i>/</i> 4</span>
                </div>
                <div className="setup-progress"><span /></div>
                <div className="setup-list">
                  {setupItems.map((item, index) => (
                    <button className="setup-row" key={item.title} onClick={() => selectSection(item.target)}>
                      <span className="step-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="setup-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                      <span className="not-configured">Not configured</span>
                      <span className="row-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </section>

              <aside className="workspace-aside">
                <div className="aside-card identity-card">
                  <div className="aside-top"><SectionLabel>WORKSPACE IDENTITY</SectionLabel><span className="identity-icon">⌘</span></div>
                  <div className="identity-avatar">{workspace === "Company Alpha" ? "A" : "B"}</div>
                  <h3>{workspace}</h3>
                  <p>Separate space for your people, documents and AI activity.</p>
                  <div className="identity-foot"><span>STATUS</span><strong>Not configured</strong></div>
                </div>
                <div className="aside-card privacy-card">
                  <span className="privacy-icon">◇</span>
                  <div><strong>Private by design</strong><p>Access must be checked on the server for every workspace action—not just hidden in the interface.</p></div>
                </div>
              </aside>
            </div>

            <div className="lower-grid">
              <section className="empty-panel">
                <div className="empty-panel-head"><div><SectionLabel>KNOWLEDGE BASE</SectionLabel><h2>Your documents</h2></div><button className="text-action" onClick={() => selectSection("Documents")}>View documents <span>→</span></button></div>
                <EmptyState icon="▤" title="No documents yet" description="Private files will appear here once secure upload and access controls are connected." />
              </section>
              <section className="empty-panel">
                <div className="empty-panel-head"><div><SectionLabel>WORKSPACE HISTORY</SectionLabel><h2>Recent activity</h2></div><button className="text-action" onClick={() => selectSection("Activity")}>View activity <span>→</span></button></div>
                <EmptyState icon="◷" title="Nothing to show yet" description="Verified workspace events will appear here. Activity is not generated from sample data." />
              </section>
            </div>
          </section>
        )}

        {active === "Onboarding" && (
          <section className="page-content secondary-page">
            <PageHeading eyebrow="FIRST-TIME SETUP" title="Make this workspace yours." description="A guided setup flow for your organization, team and private knowledge." />
            <div className="onboarding-layout">
              <div className="onboarding-steps">
                {["Create your organization", "Invite your team", "Set up private knowledge", "Review access"].map((step, index) => (
                  <div className={index === 0 ? "onboarding-step current" : "onboarding-step"} key={step}>
                    <span>{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong>{index === 0 && <small>START HERE</small>}
                  </div>
                ))}
              </div>
              <section className="onboarding-form panel-card">
                <SectionLabel>ORGANIZATION DETAILS</SectionLabel>
                <h2>Start with your organization</h2>
                <p className="form-intro">Your organization is the boundary around members, documents and AI activity.</p>
                <label className="field-label" htmlFor="org-name">Organization name</label>
                <input id="org-name" className="form-input" placeholder="e.g. Acme Studio" />
                <label className="field-label" htmlFor="org-type">Workspace type</label>
                <select id="org-type" className="form-input" defaultValue="team"><option value="team">Company or team</option><option value="personal">Personal workspace</option></select>
                <div className="form-hint">This is a non-persistent preview. Organization creation will be enabled after authentication and D1 authorization are implemented.</div>
                <Button variant="primary" disabled title="Organization creation is not connected yet">Create organization <span>→</span></Button>
              </section>
            </div>
          </section>
        )}

        {active === "Sign in" && (
          <section className="page-content secondary-page">
            <div className="signin-layout">
              <div className="signin-story">
                <div className="overline">YOUR PRIVATE AI WORKSPACE</div>
                <h1>Knowledge that stays in the right hands.</h1>
                <p>Bring your team and approved information together in one permission-aware workspace.</p>
                <div className="signin-trust"><span>◇</span> Access is designed to be enforced server-side.</div>
              </div>
              <section className="signin-card panel-card">
                <SectionLabel>WELCOME BACK</SectionLabel>
                <h2>Sign in to your workspace</h2>
                <p className="form-intro">Use your organization account to continue.</p>
                <label className="field-label" htmlFor="signin-email">Work email</label>
                <input id="signin-email" className="form-input" type="email" placeholder="you@company.com" autoComplete="email" />
                <label className="field-label" htmlFor="signin-password">Password</label>
                <input id="signin-password" className="form-input" type="password" placeholder="Enter your password" autoComplete="current-password" />
                <Button variant="primary" block disabled title="Authentication is not connected yet">Sign in</Button>
                <div className="form-hint">Authentication is not connected. This screen does not accept or transmit credentials.</div>
              </section>
            </div>
          </section>
        )}

        {active === "AI Assistant" && (
          <section className="page-content secondary-page">
            <PageHeading eyebrow="YOUR AI WORKSPACE" title="A more grounded way to work." description="Conversations will use only the documents and actions your membership allows." />
            <div className="assistant-layout">
              <section className="assistant-main panel-card">
                <div className="assistant-welcome"><span className="assistant-mark">✳</span><h2>What would you like to understand?</h2><p>Ask questions about approved workspace knowledge. Source permissions will be checked before content reaches the model.</p></div>
                <textarea className="assistant-input" placeholder="Ask a question about your workspace…" disabled aria-label="Assistant prompt, not connected" />
                <div className="assistant-controls"><span>Assistant setup is not connected</span><Button variant="primary" disabled>Send message ↑</Button></div>
              </section>
              <aside className="assistant-sources panel-card"><SectionLabel>YOUR SOURCES</SectionLabel><h3>Approved knowledge</h3><EmptyState icon="▤" title="No sources connected" description="Private documents will appear here after secure upload and permission checks are implemented." /></aside>
            </div>
          </section>
        )}

        {active === "Documents" && (
          <section className="page-content secondary-page">
            <PageHeading eyebrow="KNOWLEDGE BASE" title="Your documents." description="A private library for the information your team is allowed to use." action={<Button variant="primary" disabled title="Secure upload is not implemented yet">Upload document ↑</Button>} />
            <section className="document-empty panel-card"><EmptyState icon="▤" title="Your library is ready when you are" description="Secure uploads, file validation, document permissions and deletion controls will be connected before documents can be added." /></section>
          </section>
        )}

        {active === "Team & Roles" && (
          <section className="page-content secondary-page">
            <PageHeading eyebrow="PEOPLE & PERMISSIONS" title="The right access for every person." description="Roles will be enforced by the API on every request—not trusted from the browser." action={<Button variant="primary" disabled title="Invitations are not implemented yet">Invite a teammate +</Button>} />
            <div className="role-grid">
              {[
                { role: "Owner", detail: "Organization lifecycle, ownership and all workspace functions.", access: "Full control" },
                { role: "Admin", detail: "Member invitations and workspace configuration.", access: "Manage workspace" },
                { role: "Member", detail: "Documents, assistant and permitted in-workspace actions.", access: "Use workspace" },
              ].map((item) => <div className="role-card panel-card" key={item.role}><span className="role-icon">♧</span><SectionLabel>ORGANIZATION ROLE</SectionLabel><h3>{item.role}</h3><p>{item.detail}</p><StatusLabel>{item.access}</StatusLabel></div>)}
            </div>
            <div className="preview-explainer"><strong>Why role boundaries matter</strong><p>Changing a menu or hiding a button is not authorization. Every API operation will resolve the authenticated member and verify their role and organization on the server.</p></div>
          </section>
        )}

        {active === "Activity" && (
          <section className="page-content secondary-page">
            <PageHeading eyebrow="AUDIT HISTORY" title="Know what happened, and why." description="A traceable record of important workspace events, decisions and outcomes." />
            <section className="document-empty panel-card"><EmptyState icon="◷" title="No activity to display" description="No events have been generated. Audit history will be append-only and sourced from real server actions." /></section>
          </section>
        )}

        {active === "Settings" && (
          <section className="page-content secondary-page">
            <PageHeading eyebrow="WORKSPACE PREFERENCES" title="Your workspace, clearly governed." description="Organization identity, security and data controls will live here." />
            <div className="settings-grid">
              <section className="panel-card settings-card"><SectionLabel>ORGANIZATION</SectionLabel><h3>Workspace identity</h3><p>{workspace}</p><StatusLabel tone="warning">Not connected</StatusLabel></section>
              <section className="panel-card settings-card"><SectionLabel>SECURITY</SectionLabel><h3>Sessions & access</h3><p>Session controls and role policies are not available until authentication is implemented.</p><StatusLabel>In development</StatusLabel></section>
              <section className="panel-card settings-card"><SectionLabel>DATA & PRIVACY</SectionLabel><h3>Retention & deletion</h3><p>Data lifecycle controls will be introduced alongside private storage and audit history.</p><StatusLabel>In development</StatusLabel></section>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
