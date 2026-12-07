import { useState } from "react";

const navigation = [
  { label: "Overview", icon: "◫" },
  { label: "Markets", icon: "⌁" },
  { label: "Research", icon: "⌕" },
  { label: "Long-term", icon: "▤" },
  { label: "Swing desk", icon: "⌁" },
  { label: "Imports", icon: "⇧" },
];

const watchlist = [
  { symbol: "RELIANCE", name: "Reliance Industries", exchange: "NSE", price: "₹1,548.20", change: "+1.24%", positive: true },
  { symbol: "TCS", name: "Tata Consultancy Services", exchange: "NSE", price: "₹3,412.65", change: "+0.68%", positive: true },
  { symbol: "HDFCBANK", name: "HDFC Bank", exchange: "NSE", price: "₹982.40", change: "−0.32%", positive: false },
  { symbol: "INFY", name: "Infosys", exchange: "NSE", price: "₹1,612.10", change: "+0.91%", positive: true },
];

function App() {
  const [active, setActive] = useState("Overview");
  const [query, setQuery] = useState("");

  const filtered = watchlist.filter((item) =>
    `${item.symbol} ${item.name}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="StockIQ home">
          <span className="brand-mark">S</span>
          <span>stock<span className="brand-light">iq</span><small>INVESTMENT INTELLIGENCE</small></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.label} className={active === item.label ? "nav-item active" : "nav-item"} onClick={() => setActive(item.label)}>
              <span className="nav-icon">{item.icon}</span>{item.label}
              {item.label === "Imports" && <span className="nav-soon">P0</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="market-status"><span className="status-dot" /><span>MARKET STATUS</span><strong>Closed</strong><small>NSE · BSE</small></div>
          <div className="profile"><div className="avatar">R</div><div><strong>Personal workspace</strong><small>Private account</small></div><span className="profile-menu">···</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
          <div className="topbar-right"><span className="date-label">MON, 07 DEC 2026</span><span className="timezone">IST</span><button className="icon-button" aria-label="Notifications">♧</button></div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div><div className="eyebrow">YOUR INVESTMENT WORKSPACE</div><h1>Good afternoon.</h1><p className="subheading">A clearer view of your research, portfolio and market activity.</p></div>
            <div className="market-pill"><span className="status-dot" /> NSE & BSE <span className="pill-divider" /> Market closed</div>
          </section>

          <section className="notice">
            <span className="notice-icon">i</span>
            <div><strong>Foundation workspace</strong><p>Market figures below are illustrative UI placeholders, not live prices. Connect an authorised data source before using StockIQ for decisions.</p></div>
            <span className="notice-tag">DEMO DATA</span>
          </section>

          <section className="metric-grid" aria-label="Portfolio summary">
            <article className="metric-card"><div className="metric-top"><span>LONG-TERM PORTFOLIO</span><span className="metric-icon">▤</span></div><div className="metric-value">₹—</div><div className="metric-foot">No holdings added <span className="muted-dot">·</span> <span>Awaiting setup</span></div></article>
            <article className="metric-card"><div className="metric-top"><span>SWING PORTFOLIO</span><span className="metric-icon">⌁</span></div><div className="metric-value">₹—</div><div className="metric-foot">Paper trading only <span className="muted-dot">·</span> <span>Not enabled</span></div></article>
            <article className="metric-card"><div className="metric-top"><span>WATCHLIST</span><span className="metric-icon">☆</span></div><div className="metric-value">04</div><div className="metric-foot">Illustrative instruments</div></article>
            <article className="metric-card"><div className="metric-top"><span>DATA HEALTH</span><span className="metric-icon">◉</span></div><div className="metric-value metric-value-small">Not connected</div><div className="metric-foot"><span className="health-dot" /> No market data provider</div></article>
          </section>

          <section className="content-grid">
            <article className="panel watchlist-panel">
              <div className="panel-header"><div><div className="eyebrow">KEEP AN EYE ON</div><h2>Watchlist</h2></div><button className="text-button" onClick={() => setActive("Markets")}>View all <span>→</span></button></div>
              <div className="search-box"><span>⌕</span><input aria-label="Search watchlist" placeholder="Search instruments..." value={query} onChange={(event) => setQuery(event.target.value)} /></div>
              <div className="table-head"><span>INSTRUMENT</span><span>LAST PRICE</span><span>CHANGE</span></div>
              <div className="watchlist-rows">
                {filtered.map((item) => <div className="watch-row" key={item.symbol}><div className="company-cell"><div className="company-avatar">{item.symbol.slice(0, 1)}</div><div><strong>{item.symbol}</strong><small>{item.name} · {item.exchange}</small></div></div><strong className="price">{item.price}</strong><span className={item.positive ? "change positive" : "change negative"}>{item.change}</span></div>)}
                {filtered.length === 0 && <div className="empty-state">No instruments match “{query}”.</div>}
              </div>
              <div className="panel-foot">Sample values for layout preview only</div>
            </article>

            <article className="panel activity-panel">
              <div className="panel-header"><div><div className="eyebrow">STAY IN CONTROL</div><h2>Getting started</h2></div><span className="step-count">01 / 04</span></div>
              <div className="progress-track"><span /></div>
              <div className="checklist">
                <div className="check-item complete"><span className="check-circle">✓</span><div><strong>Product foundation</strong><small>Scope and architecture documented</small></div></div>
                <div className="check-item"><span className="check-circle">2</span><div><strong>Connect data foundation</strong><small>Instrument import and validation</small></div></div>
                <div className="check-item"><span className="check-circle">3</span><div><strong>Build research workspace</strong><small>Company profiles and fundamentals</small></div></div>
                <div className="check-item"><span className="check-circle">4</span><div><strong>Enable paper trading</strong><small>Only after risk controls and tests</small></div></div>
              </div>
              <div className="safety-note"><span>◇</span><p><strong>Safety by design</strong><br />Live trading is disabled in StockIQ MVP.</p></div>
            </article>
          </section>

          <footer className="page-footer"><span>STOCKIQ <span className="footer-separator">/</span> PRIVATE INVESTMENT WORKSPACE</span><span>Built for disciplined decisions <span className="footer-separator">·</span> Data source: not connected</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
