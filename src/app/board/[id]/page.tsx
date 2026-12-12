import { Suspense } from "react";
import { PostView } from "./PostView";

export default function PostPage() {
  return (
    <Suspense>
      <PostView />
    </Suspense>
  );
}
