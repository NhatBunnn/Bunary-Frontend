import { fetcher as defaultFetcher } from "../../../api/fetcher";

const resolveFetcher = (fn) => (typeof fn === "function" ? fn : defaultFetcher);

export const getCheckInOverview = async (fetcher) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: "/api/v1/check-in",
    method: "GET",
  });
};

export const checkInToday = async (fetcher) => {
  const f = resolveFetcher(fetcher);
  return await f({
    url: "/api/v1/check-in",
    method: "POST",
  });
};

