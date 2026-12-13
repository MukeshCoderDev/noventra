import { useEffect, useState } from 'react';
import { HomeOverlay, type SitePage } from './components/HomeOverlay';
import { NeuralPortraitBackground3D } from './components/NeuralPortraitBackground3D';
import { PlatformPortraitBackground3D } from './components/PlatformPortraitBackground3D';

function readPageFromHash(): SitePage {
  if (typeof window === 'undefined') return 'home';
  return window.location.hash === '#/platforms' ? 'platforms' : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<SitePage>(readPageFromHash);

  useEffect(() => {
    const onRouteChange = () => {
      setActivePage(readPageFromHash());
    };
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  const handleNavigate = (page: SitePage, sectionId?: string) => {
    setActivePage(page);

    if (typeof window !== 'undefined') {
      const targetHash = page === 'platforms' ? '#/platforms' : '';
      if (page === 'platforms' && window.location.hash !== '#/platforms') {
        window.history.pushState(null, '', '#/platforms');
      } else if (page === 'home' && window.location.hash === '#/platforms') {
        window.history.pushState(null, '', window.location.pathname + targetHash);
      }

      if (sectionId) {
        window.setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <main
      id="top"
      className="relative min-h-screen w-full overflow-x-hidden bg-[#031820]"
    >
      {activePage === 'platforms' ? (
        <PlatformPortraitBackground3D />
      ) : (
        <NeuralPortraitBackground3D />
      )}
      <HomeOverlay activePage={activePage} onNavigate={handleNavigate} />
    </main>
  );
}
