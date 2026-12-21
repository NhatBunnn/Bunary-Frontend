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

// --- User-generated content (UGC) endpoints ---

export async function fetchUgcTypingOverview() {
  const headers = await authHeaders();
  const res = await axiosClient.get("/api/v1/typing/ugc", { headers });
  return res.data?.data ?? { topics: [], standaloneLessons: [] };
}

export async function fetchStandaloneTypingLesson(slug) {
  const headers = await authHeaders();
  const res = await axiosClient.get(`/api/v1/typing/lessons/${slug}`, {
    headers,
  });
  return res.data?.data ?? null;
}

export async function createUserTypingTopic(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post("/api/v1/typing/ugc/topics", payload, {
    headers,
  });
  return res.data?.data ?? null;
}

export async function createUserTypingLesson(payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post("/api/v1/typing/ugc/lessons", payload, {
    headers,
  });
  return res.data?.data ?? null;
}

export async function toggleUserTopicVisibility(id) {
  const headers = await authHeaders();
  const res = await axiosClient.patch(
    `/api/v1/typing/ugc/topics/${id}/visibility`,
    {},
    { headers }
  );
  return res.data?.data ?? null;
}

export async function toggleUserLessonVisibility(id) {
  const headers = await authHeaders();
  const res = await axiosClient.patch(
    `/api/v1/typing/ugc/lessons/${id}/visibility`,
    {},
    { headers }
  );
  return res.data?.data ?? null;
}

export async function deleteUserTypingTopic(id) {
  const headers = await authHeaders();
  await axiosClient.delete(`/api/v1/typing/ugc/topics/${id}`, { headers });
}

export async function deleteUserTypingLesson(id) {
  const headers = await authHeaders();
  await axiosClient.delete(`/api/v1/typing/ugc/lessons/${id}`, { headers });
}

// --- Unified Learning Reviews & Ratings endpoints ---

export async function fetchTypingLessonReviews(lessonId) {
  const headers = await authHeaders();
  const res = await axiosClient.get("/api/v1/reviews", {
    params: { targetType: "TYPING_LESSON", targetId: lessonId },
    headers,
  });
  return res.data?.data ?? [];
}

export async function postTypingLessonReview(lessonId, payload) {
  const headers = await authHeaders();
  const res = await axiosClient.post(
    "/api/v1/reviews",
    {
      targetType: "TYPING_LESSON",
      targetId: lessonId,
      rating: payload.rating,
      comment: payload.comment,
    },
    { headers }
  );
  return res.data?.data ?? null;
}

export async function deleteTypingLessonReview(reviewId) {
  const headers = await authHeaders();
  await axiosClient.delete(`/api/v1/reviews/${reviewId}`, { headers });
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
