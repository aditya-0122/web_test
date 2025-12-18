import { useMemo, useState } from "react";
import { loadDb } from "../../services/fakeDb";
import { createAssignment, deleteAssignment, listAssignments } from "../../services/assignmentsService";

export default function Assignments() {
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [msg, setMsg] = useState("");

  const db = useMemo(() => loadDb(), [msg]);
  const assignments = useMemo(() => listAssignments(), [msg]);

  const drivers = db.users.filter(u => u.role === "driver");
  const vehicles = db.vehicles;

  const resolveDriver = (id) => db.users.find(u => u.id === id)?.username || "-";
  const resolveVehicle = (id) => db.vehicles.find(v => v.id === id)?.plate || "-";

  const onSave = (e) => {
    e.preventDefault();
    setMsg("");
    try {
      createAssignment({ vehicleId, driverId, date: new Date().toISOString().slice(0, 10) });
      setVehicleId("");
      setDriverId("");
      setMsg("✅ Assignment tersimpan.");
    } catch (err) {
      setMsg(`❌ ${err.message || "Gagal."}`);
    }
  };

  const onDelete = (id) => {
    if (!confirm("Hapus assignment ini?")) return;
    deleteAssignment(id);
    setMsg("✅ Assignment dihapus.");
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Assign Kendaraan</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 16 }}>
        <div style={card()}>
          <h3 style={{ marginTop: 0 }}>Buat / Ubah Assignment</h3>
          <form onSubmit={onSave} style={{ display: "grid", gap: 10 }}>
            <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} style={inp()} required>
              <option value="">Pilih kendaraan</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.brand} — {v.plate}</option>
              ))}
            </select>

            <select value={driverId} onChange={(e) => setDriverId(e.target.value)} style={inp()} required>
              <option value="">Pilih driver</option>
              {drivers.map(d => (
                <option key={d.id} value={d.id}>{d.username} {d.active ? "" : "(nonaktif)"}</option>
              ))}
            </select>

            <button style={btnPrimary()}>Simpan</button>
            {msg && <div style={{ color: msg.startsWith("❌") ? "#b00020" : "#1b5e20" }}>{msg}</div>}
          </form>
        </div>

        <div style={card()}>
          <h3 style={{ marginTop: 0 }}>Daftar Assignment</h3>
          <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th align="left">Kendaraan</th>
                <th align="left">Driver</th>
                <th align="left">Tanggal</th>
                <th align="left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td><b>{resolveVehicle(a.vehicleId)}</b></td>
                  <td>{resolveDriver(a.driverId)}</td>
                  <td>{a.date}</td>
                  <td>
                    <button style={btnDanger()} onClick={() => onDelete(a.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {!assignments.length && <tr><td colSpan="4" style={{ color: "#666" }}>Belum ada assignment.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const card = () => ({ background: "#fff", padding: 14, borderRadius: 14 });
const inp = () => ({ padding: 10, borderRadius: 10, border: "1px solid #ddd" });
const btnPrimary = () => ({ padding: 10, borderRadius: 10, border: "none", background: "#111", color: "#fff", cursor: "pointer" });
const btnDanger = () => ({ padding: "6px 10px", borderRadius: 10, border: "1px solid #f2b8b5", background: "#fff", color: "#b00020", cursor: "pointer" });
