import { fetcher as defaultFetcher } from "../../../api/fetcher";

const resolveFetcher = (fn) => (typeof fn === "function" ? fn : defaultFetcher);

export const getUserPetStatus = async (fetcher, userId) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: `/api/v1/pet/${userId}`,
    method: "GET",
  });
};

export const feedPet = async (fetcher, itemId) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: "/api/v1/pet/feed",
    method: "POST",
    data: { itemId },
  });
};

export const petCompanion = async (fetcher, userId) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: `/api/v1/pet/${userId}/pet`,
    method: "POST",
  });
};
