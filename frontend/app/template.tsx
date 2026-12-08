import AiAssistant from '@/components/AiAssistant';

// Next.js picks this file up automatically, so layout.tsx stays unchanged.
export default function Template({ children }: { children: React.ReactNode }) {
  return (<>{children}<AiAssistant /></>);
}
