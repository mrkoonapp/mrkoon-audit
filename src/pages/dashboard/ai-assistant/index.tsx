import { CONFIG } from 'src/global-config';
import { DashboardContent } from 'src/layouts/dashboard';
import { FahimChatPanel } from 'src/features/ai-assistant';

// ----------------------------------------------------------------------

const metadata = { title: `Fahim AI Assistant - ${CONFIG.appName}` };

export default function AiAssistantPage() {
  return (
    <>
      <title>{metadata.title}</title>

      <DashboardContent maxWidth="xl">
        <FahimChatPanel variant="page" />
      </DashboardContent>
    </>
  );
}
