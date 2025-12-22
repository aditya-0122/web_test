import { api } from "./api";

function unwrapList(resData) {
  if (Array.isArray(resData)) return resData;
  if (Array.isArray(resData?.data)) return resData.data;
  if (Array.isArray(resData?.data?.data)) return resData.data.data;
  return [];
}
function unwrapItem(resData) {
  return resData?.data ?? resData;
}

/**
 * Expected shape match Repairs.jsx:
 * {
 *   id,
 *   vehiclePlate,
 *   technician,
 *   action,
 *   cost,
 *   date,
 *   partsUsed: [{ partId, qty }],
 *   finalized
 * }
 */

// GET /admin/repairs?search=
export async function listRepairs({ search = "" } = {}) {
  const params = {};
  if (search && String(search).trim()) params.search = String(search).trim();

  const { data } = await api.get("/admin/repairs", { params });
  return unwrapList(data);
}

/**
 * Repair HARUS dari follow-up (sesuai fakeDb logic).
 * POST /admin/repairs/from-followup
 * payload: { followup_id }
 */
export async function generateRepairFromFollowup(followupId) {
  if (!followupId) throw new Error("Follow-up ID kosong.");

  const payload = { followup_id: followupId };
  const { data } = await api.post("/admin/repairs/from-followup", payload);
  return unwrapItem(data);
}

/**
 * Finalisasi: stok OUT + transaksi expense harus terjadi di backend.
 * POST /admin/repairs/{id}/finalize
 * payload:
 * { technician, action, cost, partsUsed: [{ partId, qty }] }
 */
export async function finalizeRepair({ id, technician, action, cost, partsUsed }) {
  if (!id) throw new Error("Repair ID kosong.");
  if (!action || !String(action).trim()) throw new Error("Tindakan wajib diisi.");

  const used = Array.isArray(partsUsed)
    ? partsUsed
        .filter((x) => x?.partId && Number(x?.qty) > 0)
        .map((x) => ({ part_id: x.partId, qty: Number(x.qty) }))
    : [];

  const payload = {
    technician: technician || null,
    action: String(action).trim(),
    cost: Number(cost ?? 0),
    parts_used: used, 
  };

  const { data } = await api.post(`/admin/repairs/${id}/finalize`, payload);
  return unwrapItem(data);
}
