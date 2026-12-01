import { lazy, Suspense, useState } from "react";
import { Button } from "../componenets/ui/Button";

const HomeDetails = lazy(() => import("../componenets/HomeDetails.jsx"));

export default function Home() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div>
      <h1 className="text-3xl font-bold">Home</h1>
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