import { queryOptions } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants/keys";
import { getOverview } from "./overview.service";

const ALL = [QUERY_KEYS.OVERVIEW] as const;

export const overviewQueries = {
  all: () => ALL,
  summary: () =>
    queryOptions({
      queryKey: [...ALL, "summary"],
      queryFn: getOverview,
    }),
};
