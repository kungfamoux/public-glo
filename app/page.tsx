import { Suspense } from 'react';
import { Metadata } from 'next';
import dynamic from 'next/dynamic';

// Import the Home component with SSR disabled since it uses browser APIs
const Home = dynamic(() => import('@/pages/Home'), {
  ssr: false,
  loading: () => <div className="min-h-screen flex items-center justify-center">Loading...</div>,
});

export const metadata: Metadata = {
  title: 'GLO - Find Your Dream Property',
  description: 'Discover and list properties for rent and sale in Nigeria',
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <Home />
    </Suspense>
  );
}
