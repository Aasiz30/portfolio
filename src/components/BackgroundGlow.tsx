import React, { useEffect, useState } from 'react';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const BackgroundGlow: React.FC = () => {
  const { settings } = useSiteSettings();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const bgType = settings.hero_background_type || 'grid';
  const bgUrl = settings.hero_background_url;
  const accent = settings.accent_color || '#0066FF';

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* If custom image background is active */}
      {bgType === 'image' && bgUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 filter brightness-75 contrast-125"
          style={{
            backgroundImage: `url(${bgUrl})`,
          }}
        />
      )}

      {/* Dynamic Cursor Ambient Glow with dynamic accent */}
      {bgType !== 'solid' && (
        <div
          className="absolute w-[600px] h-[600px] rounded-full blur-[180px] opacity-[0.07] transition-transform duration-500 ease-out"
          style={{
            backgroundColor: accent,
            transform: `translate(${mousePos.x - 300}px, ${mousePos.y - 300}px)`,
          }}
        />
      )}

      {/* Atmospheric Editorial Radial Blobs */}
      {bgType !== 'solid' && (
        <>
          <div
            className="absolute top-[-10%] right-[-5%] w-[650px] h-[650px] rounded-full blur-[180px] opacity-[0.08] pointer-events-none"
            style={{ backgroundColor: accent }}
          />
          <div
            className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full blur-[150px] opacity-[0.05] pointer-events-none"
            style={{ backgroundColor: accent }}
          />
          <div
            className="absolute top-[45%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[200px] opacity-[0.04] pointer-events-none"
            style={{ backgroundColor: accent }}
          />
        </>
      )}

      {/* Gradient Mesh mode extra soft auras */}
      {bgType === 'gradient' && (
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `radial-gradient(circle at 30% 30%, ${accent} 0%, transparent 60%), radial-gradient(circle at 70% 70%, ${accent} 0%, transparent 60%)`,
          }}
        />
      )}

      {/* Pulse particles mode simulation */}
      {bgType === 'particles' && (
        <div className="absolute inset-0 opacity-25">
          <div
            className="absolute top-1/4 left-1/5 w-2 h-2 rounded-full animate-ping"
            style={{ backgroundColor: accent, animationDuration: '3s' }}
          />
          <div
            className="absolute top-1/2 right-1/4 w-3 h-3 rounded-full animate-ping"
            style={{ backgroundColor: accent, animationDuration: '4s' }}
          />
          <div
            className="absolute bottom-1/3 left-1/3 w-2 h-2 rounded-full animate-ping"
            style={{ backgroundColor: accent, animationDuration: '5s' }}
          />
        </div>
      )}

      {/* Subtle Engineered Grid Texture */}
      {(bgType === 'grid' || bgType === 'image') && (
        <div className="absolute inset-0 subtle-grid opacity-30 mask-[radial-gradient(ellipse_70%_60%_at_50%_0%,#000_70%,transparent_100%)]" />
      )}
    </div>
  );
};


