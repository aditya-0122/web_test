import { api } from "./api";

// unwrap helper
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
 * ADMIN: list semua user
 * GET /api/admin/users
 * Catatan: backend kamu belum support filter role/search, jadi kita filter di frontend.
 */
export async function listUsers({ role = "", search = "" } = {}) {
  const res = await api.get("/admin/users");
  let rows = unwrapList(res.data);

  // filter client-side biar sesuai UI kamu
  if (role) rows = rows.filter((u) => u.role === role);
  if (search) {
    const q = search.trim().toLowerCase();
    rows = rows.filter((u) => (u.username || "").toLowerCase().includes(q));
  }
  return rows;
}

/**
 * ✅ Tambahan: list teknisi untuk dropdown Repair Finalize
 * Return: [{id, username, role, ...}]
 */
export async function listTechnicians(search = "") {
  const rows = await listUsers({ role: "teknisi", search });
  // pastikan ada id & username
  return rows
    .filter((u) => u?.id != null)
    .map((u) => ({
      ...u,
      id: Number(u.id),
      username: u.username ?? "",
    }));
}

/**
 * ADMIN: create user
 * POST /api/admin/users
 * backend minta: username, password, role
 */
export async function createUser({ role, username, login_key }) {
  const payload = {
    role,
    username,
    password: login_key, // mapping UI "login key" -> backend "password"
  };
  const res = await api.post("/admin/users", payload);
  return unwrapItem(res.data);
}

/**
 * ADMIN: update user (toggle aktif/nonaktif)
 * PUT /api/admin/users/{id}
 */
export async function toggleUserActive(id, nextIsActive) {
  if (!id) throw new Error("ID user kosong.");
  const payload = { is_active: !!nextIsActive };
  const res = await api.put(`/admin/users/${id}`, payload);
  return unwrapItem(res.data);
}

/**
 * ADMIN: delete user
 * DELETE /api/admin/users/{id}
 */
export async function deleteUser(id) {
  if (!id) throw new Error("ID user kosong.");
  const res = await api.delete(`/admin/users/${id}`);
  return res.data;
}
