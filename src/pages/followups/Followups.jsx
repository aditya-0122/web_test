import { useEffect, useState } from "react";
import {
  listFollowupReports,
  getDamageReport,
  completeDamageReport,
} from "../../services/followupsService";

export default function Followups() {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const fmt = (iso) => {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  const statusColor = (s) => {
    if (s === "proses") return "#f59e0b";
    if (s === "butuh_followup_admin") return "#2563eb";
    if (s === "selesai") return "#16a34a";
    return "#b00020"; 
  };
  
  const lastResponse = (report) => {
    const arr = report?.technicianResponses || report?.technician_responses || [];
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr[arr.length - 1];
  };

  const vehicleLabel = (r) =>
    r?.vehicle?.plate_number
      ? `${r.vehicle.plate_number}${r.vehicle.brand ? ` (${r.vehicle.brand})` : ""}`
      : `Vehicle #${r?.vehicle_id ?? "-"}`;

  const driverLabel = (r) =>
    r?.driver?.username ? r.driver.username : `Driver #${r?.driver_id ?? "-"}`;

  const techLabel = (resp) =>
    resp?.technician?.username
      ? resp.technician.username
      : resp?.technician_id
      ? `Teknisi #${resp.technician_id}`
      : "-";

  const load = async () => {
    setMsg("");
    setLoading(true);
    try {
      const data = await listFollowupReports();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setMsg(`❌ ${e.message || "Gagal memuat data."}`);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const open = async (r) => {
    setMsg("");
    setSelected(null);
    setAdminNote("");
    setLoading(true);
    try {
      const full = await getDamageReport(r.id);
      setSelected(full);

      // default note: ambil note terakhir (opsional) biar admin tinggal tambah
      const last = lastResponse(full);
      setAdminNote(last?.note || "");
    } catch (e) {
      setMsg(`❌ ${e.message || "Gagal ambil detail."}`);
    } finally {
      setLoading(false);
    }
  };

  const complete = async () => {
    if (!selected?.id) return;
    setMsg("");
    setLoading(true);
    try {
      await completeDamageReport({ id: selected.id, admin_note: adminNote });
      setMsg("✅ Laporan ditandai selesai.");
      setSelected(null);
      await load();
    } catch (e) {
      setMsg(`❌ ${e.message || "Gagal update."}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Follow-up Kerusakan (Admin)</h2>

      <div style={card()}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ fontWeight: 900 }}>Butuh follow-up admin</div>

          <button style={btn()} onClick={load} type="button" disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </button>

          <div style={{ marginLeft: "auto", color: "#64748b", fontSize: 13 }}>
            Total: <b style={{ color: "#0f172a" }}>{rows.length}</b>
          </div>
        </div>

        {msg && (
          <div style={{ marginTop: 10, color: msg.startsWith("✅") ? "#2563eb" : "#b00020", fontWeight: 800 }}>
            {msg}
          </div>
        )}

        <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse", marginTop: 10 }}>
          <thead>
            <tr style={{ background: "#f3f4f6" }}>
              <th align="left">Vehicle</th>
              <th align="left">Driver</th>
              <th align="left">Status Terakhir</th>
              <th align="left">Created</th>
              <th align="left">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((r) => {
              const lr = lastResponse(r);
              const st = lr?.status || "butuh_followup_admin";
              return (
                <tr key={r.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td><b>{vehicleLabel(r)}</b></td>
                  <td>{driverLabel(r)}</td>
                  <td>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: 999,
                        background: `${statusColor(st)}22`,
                        color: statusColor(st),
                        fontWeight: 800,
                      }}
                    >
                      {st}
                    </span>
                  </td>
                  <td>{fmt(r.created_at)}</td>
                  <td>
                    <button style={btn()} onClick={() => open(r)} type="button" disabled={loading}>
                      Detail
                    </button>
                  </td>
                </tr>
              );
            })}

            {!rows.length && (
              <tr>
                <td colSpan="5" style={{ color: "#666" }}>
                  {loading ? "Memuat data..." : "Tidak ada data follow-up."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div style={{ ...card(), marginTop: 14 }}>
          <h3 style={{ marginTop: 0 }}>
            {vehicleLabel(selected)} — {driverLabel(selected)}
          </h3>

          {(() => {
            const lr = lastResponse(selected);
            const st = lr?.status || "-";
            return (
              <div style={{ color: "#64748b", marginBottom: 10, lineHeight: 1.6 }}>
                <div><b>ID:</b> {selected.id}</div>
                <div><b>Created:</b> {fmt(selected.created_at)}</div>
                <div><b>Teknisi terakhir:</b> {techLabel(lr)}</div>
                <div>
                  <b>Status teknisi terakhir:</b>{" "}
                  <span style={{ color: statusColor(st), fontWeight: 900 }}>{st}</span>
                </div>
              </div>
            );
          })()}

          <label style={{ display: "block" }}>
            Catatan Admin (opsional)
            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              style={{ ...inp(), width: "100%", height: 90, marginTop: 6 }}
              disabled={loading}
            />
          </label>

          <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
            <button style={btnPrimary()} onClick={complete} type="button" disabled={loading}>
              Tandai Selesai
            </button>
            <button style={btn()} onClick={() => setSelected(null)} type="button" disabled={loading}>
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const card = () => ({
  background: "#fff",
  padding: 14,
  borderRadius: 14,
  border: "1px solid #e5e7eb",
  boxShadow: "0 8px 18px rgba(15,23,42,0.06)",
});

const inp = () => ({
  padding: 10,
  borderRadius: 10,
  border: "1px solid #ddd",
  outline: "none",
});

const btn = () => ({
  padding: "8px 10px",
  borderRadius: 10,
  border: "1px solid #ddd",
  background: "#fff",
  cursor: "pointer",
  fontWeight: 800,
});

const btnPrimary = () => ({
  padding: "8px 12px",
  borderRadius: 10,
  border: "none",
  background: "#111",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 900,
});
