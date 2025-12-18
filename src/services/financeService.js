import { loadDb, saveDb, uid } from "./fakeDb";

// =====================
// LIST & SUMMARY
// =====================
export function listTransactions({ month = "", type = "", source = "" } = {}) {
  const db = loadDb();
  let data = db.finance || [];

  if (month) data = data.filter(t => String(t.date).slice(0, 7) === month);
  if (type) data = data.filter(t => t.type === type);
  if (source) data = data.filter(t => t.source === source);

  return data.sort((a, b) => b.date.localeCompare(a.date));
}

export function sumByType(tx, type) {
  return tx
    .filter(t => t.type === type)
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
}

// =====================
// CREATE (MANUAL = INCOME ONLY)
// =====================
export function createTransaction({
  type,
  category,
  amount,
  date,
  note,
  source = "manual",

  // AUTO fields
  ref = "",
  locked = false,
  qty = null,
  unitPrice = null,
  meta = null,
}) {
  const db = loadDb();

  if (!["income", "expense"].includes(type))
    throw new Error("Type tidak valid.");

  // ⛔ ADMIN TIDAK BOLEH BUAT EXPENSE MANUAL
  if (type === "expense" && source === "manual")
    throw new Error("Expense tidak bisa dibuat manual.");

  const num = Number(amount || 0);
  if (num <= 0) throw new Error("Nominal harus lebih dari 0.");

  const tx = {
    id: uid("t"),
    type,
    category: String(category || "-"),
    amount: num,
    date: date || new Date().toISOString().slice(0, 10),
    note: String(note || ""),
    source,
    ref,
    locked,

    // optional
    qty,
    unitPrice,
    meta,
  };

  db.finance.unshift(tx);
  saveDb(db);
  return tx;
}

// =====================
// UPDATE (INCOME ONLY)
// =====================
export function updateTransaction(id, patch) {
  const db = loadDb();
  const t = db.finance.find(x => x.id === id);
  if (!t) throw new Error("Transaksi tidak ditemukan.");

  if (t.type !== "income")
    throw new Error("Expense bersifat otomatis dan tidak bisa diedit.");

  Object.assign(t, {
    category: patch.category ?? t.category,
    amount: Number(patch.amount),
    date: patch.date ?? t.date,
    note: patch.note ?? t.note,
  });

  saveDb(db);
  return t;
}

// =====================
// DELETE (INCOME ONLY)
// =====================
export function deleteTransaction(id) {
  const db = loadDb();
  const t = db.finance.find(x => x.id === id);
  if (!t) throw new Error("Transaksi tidak ditemukan.");

  if (t.type !== "income")
    throw new Error("Expense bersifat otomatis dan tidak bisa dihapus.");

  db.finance = db.finance.filter(x => x.id !== id);
  saveDb(db);
}
