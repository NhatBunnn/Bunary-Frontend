import axiosClient from "@api/axiosClient";
import { getAccessToken } from "@api/apiService";

async function authHeaders() {
  const token =
    sessionStorage.getItem("access_token") || (await getAccessToken());
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// --- Public / User endpoints ---

export async function fetchPublishedTypingTopics() {
  const headers = await authHeaders();
  const res = await axiosClient.get("/api/v1/typing/topics", { headers });
  return res.data?.data ?? [];
}

export async function fetchPublishedTypingTopicDetail(slug) {
  const headers = await authHeaders();
  const res = await axiosClient.get(`/api/v1/typing/topics/${slug}`, { headers });
  return res.data?.data ?? null;
}

export async function submitTypingAttempt(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post("/api/v1/typing/attempts", payload, {
    headers,
  });
  return res.data?.data ?? null;
}

// --- Admin CMS endpoints ---

export async function fetchAdminTypingTopics() {
  const headers = await authHeaders();
  const res = await axiosClient.get("/api/v1/admin/typing/topics", { headers });
  return res.data?.data ?? [];
}

export async function createAdminTypingTopic(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post("/api/v1/admin/typing/topics", payload, {
    headers,
  });
  return res.data?.data ?? null;
}

export async function saveAdminTypingTopic(slug, payload) {
  const headers = await authHeaders();
  const res = await axiosClient.put(
    `/api/v1/admin/typing/topics/${slug}`,
    payload,
    { headers }
  );
  return res.data?.data ?? null;
}

export async function toggleAdminTypingPublish(slug) {
  const headers = await authHeaders();
  const res = await axiosClient.patch(
    `/api/v1/admin/typing/topics/${slug}/publish`,
    {},
    { headers }
  );
  return res.data?.data ?? null;
}

export async function deleteAdminTypingTopic(slug) {
  const headers = await authHeaders();
  await axiosClient.delete(`/api/v1/admin/typing/topics/${slug}`, { headers });
}

export async function generateAdminTypingSentences(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post(
    "/api/v1/admin/typing/ai/generate-sentences",
    payload,
    { headers, timeout: 60000 }
  );
  return res.data?.data ?? null;
}
