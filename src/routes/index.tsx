import { createFileRoute } from "@tanstack/react-router";
import { BlackWingDeck } from "@/components/blackwing";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <BlackWingDeck />;
}
