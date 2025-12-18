import { useMemo, useState } from "react";
import { listFollowups, setFollowupStatus, hasRepairForFollowup } from "../../services/followupsService";
import { generateRepairFromFollowup } from "../../services/repairsService";

export default function Followups() {
  const [filter, setFilter] = useState("PENDING");
  const [selected, setSelected] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [msg, setMsg] = useState("");

  const followups = useMemo(() => listFollowups({ status: filter }), [filter, msg]);

  const open = (f) => {
    setSelected(f);
    setAdminNote(f.adminNote || "");
    setMsg("");
  };

  const actStatus = (status) => {
    try {
      setFollowupStatus({ id: selected.id, status, adminNote });
      setSelected(null);
      setMsg("OK");
    } catch (e) {
      setMsg(e.message || "Gagal.");
    }
  };

  const actGenerate = () => {
    try {
      generateRepairFromFollowup(selected.id);
      setSelected(null);
      setMsg("OK");
    } catch (e) {
      setMsg(e.message || "Gagal.");
    }
  };

  const statusColor = (s) => {
    if (s === "PENDING") return "#f59e0b";
    if (s === "APPROVED") return "#2563eb";
    if (s === "DONE") return "#16a34a";
    return "#b00020";
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Follow-up Teknisi</h2>

      <div style={card()}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ fontWeight: 700 }}>Filter status</div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} style={inp()}>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="DONE">DONE</option>
            <option value="REJECTED">REJECTED</option>
          </select>
        </div>

        <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse", marginTop: 10 }}>
          <thead>
            <tr style={{ background: "#f3f4f6" }}>
              <th align="left">Plat</th>
              <th align="left">Judul</th>
              <th align="left">Status</th>
              <th align="left">Tanggal</th>
              <th align="left">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {followups.map(f => (
              <tr key={f.id} style={{ borderBottom: "1px solid #eee" }}>
                <td><b>{f.vehiclePlate}</b></td>
                <td>{f.title}</td>
                <td>
                  <span style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: `${statusColor(f.status)}22`,
                    color: statusColor(f.status),
                    fontWeight: 700
                  }}>
                    {f.status}
                  </span>
                </td>
                <td>{f.date}</td>
                <td><button style={btn()} onClick={() => open(f)}>Detail</button></td>
              </tr>
            ))}
            {!followups.length && <tr><td colSpan="5" style={{ color: "#666" }}>Tidak ada data.</td></tr>}
          </tbody>
        </table>
      </div>

      {selected && (
        <div style={{ ...card(), marginTop: 14 }}>
          <h3 style={{ marginTop: 0 }}>
            {selected.vehiclePlate} — {selected.title}
          </h3>

          <div style={{ color: "#666", marginBottom: 10 }}>
            <b>Catatan teknisi:</b> {selected.techNote}
          </div>

          <label style={{ display: "block" }}>
            Catatan admin
            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              style={{ ...inp(), width: "100%", height: 90, marginTop: 6 }}
            />
          </label>

          {msg && <div style={{ marginTop: 10, color: "#b00020" }}>{msg}</div>}

          <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
            {selected.status === "PENDING" && (
              <>
                <button style={btnPrimary()} onClick={() => actStatus("APPROVED")}>Approve</button>
                <button style={btnDanger()} onClick={() => actStatus("REJECTED")}>Reject</button>
              </>
            )}

            {selected.status === "APPROVED" && (
              <button style={btnPrimary()} onClick={() => actStatus("DONE")}>
                Mark Done
              </button>
            )}

            {selected.status === "DONE" && (
              <button
                style={btnPrimary()}
                onClick={actGenerate}
                disabled={hasRepairForFollowup(selected.id)}
                title={hasRepairForFollowup(selected.id) ? "Repair sudah dibuat" : ""}
              >
                {hasRepairForFollowup(selected.id) ? "Repair Sudah Dibuat" : "Generate Repair"}
              </button>
            )}

            <button style={btn()} onClick={() => setSelected(null)}>Tutup</button>
          </div>

          <div style={{ marginTop: 10, color: "#666", fontSize: 13 }}>
            Alur: PENDING → APPROVED → DONE → Generate Repair (baru masuk Riwayat Perbaikan).
          </div>
        </div>
      )}
    </div>
  );
}

const card = () => ({ background: "#fff", padding: 14, borderRadius: 14 });
const inp = () => ({ padding: 10, borderRadius: 10, border: "1px solid #ddd" });
const btn = () => ({ padding: "8px 10px", borderRadius: 10, border: "1px solid #ddd", background: "#fff", cursor: "pointer" });
const btnPrimary = () => ({ padding: "8px 12px", borderRadius: 10, border: "none", background: "#111", color: "#fff", cursor: "pointer" });
const btnDanger = () => ({ ...btnPrimary(), background: "#b00020" });
