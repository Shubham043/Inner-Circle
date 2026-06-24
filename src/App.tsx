import { useState, useEffect } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { CanvasContainer } from './components/CanvasContainer';
import { Overlay } from './components/Overlay';
import './App.css';

function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [bicycleScrollTop, setBicycleScrollTop] = useState(0);

  // Performance-optimized scroll listener utilizing requestAnimationFrame
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const height = window.innerHeight || 1;
          const currentScroll = window.scrollY;
          // Progress value: 0 is top of page 1, 1 is top of page 2, etc.
          setScrollProgress(currentScroll / height);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Run once on mount to establish starting position
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="app-container">
      {/* Premium Loader screen for 3D Assets */}
      <LoadingScreen />

      {/* R3F Canvas Container in fixed background position */}
      <CanvasContainer 
        scrollProgress={scrollProgress} 
      />

      {/* HTML Layout Overlay on top of canvas */}
      <Overlay
        scrollProgress={scrollProgress}
        onBicycleScroll={setBicycleScrollTop}
        bicycleScrollProgress={bicycleScrollTop}
      />
    </div>
  );
}

export default App;
