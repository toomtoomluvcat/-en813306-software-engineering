import { Suspense } from "react";
import { TryOnView } from "./TryOnView";

export default function TryOnPage() {
  return (
    <Suspense>
      <TryOnView />
    </Suspense>
  );
}
