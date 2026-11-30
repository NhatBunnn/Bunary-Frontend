import { fetcher as defaultFetcher } from "../../../api/fetcher";

const resolveFetcher = (fn) => (typeof fn === "function" ? fn : defaultFetcher);

export const getBunSnapFeed = async ({ friendId, page = 0, size = 20 } = {}, fetcher) => {
  const f = resolveFetcher(fetcher);
  const params = { page, size };
  if (friendId && friendId !== "all") {
    params.friendId = friendId;
  }
  return await f({
    url: "/api/v1/bunsnap/feed",
    method: "GET",
    params,
  });
};

export const getBunSnapFriends = async (fetcher) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: "/api/v1/bunsnap/friends",
    method: "GET",
  });
};

export const createBunSnap = async (formData, fetcher) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: "/api/v1/bunsnap",
    method: "POST",
    body: formData,
  });
};

export const reactBunSnap = async (snapId, emoji, fetcher) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: `/api/v1/bunsnap/${snapId}/react`,
    method: "POST",
    body: { emoji },
  });
};

export const replyBunSnap = async (snapId, content, fetcher) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: `/api/v1/bunsnap/${snapId}/reply`,
    method: "POST",
    body: { content },
  });
};

export const deleteBunSnap = async (snapId, fetcher) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: `/api/v1/bunsnap/${snapId}`,
    method: "DELETE",
  });
};
