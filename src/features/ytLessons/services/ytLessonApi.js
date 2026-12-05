import axiosClient from "@api/axiosClient";
import { getAccessToken } from "@api/apiService";

async function authHeaders() {
  const token =
    sessionStorage.getItem("access_token") || (await getAccessToken());
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchYtLessons({
  keyword = "",
  level = "",
  topic = "",
  page = 0,
  size = 50,
} = {}) {
  const params = { page, size };
  if (keyword.trim()) params.keyword = keyword.trim();
  if (level && level !== "ALL") params.level = level;
  if (topic && topic !== "ALL") params.topic = topic;

  const headers = await authHeaders();
  const res = await axiosClient.get("/api/v1/yt-lessons", { params, headers });
  return res.data?.data ?? { content: [], totalElements: 0, totalPages: 0 };
}

export async function fetchYtLessonDetail(id) {
  const headers = await authHeaders();
  const res = await axiosClient.get(`/api/v1/yt-lessons/${id}`, { headers });
  return res.data?.data ?? null;
}
