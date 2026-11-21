"use client";

import ErrorView from "@/components/ErrorView";

export default function Error(props: { error: unknown; retry: () => void }) {
  return <ErrorView {...props} />;
}
