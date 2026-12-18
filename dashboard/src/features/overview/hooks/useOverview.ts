"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useFeedback } from "@/lib/feedback";
import { overviewQueries } from "../services/overview.queries";

export function useOverview() {
  const feedback = useFeedback();
  const query = useQuery(overviewQueries.summary());

  useEffect(() => {
    if (query.isError) feedback.fail(query.error);
  }, [query.isError, query.error, feedback]);

  return {
    overview: query.data ?? null,
    isPending: query.isPending,
    isError: query.isError,
    errorMessage:
      query.error instanceof Error ? query.error.message : "Could not load overview metrics.",
    refetch: () => void query.refetch(),
  };
}
