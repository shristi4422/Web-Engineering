import { lazy, Suspense, useState } from "react";
import { Button } from "../componenets/ui/Button";

const HomeDetails = lazy(() => import("../componenets/HomeDetails.jsx"));

export default function Home() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div>
      <h1 className="text-3xl font-bold">Home</h1>
      <img
        className="mt-6 block aspect-[3/2] w-full max-w-5xl rounded-card"
        src="/hero-800.webp"
        srcSet="/hero-480.webp 480w, /hero-800.webp 800w, /hero-1200.webp 1200w"
        sizes="(min-width: 64rem) 1024px, 100vw"
        width="1200"
        height="800"
        fetchPriority="high"
        decoding="async"
        alt="Developer workspace with laptop"
      />
      <div className="mt-4">
        <Button type="button" onClick={() => setShowDetails(true)}>
          Show build details
        </Button>
      </div>
      {showDetails && (
        <Suspense fallback={<p role="status" className="mt-4">Loading details...</p>}>
          <HomeDetails />
        </Suspense>
      )}
    </div>
  );
}