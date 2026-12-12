import { Suspense } from "react";
import { ExploreView } from "./ExploreView";

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreView />
    </Suspense>
  );
}
