import Link from "next/link";
import { StatusScreen } from "@/components/KidUI";
import { primaryButtonClass, secondaryButtonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <StatusScreen title="Byto took a wrong turn" text="That page is not here." pose="pointing">
      <Link href="/dashboard" className={primaryButtonClass}>
        Go to my dashboard
      </Link>
      <Link href="/explore" className={secondaryButtonClass}>
        Pick a path
      </Link>
    </StatusScreen>
  );
}
