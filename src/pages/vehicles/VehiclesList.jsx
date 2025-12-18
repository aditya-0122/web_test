import { useMemo, useState } from "react";
import { createVehicle, deleteVehicle, listVehicles } from "../../services/vehiclesService";

export default function VehiclesList() {
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("");
  const [plate, setPlate] = useState("");
  const [err, setErr] = useState("");

  const vehicles = useMemo(() => listVehicles(search), [search, err]);

  const onAdd = (e) => {
    e.preventDefault();
    setErr("");
    try {
      createVehicle({ brand, plate });
      setBrand("");
      setPlate("");
    } catch (e) {
      setErr(e.message || "Gagal menambah kendaraan.");
    }
  };

  const onDelete = (id) => {
    if (!confirm("Hapus kendaraan ini?")) return;
    deleteVehicle(id);
    setErr(""); // trigger refresh via memo deps
    setErr(" "); // tiny trick to refresh list without extra state
    setErr("");
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Kendaraan</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "#fff", padding: 14, borderRadius: 14 }}>
          <h3 style={{ marginTop: 0 }}>Tambah Kendaraan</h3>
          <form onSubmit={onAdd} style={{ display: "grid", gap: 10 }}>
            <input placeholder="Merk (contoh: Toyota)" value={brand} onChange={(e) => setBrand(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              required
            />
            <input placeholder="Plat (contoh: N 1234 AB)" value={plate} onChange={(e) => setPlate(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #ddd" }}
              required
            />
            {err && <div style={{ color: "#b00020" }}>{err}</div>}
            <button style={{ padding: 10, borderRadius: 10, border: "none", background: "#111", color: "#fff" }}>
              Simpan
            </button>
          </form>
          <p style={{ marginTop: 10, color: "#666", fontSize: 13 }}>
            Plat nomor wajib unik. Kalau sama, ditolak (kayak mantan).
          </p>
        </div>

        <div style={{ background: "#fff", padding: 14, borderRadius: 14 }}>
          <h3 style={{ marginTop: 0 }}>Daftar Kendaraan</h3>
          <input placeholder="Search merk/plat..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 10, border: "1px solid #ddd", marginBottom: 10 }}
          />

          <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f3f4f6" }}>
                <th align="left">Merk</th>
                <th align="left">Plat</th>
                <th align="left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map(v => (
                <tr key={v.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td>{v.brand}</td>
                  <td><b>{v.plate}</b></td>
                  <td>
                    <button onClick={() => onDelete(v.id)}
                      style={{ padding: "6px 10px", borderRadius: 10, border: "1px solid #ddd", cursor: "pointer" }}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
              {!vehicles.length && (
                <tr><td colSpan="3" style={{ color: "#666" }}>Belum ada data.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
