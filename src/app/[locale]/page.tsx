import { AppShell } from "@/components/Layout/AppShell";
import { EmulatorWorkspace } from "@/components/Emulator/EmulatorWorkspace";

export default function HomePage() {
  return (
    <AppShell>
      <EmulatorWorkspace />
    </AppShell>
  );
}
