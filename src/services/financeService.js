import { api } from "./api";

function unwrapList(resData) {
  if (Array.isArray(resData)) return resData;
  if (Array.isArray(resData?.data)) return resData.data;          // pagination laravel
  if (Array.isArray(resData?.data?.data)) return resData.data.data;
  return [];
}
function unwrapItem(resData) {
  return resData?.data ?? resData;
}

// GET /api/admin/transactions?month=YYYY-MM&type=&source=
export async function listTransactions({ month = "", type = "", source = "" } = {}) {
  const params = {};
  if (month) params.month = month;
  if (type) params.type = type;
  if (source) params.source = source;

  const { data } = await api.get("/admin/transactions", { params });
  return unwrapList(data);
}

export function sumByType(tx, type) {
  const arr = Array.isArray(tx) ? tx : [];
  return arr
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
}

// POST /api/admin/transactions
export async function createTransaction({
  type,
  category,
  amount,
  date,
  note,
  source = "manual",
  ref = "",
  locked = false,
  qty = null,
  unitPrice = null,
  meta = null,
}) {
  if (!["income", "expense"].includes(type)) throw new Error("Type tidak valid.");
  if (type === "expense" && source === "manual") throw new Error("Expense tidak bisa dibuat manual.");

  const payload = {
    type,
    category,
    amount: Number(amount ?? 0),
    date,
    note: note || null,
    source,
    ref: ref || null,
    locked: !!locked,
    qty,
    unit_price: unitPrice,
    meta,
  };

  const { data } = await api.post("/admin/transactions", payload);
  return unwrapItem(data);
}

// PUT /api/admin/transactions/{id}
export async function updateTransaction(id, patch) {
  if (!id) throw new Error("ID transaksi kosong.");

  const payload = {
    category: patch?.category,
    amount: Number(patch?.amount ?? 0),
    date: patch?.date,
    note: patch?.note ?? null,
  };

  const { data } = await api.put(`/admin/transactions/${id}`, payload);
  return unwrapItem(data);
}

// DELETE /api/admin/transactions/{id}
export async function deleteTransaction(id) {
  if (!id) throw new Error("ID transaksi kosong.");
  const { data } = await api.delete(`/admin/transactions/${id}`);
  return unwrapItem(data);
}
