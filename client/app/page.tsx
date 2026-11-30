import { Portal } from "@/components/portal";
import { PortalProvider } from "@/components/portal-provider";

export default function Home() {
  return (
    <PortalProvider>
      <Portal />
    </PortalProvider>
  );
}
