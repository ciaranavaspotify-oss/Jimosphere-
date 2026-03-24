import { useState, useEffect } from "react";

const PRODUCTS = [
  { id: 1, name: "Hot Honey 330g", description: "Full size DTC bottle", price: 8.00 },
  { id: 2, name: "Hot Honey 50g", description: "Mini DTC bottle", price: 4.00 },
  { id: 3, name: "Bundle 2x 330g", description: "Two full size bottles", price: 13.00 },
  { id: 4, name: "Bundle 2x 330g + 50g", description: "Two full size + one mini", price: 15.00 },
  { id: 5, name: "Wholesale 16x 70ml", description: "Trade case — 16 bottles", price: 32.00 },
  { id: 6, name: "B2B Product", description: "B2B unit", price: 47.00 },
];

const SCREENS = { HOME: "home", CLIENT: "client", PRODUCTS: "products", CONFIRM: "confirm", LOG: "log" };
const formatCurrency = (n) => `£${Number(n).toFixed(2)}`;
const today = () => new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export default function OuroSales() {
  const [screen, setScreen] = useState(SCREENS.HOME);
  const [clients, setClients] = useState(() => { try { return JSON.parse(localStorage.getItem("ouro_clients") || "[]"); } catch { return []; } });
  const [sales, setSales] = useState(() => { try { return JSON.parse(localStorage.getItem("ouro_sales") || "[]"); } catch { return []; } });
  const [selectedClient, setSelectedClient] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [newClientName, setNewClientName] = useState("");
  const [newClientLocation, setNewClientLocation] = useState("");
  const [showAddClient, setShowAddClient] = useState(false);
  const [toast, setToast] = useState(null);
  const [logFilter, setLogFilter] = useState("all");

  useEffect(() => { try { localStorage.setItem("ouro_clients", JSON.stringify(clients)); } catch {} }, [clients]);
  useEffect(() => { try { localStorage.setItem("ouro_sales", JSON.stringify(sales)); } catch {} }, [sales]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const orderTotal = PRODUCTS.reduce((sum, p) => sum + (quantities[p.id] || 0) * p.price, 0);
  const orderItems = PRODUCTS.filter(p => (quantities[p.id] || 0) > 0);
  const totalRevenue = sales.reduce((s, sale) => s + sale.total, 0);
  const unpaidTotal = sales.filter(s => !s.paid).reduce((s, sale) => s + sale.total, 0);
  const filteredSales = logFilter === "unpaid" ? sales.filter(s => !s.paid) : logFilter === "paid" ? sales.filter(s => s.paid) : sales;

  const handleAddClient = () => {
    if (!newClientName.trim()) return;
    const client = { id: Date.now(), name: newClientName.trim(), location: newClientLocation.trim() };
    setClients(prev => [...prev, client]);
    setSelectedClient(client);
    setNewClientName(""); setNewClientLocation(""); setShowAddClient(false);
    setScreen(SCREENS.PRODUCTS);
  };

  const handleConfirmSale = () => {
    const sale = { id: Date.now(), date: today(), client: selectedClient, items: orderItems.map(p => ({ name: p.name, qty: quantities[p.id], price: p.price, subtotal: quantities[p.id] * p.price })), total: orderTotal, paid: false };
    setSales(prev => [sale, ...prev]);
    setQuantities({}); setSelectedClient(null); setScreen(SCREENS.HOME);
    showToast("Sale logged ✓");
  };

  const togglePaid = (id) => setSales(prev => prev.map(s => s.id === id ? { ...s, paid: !s.paid } : s));

  const exportCSV = () => {
    const rows = [["Date", "Client", "Location", "Items", "Total (£)", "Paid"]];
    sales.forEach(s => rows.push([s.date, s.client.name, s.client.location || "", s.items.map(i => `${i.name} x${i.qty}`).join("; "), s.total.toFixed(2), s.paid ? "Yes" : "No"]));
    const csv = rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `ouro-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast("CSV downloaded ✓");
  };

  const goBack = () => {
    if (screen === SCREENS.CONFIRM) setScreen(SCREENS.PRODUCTS);
    else if (screen === SCREENS.PRODUCTS) setScreen(SCREENS.CLIENT);
    else if (screen === SCREENS.CLIENT) { setScreen(SCREENS.HOME); setSelectedClient(null); }
    else setScreen(SCREENS.HOME);
  };

  const S = {
    app: { minHeight: "100vh", background: "#0a0a08", color: "#f0ebe0", fontFamily: "'Georgia', serif", maxWidth: "480px", margin: "0 auto" },
    header: { padding: "32px 24px 20px", borderBottom: "1px solid #2a2820", display: "flex", alignItems: "center", justifyContent: "space-between" },
    logo: { fontSize: "22px", fontWeight: "bold", letterSpacing: "4px", color: "#d4a843", textTransform: "uppercase" },
    subtitle: { fontSize: "11px", color: "#6b6555", letterSpacing: "2px", textTransform: "uppercase", marginTop: "2px" },
    screen: { padding: "24px" },
    statsRow: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "28px" },
    statCard: { background: "#141410", border: "1px solid #2a2820", borderRadius: "8px", padding: "14px", textAlign: "center" },
    statNum: (color) => ({ fontSize: "20px", color: color || "#d4a843", fontWeight: "bold" }),
    statLabel: { fontSize: "9px", color: "#6b6555", letterSpacing: "2px", textTransform: "uppercase", marginTop: "4px" },
    bigBtn: { width: "100%", background: "#d4a843", color: "#0a0a08", border: "none", padding: "18px", borderRadius: "8px", fontSize: "14px", fontWeight: "bold", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", marginBottom: "12px" },
    outlineBtn: { width: "100%", background: "transparent", color: "#d4a843", border: "1px solid #d4a843", padding: "14px", borderRadius: "8px", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", marginBottom: "12px" },
    ghostBtn: { width: "100%", background: "transparent", color: "#6b6555", border: "1px solid #2a2820", padding: "14px", borderRadius: "8px", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", marginBottom: "16px" },
    sectionTitle: { fontSize: "11px", color: "#6b6555", letterSpacing: "3px", textTransform: "uppercase", marginBottom: "16px" },
    clientCard: { background: "#141410", border: "1px solid #2a2820", borderRadius: "8px", padding: "16px", marginBottom: "10px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between" },
    clientName: { fontSize: "15px", color: "#f0ebe0" },
    clientLoc: { fontSize: "11px", color: "#6b6555", marginTop: "3px" },
    productRow: { background: "#141410", border: "1px solid #2a2820", borderRadius: "8px", padding: "16px", marginBottom: "10px" },
    productName: { fontSize: "14px", color: "#f0ebe0", marginBottom: "3px" },
    productDesc: { fontSize: "11px", color: "#6b6555" },
    productPrice: { fontSize: "14px", color: "#d4a843", margin: "4px 0 8px" },
    qtyRow: { display: "flex", alignItems: "center", gap: "12px", marginTop: "8px" },
    qtyBtn: { width: "28px", height: "28px", borderRadius: "50%", border: "1px solid #3a3828", background: "#1e1e18", color: "#f0ebe0", cursor: "pointer", fontSize: "16px", display: "flex", alignItems: "center", justifyContent: "center" },
    qtyNum: { fontSize: "16px", minWidth: "20px", textAlign: "center", color: "#d4a843" },
    input: { width: "100%", background: "#141410", border: "1px solid #2a2820", color: "#f0ebe0", padding: "14px", borderRadius: "8px", fontSize: "14px", marginBottom: "12px", outline: "none", boxSizing: "border-box", fontFamily: "Georgia, serif" },
    orderSummary: { background: "#141410", border: "1px solid #2a2820", borderRadius: "8px", padding: "16px", marginBottom: "20px" },
    orderLine: { display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#a09880", marginBottom: "8px" },
    totalLine: { display: "flex", justifyContent: "space-between", fontSize: "16px", color: "#d4a843", fontWeight: "bold", borderTop: "1px solid #2a2820", paddingTop: "12px", marginTop: "8px" },
    backBtn: { background: "none", border: "none", color: "#6b6555", cursor: "pointer", fontSize: "12px", letterSpacing: "2px", textTransform: "uppercase", padding: "0", display: "flex", alignItems: "center", gap: "6px" },
    saleCard: { background: "#141410", border: "1px solid #2a2820", borderRadius: "8px", padding: "16px", marginBottom: "10px" },
    saleHeader: { display: "flex", justifyContent: "space-between", marginBottom: "8px" },
    saleName: { fontSize: "14px", color: "#f0ebe0" },
    saleDate: { fontSize: "11px", color: "#6b6555" },
    saleTotal: { fontSize: "18px", color: "#d4a843", fontWeight: "bold" },
    saleItem: { fontSize: "12px", color: "#6b6555", marginBottom: "2px" },
    toast: { position: "fixed", bottom: "32px", left: "50%", transform: "translateX(-50%)", background: "#d4a843", color: "#0a0a08", padding: "12px 24px", borderRadius: "24px", fontSize: "13px", fontWeight: "bold", letterSpacing: "1px", zIndex: 999 },
    addClientBox: { background: "#141410", border: "1px solid #3a3828", borderRadius: "8px", padding: "16px", marginBottom: "16px" },
    selectedBadge: { background: "#1e1e18", border: "1px solid #d4a843", borderRadius: "6px", padding: "10px 14px", marginBottom: "20px", fontSize: "13px", color: "#d4a843", display: "flex", alignItems: "center", gap: "8px" },
    paidBadge: (paid) => ({ display: "inline-block", padding: "4px 10px", borderRadius: "12px", fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase", fontWeight: "bold", background: paid ? "#1a2e1a" : "#2e1a1a", color: paid ? "#4caf50" : "#cf6679", border: `1px solid ${paid ? "#2d4a2d" : "#4a2d2d"}`, cursor: "pointer", marginTop: "8px" }),
    filterRow: { display: "flex", gap: "8px", marginBottom: "16px" },
    filterBtn: (active) => ({ padding: "8px 14px", borderRadius: "6px", fontSize: "10px", letterSpacing: "2px", textTransform: "uppercase", cursor: "pointer", border: "1px solid", background: active ? "#d4a843" : "transparent", color: active ? "#0a0a08" : "#6b6555", borderColor: active ? "#d4a843" : "#2a2820" }),
  };

  return (
    <div style={S.app}>
      {toast && <div style={S.toast}>{toast}</div>}

      <div style={S.header}>
        <div>
          <div style={S.logo}>Ouro</div>
          <div style={S.subtitle}>Sales Tracker</div>
        </div>
        {screen !== SCREENS.HOME && <button style={S.backBtn} onClick={goBack}>← Back</button>}
      </div>

      {screen === SCREENS.HOME && (
        <div style={S.screen}>
          <div style={S.statsRow}>
            <div style={S.statCard}><div style={S.statNum()}>{sales.length}</div><div style={S.statLabel}>Sales</div></div>
            <div style={S.statCard}><div style={S.statNum()}>{formatCurrency(totalRevenue)}</div><div style={S.statLabel}>Revenue</div></div>
            <div style={S.statCard}><div style={S.statNum(unpaidTotal > 0 ? "#cf6679" : "#4caf50")}>{formatCurrency(unpaidTotal)}</div><div style={S.statLabel}>Unpaid</div></div>
          </div>
          <button style={S.bigBtn} onClick={() => setScreen(SCREENS.CLIENT)}>+ New Sale</button>
          <button style={S.outlineBtn} onClick={() => setScreen(SCREENS.LOG)}>View Sales Log</button>
          {sales.length > 0 && <>
            <div style={{ ...S.sectionTitle, marginTop: "8px" }}>Recent</div>
            {sales.slice(0, 3).map(sale => (
              <div key={sale.id} style={S.saleCard}>
                <div style={S.saleHeader}>
                  <div><div style={S.saleName}>{sale.client.name}</div><div style={S.saleDate}>{sale.date}{sale.client.location ? ` · ${sale.client.location}` : ""}</div></div>
                  <div style={S.saleTotal}>{formatCurrency(sale.total)}</div>
                </div>
                <span style={S.paidBadge(sale.paid)} onClick={() => togglePaid(sale.id)}>{sale.paid ? "✓ Paid" : "Unpaid — tap to mark paid"}</span>
              </div>
            ))}
          </>}
        </div>
      )}

      {screen === SCREENS.CLIENT && (
        <div style={S.screen}>
          <div style={S.sectionTitle}>Select Client</div>
          {clients.map(c => (
            <div key={c.id} style={S.clientCard} onClick={() => { setSelectedClient(c); setScreen(SCREENS.PRODUCTS); }}>
              <div><div style={S.clientName}>{c.name}</div>{c.location && <div style={S.clientLoc}>{c.location}</div>}</div>
              <span style={{ color: "#d4a843", fontSize: "18px" }}>›</span>
            </div>
          ))}
          {!showAddClient ? (
            <button style={S.outlineBtn} onClick={() => setShowAddClient(true)}>+ Add New Client</button>
          ) : (
            <div style={S.addClientBox}>
              <div style={S.sectionTitle}>New Client</div>
              <input style={S.input} placeholder="Business name" value={newClientName} onChange={e => setNewClientName(e.target.value)} />
              <input style={S.input} placeholder="Location (optional)" value={newClientLocation} onChange={e => setNewClientLocation(e.target.value)} />
              <button style={S.bigBtn} onClick={handleAddClient}>Add & Continue</button>
            </div>
          )}
        </div>
      )}

      {screen === SCREENS.PRODUCTS && (
        <div style={S.screen}>
          {selectedClient && <div style={S.selectedBadge}><span>📍</span>{selectedClient.name}</div>}
          <div style={S.sectionTitle}>Select Products</div>
          {PRODUCTS.map(p => (
            <div key={p.id} style={S.productRow}>
              <div style={S.productName}>{p.name}</div>
              <div style={S.productDesc}>{p.description}</div>
              <div style={S.productPrice}>{formatCurrency(p.price)}</div>
              <div style={S.qtyRow}>
                <button style={S.qtyBtn} onClick={() => setQuantities(q => ({ ...q, [p.id]: Math.max(0, (q[p.id] || 0) - 1) }))}>−</button>
                <span style={S.qtyNum}>{quantities[p.id] || 0}</span>
                <button style={S.qtyBtn} onClick={() => setQuantities(q => ({ ...q, [p.id]: (q[p.id] || 0) + 1 }))}>+</button>
                {(quantities[p.id] || 0) > 0 && <span style={{ fontSize: "12px", color: "#d4a843", marginLeft: "8px" }}>= {formatCurrency((quantities[p.id] || 0) * p.price)}</span>}
              </div>
            </div>
          ))}
          {orderTotal > 0 && <div style={{ position: "sticky", bottom: "16px", marginTop: "16px" }}><button style={S.bigBtn} onClick={() => setScreen(SCREENS.CONFIRM)}>Review Order — {formatCurrency(orderTotal)}</button></div>}
        </div>
      )}

      {screen === SCREENS.CONFIRM && (
        <div style={S.screen}>
          <div style={S.sectionTitle}>Order Summary</div>
          <div style={S.orderSummary}>
            <div style={{ fontSize: "12px", color: "#6b6555", marginBottom: "12px" }}>{selectedClient?.name}{selectedClient?.location ? ` · ${selectedClient.location}` : ""}</div>
            {orderItems.map(p => <div key={p.id} style={S.orderLine}><span>{p.name} × {quantities[p.id]}</span><span>{formatCurrency(quantities[p.id] * p.price)}</span></div>)}
            <div style={S.totalLine}><span>Total</span><span>{formatCurrency(orderTotal)}</span></div>
          </div>
          <button style={S.bigBtn} onClick={handleConfirmSale}>Confirm Sale</button>
          <button style={S.outlineBtn} onClick={() => setScreen(SCREENS.PRODUCTS)}>Edit Order</button>
        </div>
      )}

      {screen === SCREENS.LOG && (
        <div style={S.screen}>
          <div style={S.filterRow}>
            {["all", "unpaid", "paid"].map(f => <button key={f} style={S.filterBtn(logFilter === f)} onClick={() => setLogFilter(f)}>{f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}</button>)}
          </div>
          <button style={S.ghostBtn} onClick={exportCSV}>↓ Export CSV</button>
          <div style={S.sectionTitle}>{filteredSales.length} sales</div>
          {filteredSales.length === 0 && <div style={{ color: "#6b6555", fontSize: "13px" }}>No sales here yet.</div>}
          {filteredSales.map(sale => (
            <div key={sale.id} style={S.saleCard}>
              <div style={S.saleHeader}>
                <div><div style={S.saleName}>{sale.client.name}</div><div style={S.saleDate}>{sale.date}{sale.client.location ? ` · ${sale.client.location}` : ""}</div></div>
                <div style={S.saleTotal}>{formatCurrency(sale.total)}</div>
              </div>
              {sale.items.map((item, i) => <div key={i} style={S.saleItem}>{item.name} × {item.qty} — {formatCurrency(item.subtotal)}</div>)}
              <span style={S.paidBadge(sale.paid)} onClick={() => togglePaid(sale.id)}>{sale.paid ? "✓ Paid" : "Unpaid — tap to mark paid"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
