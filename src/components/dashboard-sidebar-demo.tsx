"use client"

import * as React from "react"
import {
  SearchPalette,
  SidebarIcon,
  SidebarNav,
  type NavGroupData,
  type NavItemData,
  type SidebarTheme,
  type Workspace,
} from "./ui/dashboard-sidebar"

const WORKSPACES: Workspace[] = [
  { name: "Vértice", plan: "Plan Pro" },
  { name: "Personal", plan: "Plan gratis" },
  { name: "Sandbox del cliente", plan: "Plan Pro" },
]

const GROUPS: NavGroupData[] = [
  {
    items: [
      { id: "buscar", title: "Buscar", icon: "search", shortcut: "⌘K" },
      { id: "inicio", title: "Inicio", icon: "layout-dashboard" },
      { id: "entrada", title: "Bandeja de entrada", icon: "inbox", badge: 12 },
      { id: "analises", title: "Análisis", icon: "activity" },
    ],
  },
  {
    heading: "Workspace",
    items: [
      {
        id: "projetos",
        title: "Proyectos",
        icon: "folder-kanban",
        children: [
          { id: "projetos-ativos", title: "Activos", icon: "hash" },
          { id: "projetos-arquivados", title: "Archivados", icon: "hash" },
        ],
      },
      { id: "agenda", title: "Agenda", icon: "calendar" },
      {
        id: "equipe",
        title: "Equipo",
        icon: "users",
        children: [
          { id: "equipe-design", title: "Diseño", icon: "hash" },
          { id: "equipe-engenharia", title: "Ingeniería", icon: "hash" },
          { id: "equipe-produto", title: "Producto", icon: "hash" },
        ],
      },
      {
        id: "clientes",
        title: "Clientes",
        icon: "globe",
        children: [
          { id: "clientes-enterprise", title: "Enterprise", icon: "hash" },
          { id: "clientes-pme", title: "Pymes", icon: "hash" },
        ],
      },
      { id: "financeiro", title: "Finanzas", icon: "credit-card" },
    ],
  },
  {
    heading: "Desarrolladores",
    items: [
      { id: "chaves", title: "Claves de API", icon: "terminal" },
      { id: "webhooks", title: "Webhooks", icon: "blocks" },
    ],
  },
]

const FOOTER: NavItemData[] = [
  { id: "configuracoes", title: "Configuración", icon: "settings", shortcut: "⌘," },
  { id: "sair", title: "Cerrar sesión", icon: "log-out" },
]

const flatten = (items: NavItemData[]): NavItemData[] =>
  items.flatMap(item => [item, ...(item.children ? flatten(item.children) : [])])
const ALL_ITEMS = flatten([...GROUPS.flatMap(g => g.items), ...FOOTER])
// lo que encuentra la búsqueda: todo, menos ella misma
const SEARCHABLE = [...GROUPS.flatMap(g => g.items), ...FOOTER].filter(item => item.id !== "buscar")

// debajo de esto el panel es muy angosto para la barra y el contenido lado a lado: la barra pasa por encima, como cajón
const NARROW = 480

/**
 * Un panel de ejemplo alrededor de la barra: arriba, el botón de contraer y la ruta (workspace / página); el contenido
 * en esqueleto y la búsqueda, que abre el ítem Buscar o ⌘K. En el celular la barra es un cajón y se cierra al elegir.
 */
export default function DashboardSidebarDemo({
  theme = "dark",
  shortcuts = true,
}: {
  theme?: SidebarTheme
  /** false desactiva el ⌘K y el ⌘, (en una página que ya usa esas teclas). */
  shortcuts?: boolean
}) {
  const frame = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(true)
  const [narrow, setNarrow] = React.useState(false)
  const [activeId, setActiveId] = React.useState("inicio")
  const [workspace, setWorkspace] = React.useState(WORKSPACES[0].name)
  const [searching, setSearching] = React.useState(false)

  React.useEffect(() => {
    const el = frame.current
    if (!el) return
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < NARROW))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const select = (id: string) => {
    if (id === "buscar") return setSearching(s => !s)
    setActiveId(id)
    if (narrow) setOpen(false)
  }
  const closeSearch = React.useCallback(() => setSearching(false), [])

  const title = ALL_ITEMS.find(item => item.id === activeId)?.title ?? "Panel"

  return (
    <div className="ds-demo" data-theme={theme}>
      <style dangerouslySetInnerHTML={{ __html: DEMO_CSS }} />
      <div ref={frame} className="ds-theme ds-demo__frame" data-theme={theme} data-narrow={narrow || undefined}>
        <SidebarNav
          className="ds-demo__sidebar"
          theme={theme}
          open={open}
          groups={GROUPS}
          footer={FOOTER}
          workspaces={WORKSPACES}
          workspace={workspace}
          onWorkspaceChange={setWorkspace}
          activeId={activeId}
          onSelect={select}
          shortcuts={shortcuts}
        />
        {narrow && open && <div className="ds-demo__scrim" onClick={() => setOpen(false)} aria-hidden="true" />}

        <div className="ds-demo__main">
          <header className="ds-demo__bar">
            <div className="ds-demo__bar-start">
              <button
                type="button"
                className="ds-btn ds-demo__toggle"
                aria-label={open ? "Contraer la barra lateral" : "Abrir la barra lateral"}
                aria-expanded={open}
                onClick={() => setOpen(o => !o)}
              >
                <SidebarIcon name={open ? "panel-left-close" : "panel-left-open"} size={18} />
              </button>
              <nav className="ds-demo__crumbs" aria-label="Estás en">
                <span className="ds-demo__crumb">{workspace}</span>
                <span aria-hidden="true">/</span>
                <span className="ds-demo__crumb ds-demo__crumb--current" aria-current="page">
                  {title}
                </span>
              </nav>
            </div>
            <div className="ds-demo__bar-end" aria-hidden="true">
              <span className="ds-demo__search" />
              <span className="ds-demo__avatar" />
            </div>
          </header>

          <div className="ds-demo__body" aria-hidden="true">
            <span className="ds-demo__title" />
            <div className="ds-demo__cards">
              <span className="ds-demo__card" />
              <span className="ds-demo__card" />
            </div>
            <div className="ds-demo__card ds-demo__table">
              <span className="ds-demo__table-title" />
              <span className="ds-demo__table-rule" />
              <div className="ds-demo__rows">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>

        <SearchPalette theme={theme} open={searching} onClose={closeSearch} items={SEARCHABLE} onSelect={select} />
      </div>
    </div>
  )
}

// las reglas de dentro del panel van bajo .ds-demo: en React 18 el CSS de la barra entra en la página después de este y,
// sin eso, le ganaría en los empates (los márgenes y el botón de contraer)
const DEMO_CSS = `
.ds-demo {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 100svh;
  padding: 16px;
  background: #0a0a0a;
}
.ds-demo[data-theme="light"] { background: #fafafa; }
@media (min-width: 768px) { .ds-demo { padding: 32px; } }

/* el panel: 896 × 700, con la barra a la izquierda y el contenido a la derecha */
.ds-demo .ds-demo__frame {
  --ds-demo-wash: rgba(255, 255, 255, .02);
  --ds-demo-skeleton: rgba(255, 255, 255, .05);
  position: relative;
  display: flex;
  width: 100%;
  max-width: 896px;
  height: 700px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ds-border) 50%, transparent);
  border-radius: 12px;
  background: var(--ds-card);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, .05), 0 1px 3px rgba(0, 0, 0, .1), 0 1px 2px -1px rgba(0, 0, 0, .1);
}
.ds-demo .ds-demo__frame[data-theme="light"] {
  --ds-demo-wash: rgba(0, 0, 0, .02);
  --ds-demo-skeleton: rgba(0, 0, 0, .05);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, .05), 0 1px 3px rgba(0, 0, 0, .1), 0 1px 2px -1px rgba(0, 0, 0, .1);
}
/* angosto: la barra pasa por encima del contenido, con un velo detrás */
.ds-demo .ds-demo__frame[data-narrow] .ds-demo__sidebar {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 30;
  background: var(--ds-card);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, .5);
}
.ds-demo .ds-demo__scrim {
  position: absolute;
  inset: 0;
  z-index: 20;
  background: color-mix(in srgb, var(--ds-bg) 60%, transparent);
  animation: ds-demo-fade .3s ease;
}
@keyframes ds-demo-fade { from { opacity: 0; } }

.ds-demo .ds-demo__main {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  background: var(--ds-demo-wash);
}
.ds-demo .ds-demo__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  gap: 12px;
  height: 56px;
  padding: 0 16px;
  border-bottom: 1px solid color-mix(in srgb, var(--ds-border) 50%, transparent);
  background: var(--ds-card);
}
.ds-demo .ds-demo__bar-start { display: flex; align-items: center; gap: 12px; min-width: 0; }
.ds-demo .ds-demo__toggle {
  flex: none;
  padding: 6px;
  border-radius: 6px;
  color: var(--ds-muted);
  transition: color .15s var(--ds-ease), background-color .15s var(--ds-ease);
}
.ds-demo .ds-demo__toggle svg { display: block; }
.ds-demo .ds-demo__crumbs { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 14px; line-height: 20px; color: var(--ds-muted); }
.ds-demo .ds-demo__crumb { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.ds-demo .ds-demo__crumb--current { font-weight: 500; color: var(--ds-fg); }
.ds-demo .ds-demo__bar-end { display: flex; align-items: center; flex: none; gap: 12px; }
.ds-demo .ds-demo__search { display: none; width: 256px; height: 32px; border-radius: 6px; background: var(--ds-demo-skeleton); }
.ds-demo .ds-demo__avatar {
  width: 32px;
  height: 32px;
  border: 1px solid color-mix(in srgb, var(--ds-primary) 20%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-primary) 10%, transparent);
}

/* el contenido, en esqueleto */
.ds-demo .ds-demo__body { flex: 1; min-height: 0; padding: 24px; overflow-y: auto; scrollbar-width: none; }
.ds-demo .ds-demo__body::-webkit-scrollbar { display: none; }
.ds-demo .ds-demo__body span { display: block; }
.ds-demo .ds-demo__title { width: 192px; height: 32px; margin-bottom: 32px; border-radius: 6px; background: var(--ds-demo-skeleton); }
.ds-demo .ds-demo__cards { display: grid; grid-template-columns: 1fr; gap: 24px; margin-bottom: 24px; }
.ds-demo .ds-demo__card {
  height: 128px;
  border: 1px solid color-mix(in srgb, var(--ds-border) 50%, transparent);
  border-radius: 12px;
  background: var(--ds-card);
  box-shadow: 0 1px 3px rgba(0, 0, 0, .1), 0 1px 2px -1px rgba(0, 0, 0, .1);
}
.ds-demo .ds-demo__table { height: auto; padding: 24px; }
.ds-demo .ds-demo__table-title { width: 33.333%; height: 20px; margin-bottom: 24px; border-radius: 6px; background: var(--ds-demo-skeleton); }
.ds-demo .ds-demo__table-rule { height: 1px; margin-bottom: 24px; background: color-mix(in srgb, var(--ds-border) 50%, transparent); }
.ds-demo .ds-demo__rows { display: flex; flex-direction: column; gap: 16px; }
.ds-demo .ds-demo__rows span { height: 48px; border-radius: 8px; background: var(--ds-demo-skeleton); }

@container (min-width: 560px) {
  .ds-demo .ds-demo__search { display: block; }
  .ds-demo .ds-demo__body { padding: 32px; }
  .ds-demo .ds-demo__cards { grid-template-columns: 1fr 1fr; }
}
@media (hover: hover) {
  .ds-demo .ds-demo__toggle:hover { background: var(--ds-hover); color: var(--ds-fg); }
}
`
