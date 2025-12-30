import { api } from "./api";

// Admin: list laporan yang butuh follow-up (status: butuh_followup_admin)
export async function listFollowupReports() {
  const { data } = await api.get("/admin/damage-reports/follow-ups/list");
  return Array.isArray(data) ? data : data?.data ?? [];
}

export async function getDamageReport(id) {
  if (!id) throw new Error("ID report kosong.");
  const { data } = await api.get(`/admin/damage-reports/${id}`);
  return data?.data ?? data;
}

/**
 * Admin approve follow-up (BUKAN selesai)
 * Endpoint tetap: POST /admin/damage-reports/{id}/complete
 * Backend: membuat technician_responses baru dengan:
 * - status: approved_followup_admin
 * - technician_id: null (sudah aman karena migration terbaru membuat kolom nullable)
 */
export async function approveFollowupReport({ id, admin_note = "" }) {
  if (!id) throw new Error("ID report kosong.");

  const payload = { admin_note: admin_note?.trim() ? admin_note.trim() : null };

  const { data } = await api.post(
    `/admin/damage-reports/${id}/complete`,
    payload
  );

  // backend kamu return: { message, damage_report }
  return data?.damage_report ?? data?.data ?? data;
}

/**
 * Backward-compat: UI kamu masih manggil completeDamageReport()
 * Tapi sekarang artinya = approve follow-up admin
 */
export async function completeDamageReport({ id, admin_note = "" }) {
  return approveFollowupReport({ id, admin_note });
}
