import { Suspense } from "react";
import ClubsExplorer from "@/components/ClubsExplorer";

export default function ClubsPage() {
  return (
    <Suspense>
      <ClubsExplorer />
    </Suspense>
  );
}
