import { AppShell } from "@/components/AppShell";
import { AcademyProvider } from "@/lib/store";

export default function Page() {
  return (
    <AcademyProvider>
      <AppShell />
    </AcademyProvider>
  );
}
