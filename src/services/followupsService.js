import { api } from "./api";

export async function listFollowupReports() {
  const { data } = await api.get("/admin/damage-reports/follow-ups/list");
  return Array.isArray(data) ? data : data?.data ?? [];
}

export async function getDamageReport(id) {
  if (!id) throw new Error("ID report kosong.");
  const { data } = await api.get(`/admin/damage-reports/${id}`);
  return data?.data ?? data;
}

export async function completeDamageReport({ id, admin_note = "" }) {
  if (!id) throw new Error("ID report kosong.");
  const payload = { admin_note: admin_note || null };

  const { data } = await api.post(`/admin/damage-reports/${id}/complete`, payload);
  return data?.data ?? data;
}
