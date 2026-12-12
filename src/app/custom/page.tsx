import { Suspense } from "react";
import { CustomView } from "./CustomView";

export default function CustomPage() {
  return (
    <Suspense>
      <CustomView />
    </Suspense>
  );
}
