import { useEffect, useMemo, useState } from "react";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  sumByType,
  updateTransaction,
} from "../../services/financeService";

// 🔴 REALTIME SOCKET (TAMBAHAN)
import { socket } from "../../lib/socket";

export default function Finance() {
  const nowMonth = new Date().toISOString().slice(0, 7);
  const [month, setMonth] = useState(nowMonth);
  const [typeFilter, setTypeFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");

  // INCOME FORM (MANUAL ONLY)
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [tx, setTx] = useState([]); // ✅ HARUS array
  const [loading, setLoading] = useState(false);

  // ==========================
  // ✅ PAGINATION (5 DATA / PAGE)
  // ==========================
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 5;

  const loadTx = async () => {
    setLoading(true);
    try {
      const rows = await listTransactions({
        month,
        type: typeFilter,
        source: sourceFilter,
      });
      setTx(Array.isArray(rows) ? rows : []);
    } catch (e) {
      setMsg(`❌ ${e.message || "Gagal load transaksi."}`);
      setTx([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTx();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, typeFilter, sourceFilter]);

  // reset page tiap filter berubah
  useEffect(() => {
    setPage(1);
  }, [month, typeFilter, sourceFilter]);

  // ==========================
  // 🔴 REALTIME LISTENER (TAMBAHAN)
  // ==========================
  useEffect(() => {
    const refresh = () => loadTx();

    socket.on("finance.transaction.created", refresh);
    socket.on("finance.transaction.updated", refresh);
    socket.on("finance.transaction.deleted", refresh);

    socket.on("repair.finalized", refresh);
    socket.on("part_usage.approved", refresh);
    socket.on("stock.movement.created", refresh);

    return () => {
      socket.off("finance.transaction.created", refresh);
      socket.off("finance.transaction.updated", refresh);
      socket.off("finance.transaction.deleted", refresh);

      socket.off("repair.finalized", refresh);
      socket.off("part_usage.approved", refresh);
      socket.off("stock.movement.created", refresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const income = sumByType(tx, "income");
  const expense = sumByType(tx, "expense");

  // ==========================
  // ✅ PAGINATION COMPUTED
  // ==========================
  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(tx.length / PAGE_SIZE));
  }, [tx.length]);

  const pageTx = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return tx.slice(start, start + PAGE_SIZE);
  }, [tx, page]);

  const resetForm = () => {
    setCategory("");
    setAmount(0);
    setDate(new Date().toISOString().slice(0, 10));
    setNote("");
    setEditingId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      if (editingId) {
        await updateTransaction(editingId, { category, amount, date, note });
        setMsg("✅ Income berhasil diupdate.");
      } else {
        await createTransaction({
          type: "income",
          category,
          amount,
          date,
          note,
          source: "manual",
        });
        setMsg("✅ Income berhasil ditambahkan.");
      }
      resetForm();
      await loadTx();
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
  };

  const onEdit = (t) => {
    if (t.type !== "income") return;
    setEditingId(t.id);
    setCategory(t.category || "");
    setAmount(Number(t.amount || 0));
    setDate(String(t.date).slice(0, 10));
    setNote(t.note || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (t) => {
    if (t.type !== "income") return;
    if (!confirm("Hapus income ini?")) return;

    setMsg("");
    try {
      await deleteTransaction(t.id);
      setMsg("✅ Income dihapus.");
      await loadTx();
    } catch (e) {
      setMsg(`❌ ${e.message || "Gagal hapus."}`);
    }
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Keuangan & Akuntansi</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 16 }}>
        {/* FORM INCOME */}
        <div style={card()}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h3 style={{ marginTop: 0, flex: 1 }}>{editingId ? "Edit Income" : "Input Income"}</h3>
            {editingId && (
              <button style={btnGhost()} type="button" onClick={resetForm}>
                Batal Edit
              </button>
            )}
          </div>

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Dana Operasional / Reimburse"
              style={inp()}
              required
            />

            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Nominal"
              style={inp()}
              required
            />

            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inp()} />
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan" style={inp()} />

            <button style={btnPrimary()} disabled={loading}>
              {loading ? "Loading..." : editingId ? "Update Income" : "Simpan Income"}
            </button>
          </form>

          {msg && (
            <div
              style={{
                marginTop: 10,
                color: msg.startsWith("❌") ? theme.danger : theme.primaryDark,
                fontWeight: 600,
              }}
            >
              {msg}
            </div>
          )}
        </div>

        {/* LAPORAN */}
        <div style={card()}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={inp()} />
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={inp()}>
              <option value="">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} style={inp()}>
              <option value="">All Source</option>
              <option value="repair">Repair</option>
              <option value="inventory">Inventory</option>
              <option value="manual">Manual</option>
            </select>
          </div>

          {loading && <div style={{ marginTop: 10, color: theme.muted }}>Loading...</div>}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 10,
              marginTop: 10,
            }}
          >
            <Mini title="Income" value={income} />
            <Mini title="Expense" value={expense} />
            <Mini title="Net" value={income - expense} />
          </div>

          {/* TABLE WRAPPER (biar gak memanjang) */}
          <div
            style={{
              marginTop: 12,
              maxHeight: 360, // atur sesuai kebutuhan
              overflowY: "auto",
              borderRadius: 12,
              border: `1px solid ${theme.primaryBorder}`,
            }}
          >
            <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: theme.primarySoft, position: "sticky", top: 0, zIndex: 2 }}>
                  <th align="left">Tanggal</th>
                  <th align="left">Type</th>
                  <th align="left">Kategori</th>
                  <th align="left">Nominal</th>
                  <th align="left">Note</th>
                  <th align="left">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pageTx.map((t) => (
                  <tr key={t.id} style={{ borderBottom: `1px solid ${theme.primaryBorder}` }}>
                    <td>{String(t.date).slice(0, 10)}</td>
                    <td>
                      <span style={pill(t.type)}>
                        {t.type}
                        {t.type === "expense" && " (AUTO)"}
                      </span>
                    </td>
                    <td>{t.category}</td>
                    <td>{Number(t.amount || 0).toLocaleString("id-ID")}</td>
                    <td style={{ color: theme.muted }}>{t.note}</td>
                    <td>
                      {t.type === "income" ? (
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <button style={btnSecondary()} onClick={() => onEdit(t)}>
                            Edit
                          </button>
                          <button style={btnDanger()} onClick={() => onDelete(t)}>
                            Hapus
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: theme.muted }}>-</span>
                      )}
                    </td>
                  </tr>
                ))}

                {!tx.length && !loading && (
                  <tr>
                    <td colSpan="6" style={{ color: theme.muted }}>
                      Tidak ada data.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {tx.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 10,
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <div style={{ color: theme.muted, fontWeight: 600 }}>
                Halaman {page} / {totalPages} — Menampilkan {pageTx.length} dari {tx.length} data
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  style={{
                    ...btnSecondary(),
                    opacity: page === 1 ? 0.6 : 1,
                    cursor: page === 1 ? "not-allowed" : "pointer",
                  }}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Prev
                </button>

                <button
                  style={{
                    ...btnSecondary(),
                    opacity: page === totalPages ? 0.6 : 1,
                    cursor: page === totalPages ? "not-allowed" : "pointer",
                  }}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Mini({ title, value }) {
  return (
    <div
      style={{
        padding: 12,
        borderRadius: 14,
        background: theme.primarySoft,
        border: `1px solid ${theme.primaryBorder}`,
      }}
    >
      <div style={{ color: theme.primaryDark, fontWeight: 700 }}>{title}</div>
      <b style={{ fontSize: 16, color: theme.text }}>{Number(value || 0).toLocaleString("id-ID")}</b>
    </div>
  );
}

// ======================
// THEME & STYLES (BIRU MUDA SENADA SIDEBAR)
// ======================
const theme = {
  primary: "#3B82F6",
  primarySoft: "#DBEAFE",
  primaryBorder: "#BFDBFE",
  primaryDark: "#1D4ED8",

  text: "#0F172A",
  muted: "#64748B",

  danger: "#DC2626",
  dangerBorder: "#FECACA",

  white: "#FFFFFF",
};

const card = () => ({
  background: theme.white,
  padding: 14,
  borderRadius: 14,
  border: `1px solid ${theme.primaryBorder}`,
  boxShadow: "0 4px 14px rgba(59,130,246,0.12)",
});

const inp = () => ({
  padding: 10,
  borderRadius: 10,
  border: `1px solid ${theme.primaryBorder}`,
  outline: "none",
  background: theme.white,
  color: theme.text,
});

const btnPrimary = () => ({
  padding: 10,
  borderRadius: 10,
  border: "none",
  background: theme.primary,
  color: "#fff",
  cursor: "pointer",
  fontWeight: 700,
});

const btnSecondary = () => ({
  padding: "6px 10px",
  borderRadius: 10,
  border: `1px solid ${theme.primaryBorder}`,
  background: theme.primarySoft,
  color: theme.primaryDark,
  cursor: "pointer",
  fontWeight: 700,
});

const btnDanger = () => ({
  padding: "6px 10px",
  borderRadius: 10,
  border: `1px solid ${theme.dangerBorder}`,
  background: "#FEF2F2",
  color: theme.danger,
  cursor: "pointer",
  fontWeight: 700,
});

const btnGhost = () => ({
  padding: "6px 10px",
  borderRadius: 10,
  border: `1px solid ${theme.primaryBorder}`,
  background: theme.white,
  color: theme.primaryDark,
  cursor: "pointer",
  fontWeight: 700,
});

const pill = (type) => ({
  display: "inline-block",
  padding: "4px 10px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 800,
  border: `1px solid ${theme.primaryBorder}`,
  background: type === "income" ? "#ECFEFF" : "#EFF6FF",
  color: theme.primaryDark,
});
