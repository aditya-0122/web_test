import { loadDb, saveDb } from "./fakeDb";

// ambil followup (optional filter status)
export function listFollowups({ status = "" } = {}) {
  const db = loadDb();
  return db.followups
    .filter(f => (!status || f.status === status))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

// ubah status followup: PENDING → APPROVED → DONE | REJECTED
export function setFollowupStatus({ id, status, adminNote = "" }) {
  const db = loadDb();
  const f = db.followups.find(x => x.id === id);
  if (!f) throw new Error("Follow-up tidak ditemukan.");

  const allowed = ["PENDING", "APPROVED", "REJECTED", "DONE"];
  if (!allowed.includes(status)) throw new Error("Status tidak valid.");

  const from = f.status;

  const validTransition =
    (from === "PENDING" && (status === "APPROVED" || status === "REJECTED")) ||
    (from === "APPROVED" && status === "DONE") ||
    from === status;

  if (!validTransition) {
    throw new Error(`Transisi status tidak valid: ${from} → ${status}`);
  }

  f.status = status;
  f.adminNote = adminNote;

  if (status === "APPROVED") {
    f.approvedAt = new Date().toISOString();
  }
  if (status === "DONE") {
    f.doneAt = new Date().toISOString();
  }

  saveDb(db);
  return f;
}

// cek apakah followup sudah punya repair
export function hasRepairForFollowup(followupId) {
  const db = loadDb();
  return db.repairs.some(r => r.followupId === followupId);
}
