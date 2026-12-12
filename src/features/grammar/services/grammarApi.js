import axiosClient from "@api/axiosClient";
import { getAccessToken } from "@api/apiService";

async function authHeaders() {
  const token =
    sessionStorage.getItem("access_token") || (await getAccessToken());
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchPublishedGrammarCollections() {
  const res = await axiosClient.get("/api/v1/grammar/collections");
  return res.data?.data ?? [];
}

export async function fetchGrammarCollectionDetail(stt) {
  const res = await axiosClient.get(`/api/v1/grammar/collections/${stt}`);
  return res.data?.data ?? null;
}

export async function fetchAdminGrammarCollections() {
  const headers = await authHeaders();
  const res = await axiosClient.get("/api/v1/admin/grammar/collections", {
    headers,
  });
  return res.data?.data ?? [];
}

export async function createAdminGrammarCollection(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post(
    "/api/v1/admin/grammar/collections",
    payload,
    { headers }
  );
  return res.data?.data ?? null;
}

export async function saveAdminGrammarCollection(stt, payload) {
  const headers = await authHeaders();
  const res = await axiosClient.put(
    `/api/v1/admin/grammar/collections/${stt}`,
    payload,
    { headers }
  );
  return res.data?.data ?? null;
}

export async function toggleAdminGrammarPublish(stt) {
  const headers = await authHeaders();
  const res = await axiosClient.patch(
    `/api/v1/admin/grammar/collections/${stt}/publish`,
    {},
    { headers }
  );
  return res.data?.data ?? null;
}

export async function deleteAdminGrammarCollection(stt) {
  const headers = await authHeaders();
  await axiosClient.delete(`/api/v1/admin/grammar/collections/${stt}`, {
    headers,
  });
}

export async function generateAdminGrammarTheory(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post(
    "/api/v1/admin/grammar/ai/generate-theory",
    payload,
    { headers, timeout: 60000 }
  );
  return res.data?.data ?? null;
}

export async function generateAdminGrammarExercises(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post(
    "/api/v1/admin/grammar/ai/generate-exercises",
    payload,
    { headers, timeout: 60000 }
  );
  return res.data?.data ?? null;
}
