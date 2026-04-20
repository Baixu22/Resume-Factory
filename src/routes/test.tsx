import { createFileRoute } from "@tanstack/react-router";
import Lanyard from "@/components/Lanyard/Lanyard";

export const Route = createFileRoute("/test")({
  head: () => ({
    meta: [
      { title: "Lanyard Test - Resume Factory" },
      { name: "description", content: "Lanyard 3D component test page" }
    ]
  }),
  ssr: false,
  component: TestPage
});

function TestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
      <Lanyard position={[0, 0, 20]} gravity={[0, -40, 0]} />
    </div>
  );
}
