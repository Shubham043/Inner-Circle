import React, { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

export const LoadingScreen: React.FC = () => {
  const { progress } = useProgress();
  const [shouldRender, setShouldRender] = useState(true);
  const [fadeAway, setFadeAway] = useState(false);

  useEffect(() => {
    if (progress >= 100) {
      // Small delay before fading to ensure smooth loading complete visual
      const fadeTimer = setTimeout(() => setFadeAway(true), 600);
      const removeTimer = setTimeout(() => setShouldRender(false), 1400);
      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(removeTimer);
      };
    }
  }, [progress]);

  if (!shouldRender) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#05060f',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: fadeAway ? 0 : 1,
        pointerEvents: fadeAway ? 'none' : 'all',
        transition: 'opacity 0.8s ease-in-out',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem',
          maxWidth: '320px',
          width: '80%',
        }}
      >
        <h2
          style={{
            color: '#ffffff',
            fontFamily: "'Outfit', sans-serif",
            fontSize: '1.5rem',
            margin: 0,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            textAlign: 'center',
          }}
        >
          Entering Inner Circle
        </h2>
        
        {/* Loading Progress Bar Container */}
        <div
          style={{
            width: '100%',
            height: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.07)',
            borderRadius: '4px',
            overflow: 'hidden',
            position: 'relative',
            boxShadow: '0 0 10px rgba(99, 102, 241, 0.1)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)',
              transition: 'width 0.3s ease-out',
              boxShadow: '0 0 8px #6366f1',
            }}
          />
        </div>

        {/* Numeric Progress display */}
        <span
          style={{
            color: '#818cf8',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
};
