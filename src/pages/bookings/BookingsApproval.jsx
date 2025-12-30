import { useEffect, useState } from "react";
import { api } from "../../services/api";

/* ======================================================
   Helpers
====================================================== */
const pad2 = (n) => String(n).padStart(2, "0");

const toLocalInputValue = (date) => {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const mm = pad2(date.getMinutes());
  return `${y}-${m}-${d}T${hh}:${mm}`;
};

const localInputToIso = (v) => {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
};

const safeStr = (v, fb = "-") => {
  const s = v == null ? "" : String(v);
  return s.trim() || fb;
};

const safeInt = (v, fb = 0) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : fb;
};

const unwrapList = (res) => {
  if (Array.isArray(res)) return res;
  if (res?.data && Array.isArray(res.data)) return res.data;
  if (res?.data?.data && Array.isArray(res.data.data)) return res.data.data;
  return [];
};

const getPlate = (b) => safeStr(b?.damageReport?.vehicle?.plate_number);
const getDriver = (b) => safeStr(b?.damageReport?.driver?.username);
const getReportId = (b) => safeInt(b?.damageReport?.id);

/* ======================================================
   UI Components (simple)
====================================================== */
const Button = ({ variant = "primary", ...p }) => {
  const styles =
    variant === "primary"
      ? { background: "#2563eb", color: "#fff" }
      : variant === "danger"
      ? { background: "#dc2626", color: "#fff" }
      : { background: "#fff", color: "#0f172a", border: "1px solid #e5e7eb" };

  return (
    <button
      {...p}
      style={{
        padding: "8px 14px",
        borderRadius: 10,
        fontWeight: 800,
        cursor: "pointer",
        ...styles,
      }}
    />
  );
};

/* ======================================================
   MAIN COMPONENT
====================================================== */
export default function BookingsApproval() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("requested");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);

  // UI field: jadwal final admin (scheduled_at)
  const [scheduledAt, setScheduledAt] = useState(toLocalInputValue(new Date()));

  // UI field: estimated_finish_at (opsional)
  const [estFinish, setEstFinish] = useState(
    toLocalInputValue(new Date(Date.now() + 3600000))
  );

  // optional UI (kalau backend belum support queue_number, jangan kirim)
  const [queueNo, setQueueNo] = useState("");

  const [noteAdmin, setNoteAdmin] = useState("");

  /* ======================================================
     LOAD DATA
  ====================================================== */
  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await api.get("/admin/bookings", { params: { status } });
      setItems(unwrapList(res.data));
    } catch (e) {
      setErr(e.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  /* ======================================================
     ACTIONS
  ====================================================== */
  const openApprove = (b) => {
    setActive(b);

    // kalau backend punya scheduled_at, isi default dari situ
    const existingScheduled = b.scheduled_at ? new Date(b.scheduled_at) : new Date();
    setScheduledAt(toLocalInputValue(existingScheduled));

    // kalau backend punya estimated_finish_at, isi default dari situ
    const existingFinish = b.estimated_finish_at
      ? new Date(b.estimated_finish_at)
      : new Date(Date.now() + 3600000);
    setEstFinish(toLocalInputValue(existingFinish));

    // hanya display (jangan kirim kalau DB belum ada kolomnya)
    setQueueNo(b.queue_number ? String(b.queue_number) : "");

    setNoteAdmin(b.note_admin || "");
    setOpen(true);
  };

  const approve = async () => {
    if (!active) return;

    const scheduledIso = localInputToIso(scheduledAt);
    const finishIso = localInputToIso(estFinish);

    if (!scheduledIso) return alert("Jadwal final tidak valid");
    if (!finishIso) return alert("Estimasi selesai tidak valid");

    try {
      // ✅ FIX: sesuai migration kamu
      await api.post(`/admin/bookings/${active.id}/approve`, {
        scheduled_at: scheduledIso,
        estimated_finish_at: finishIso,
        ...(noteAdmin && { note_admin: noteAdmin }),
        // ⚠️ queue_number jangan kirim kalau kolomnya belum ada di DB
        // ...(queueNo && { queue_number: safeInt(queueNo) }),
      });

      setOpen(false);
      setActive(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const cancel = async (b) => {
    if (!confirm("Yakin cancel booking ini?")) return;

    try {
      await api.post(`/admin/bookings/${b.id}/cancel`);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  /* ======================================================
     RENDER
  ====================================================== */
  return (
    <div style={{ padding: 20 }}>
      <h2>Approval Booking Servis</h2>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        style={{ marginBottom: 12 }}
      >
        <option value="requested">Requested</option>
        <option value="approved">Approved</option>
        <option value="rescheduled">Rescheduled</option>
        <option value="canceled">Canceled</option>
        <option value="all">All</option>
      </select>

      {err && <div style={{ color: "red" }}>{err}</div>}
      {loading && <div>Loading...</div>}

      {!loading &&
        items.map((b) => (
          <div
            key={b.id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              padding: 12,
              marginBottom: 10,
            }}
          >
            <div>
              <b>{getPlate(b)}</b> • Report #{getReportId(b)}
            </div>
            <div>Driver: {getDriver(b)}</div>
            <div>Status: {b.status}</div>
            <div>scheduled_at: {safeStr(b.scheduled_at)}</div>
            <div>estimated_finish_at: {safeStr(b.estimated_finish_at)}</div>

            <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
              <Button onClick={() => openApprove(b)}>Approve / Set Jadwal</Button>
              <Button variant="danger" onClick={() => cancel(b)}>
                Cancel
              </Button>
            </div>
          </div>
        ))}

      {/* ================= MODAL ================= */}
      {open && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: 20,
              borderRadius: 14,
              width: 420,
            }}
          >
            <h3>Approve Booking #{active?.id}</h3>

            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 8 }}>
              Field yang benar (sesuai DB): <b>scheduled_at</b> dan{" "}
              <b>estimated_finish_at</b>
            </div>

            <label style={{ display: "block", fontWeight: 700, marginBottom: 4 }}>
              Jadwal final (scheduled_at)
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              style={{ width: "100%", marginBottom: 10 }}
            />

            <label style={{ display: "block", fontWeight: 700, marginBottom: 4 }}>
              Estimasi selesai (estimated_finish_at)
            </label>
            <input
              type="datetime-local"
              value={estFinish}
              onChange={(e) => setEstFinish(e.target.value)}
              style={{ width: "100%", marginBottom: 10 }}
            />

            {/* tampilkan saja kalau mau, tapi jangan kirim kalau DB belum ada */}
            <input
              placeholder="Queue number (opsional - butuh kolom DB)"
              value={queueNo}
              onChange={(e) => setQueueNo(e.target.value)}
              style={{ width: "100%", marginBottom: 10 }}
            />

            <input
              placeholder="Catatan admin"
              value={noteAdmin}
              onChange={(e) => setNoteAdmin(e.target.value)}
              style={{ width: "100%", marginBottom: 10 }}
            />

            <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <Button onClick={approve}>Simpan</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
