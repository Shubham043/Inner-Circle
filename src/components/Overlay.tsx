import React, { useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { BicycleScene } from './BicycleScene';
import styles from '../styles/Overlay.module.css';

interface OverlayProps {
  scrollProgress: number;
  onBicycleScroll: (scrollTop: number) => void;
  bicycleScrollProgress: number;
  isMobile: boolean;
}

const PARAGRAPHS = [
  (
    <>
      Welcome to the ultimate convergence of <strong>digital rebels</strong>, <strong>underground creators</strong>, and <strong>top-tier product builders</strong> who refuse to follow guidelines.
    </>
  ),
  (
    <>
      This is where <strong>high-end design principles</strong> meet <strong>pure technical execution</strong>, without the corporate bureaucracy and <strong>meaningless standard aesthetics</strong>.
    </>
  ),
  (
    <>
      We gather in the shadows to build the next generation of <strong>scalable interfaces</strong>, <strong>automated workflows</strong>, and <strong>decentralized assets</strong> that move the <strong>cultural needle forward</strong>.
    </>
  ),
  (
    <>
      Experience <strong>zero-bullshit networking</strong>, weekly <strong>alpha allocations</strong>, and <strong>unreleased toolkits</strong> to shape the <strong>internet’s landscape</strong>.
    </>
  ),
  (
    <>
      This is <strong>not another social club</strong> for casual enthusiasts or <strong>template consumers</strong>. This is a <strong>highly selective environment</strong> engineered for <strong>hyper-productive creators</strong>, <strong>UI/UX visionaries</strong>, and <strong>AI prompt architects</strong> who operate at the <strong>absolute limits</strong> of <strong>digital product creation</strong>.
    </>
  ),
  (
    <>
      Our <strong>framework is simple</strong>: <strong>eliminate intermediate noise</strong>, <strong>automate the execution layer</strong>, and <strong>deploy elite digital products</strong> while others are still <strong>scheduling meetings</strong>. We <strong>loop through complex design systems</strong>, break <strong>conventional grids</strong>, and execute <strong>fluid interactions</strong> that redefine <strong>digital environments</strong>.
    </>
  )
];

// Duplicate the paragraph list 3 times to allow infinite scrolling in both directions
const INFINITE_PARAGRAPHS = [...PARAGRAPHS, ...PARAGRAPHS, ...PARAGRAPHS];
const N = PARAGRAPHS.length;

export const Overlay: React.FC<OverlayProps> = ({ scrollProgress, onBicycleScroll, bicycleScrollProgress, isMobile }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(N); // Start in the middle block

  const handleContainerScroll = () => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    let scrollTop = container.scrollTop;
    const children = container.children;
    
    if (children.length >= N * 3) {
      // Calculate the actual height of one full set of paragraphs (including gaps/styling)
      const listHeight = (children[N] as HTMLElement).offsetTop - (children[0] as HTMLElement).offsetTop;
      
      // Infinite scroll wrapping math:
      if (scrollTop >= listHeight * 2) {
        container.scrollTop = scrollTop - listHeight;
        scrollTop = container.scrollTop;
      } else if (scrollTop <= 0) {
        container.scrollTop = scrollTop + listHeight;
        scrollTop = container.scrollTop;
      }
    }
    
    // Notify parent of scroll changes (to rotate wheels)
    onBicycleScroll(scrollTop);

    // Calculate which item is closest to the vertical center of the container
    const containerCenter = container.getBoundingClientRect().top + container.clientHeight / 2;
    
    let closestIndex = 0;
    let minDistance = Infinity;

    for (let i = 0; i < children.length; i++) {
      const child = children[i] as HTMLElement;
      const childRect = child.getBoundingClientRect();
      const childCenter = childRect.top + childRect.height / 2;
      const distance = Math.abs(childCenter - containerCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }

    setActiveIndex(closestIndex);
  };

  // Center the scroll position inside the middle copy on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!containerRef.current) return;
      const container = containerRef.current;
      const children = container.children;
      if (children.length >= N * 3) {
        const listHeight = (children[N] as HTMLElement).offsetTop - (children[0] as HTMLElement).offsetTop;
        container.scrollTop = listHeight;
        onBicycleScroll(listHeight);
        
        // Recalculate which paragraph is focused
        handleContainerScroll();
      } else {
        onBicycleScroll(container.scrollTop);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles.overlayContainer}>
      {/* Top Left Logo & Title */}
      <div className={styles.logoContainer}>
        <svg className={styles.logoMark} viewBox="0 0 32 32" width="36" height="36" fill="none">
          <path d="M10 4C6.686 4 4 6.686 4 10V22C4 25.314 6.686 28 10 28H14C20.627 28 26 22.627 26 16C26 9.373 20.627 4 14 4H10ZM14 21C11.239 21 9 18.761 9 16C9 13.239 11.239 11 14 11C16.761 11 19 13.239 19 16C19 18.761 16.761 21 14 21Z" fill="#ffffff" />
        </svg>
        <div className={styles.logoTextWrapper}>
          <span>Full Workflow Automation.</span>
          <span>We Manage Everything. You</span>
          <span>Unwind.</span>
        </div>
      </div>

      {/* Globally Fixed Glassmorphic Navbar with 4 Icons */}
      <nav className={styles.navbar}>
        <div className={styles.navItem} title="Home">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
        <div className={styles.navItem} title="Kinematics">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
          </svg>
        </div>
        <div className={styles.navItem} title="Specs">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18.5" cy="17.5" r="3.5"/>
            <circle cx="5.5" cy="17.5" r="3.5"/>
            <circle cx="15" cy="5" r="1"/>
            <polygon points="12 17.5 12 9 15 5 18.5 17.5"/>
            <line x1="5.5" y1="17.5" x2="12" y2="17.5"/>
          </svg>
        </div>
        <div className={styles.navItem} title="About">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
        </div>
      </nav>

      {/* INNER CIRCLE bottom text sliding banner */}
      <div className={styles.innerCircleText}>
        {"INNER CIRCLE".split("").map((char, index) => {
          // Total characters: 12
          // First character starts moving down immediately (scrollProgress = 0)
          // Last character starts moving down around scrollProgress = 0.4
          // Each character takes 0.3 scroll units to fully slide down.
          const totalChars = 12;
          const startScroll = (index / totalChars) * 0.4;
          const endScroll = startScroll + 0.3;
          
          let easedProgress = 0;
          if (scrollProgress > startScroll) {
            easedProgress = Math.min(1, (scrollProgress - startScroll) / (endScroll - startScroll));
          }
          
          // Interpolate translate Y (slides down 25vh below viewport) and opacity
          const translateY = easedProgress * 25;
          const opacity = 1 - easedProgress;

          return (
            <span
              key={index}
              className={styles.innerCircleLetter}
              style={{
                display: 'inline-block',
                transform: `translateY(${translateY}vh)`,
                opacity: opacity,
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          );
        })}
      </div>

      {/* Page 1: Walking Character Section */}
      <section className={`${styles.section} ${styles.heroSection}`}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>Elite Syndicate</div>
          <h1 className={styles.heroTitle}>Inner Circle</h1>
          <p className={styles.heroSubtitle}>Automated execution for digital creators.</p>
          
          {/* Three hoverable fully rounded cards with staggered entrance */}
          <div className={`${styles.cardContainer} ${styles.interactive}`}>
            <div 
              className={`${styles.textCard} ${scrollProgress >= 1.0 ? styles.cardVisible : styles.cardHidden}`}
              style={{ transitionDelay: '0ms' }}
            >
              <div className={styles.cardTitle}>Private Discord & Networking</div>
            </div>
            <div 
              className={`${styles.textCard} ${styles.middleCard} ${scrollProgress >= 1.0 ? styles.cardVisible : styles.cardHidden}`}
              style={{ transitionDelay: '150ms' }}
            >
              <div className={styles.cardTitle}>Weekly Market Alpha Drops</div>
            </div>
            <div 
              className={`${styles.textCard} ${scrollProgress >= 1.0 ? styles.cardVisible : styles.cardHidden}`}
              style={{ transitionDelay: '300ms' }}
            >
              <div className={styles.cardTitle}>Exclusive Web3 Tooling Access</div>
            </div>
          </div>
        </div>
      </section>

      {/* Page 2: Bicycle Scene Section */}
      <section className={`${styles.section} ${styles.bicycleSection}`}>
        {/* Drawer handle indicator at top center */}
        <div className={styles.drawerHandle}></div>

        <div className={`${styles.bicycleContent} ${styles.interactive}`}>
          {/* Scrollable Focus Text List */}
          <div 
            ref={containerRef} 
            className={styles.focusScrollContainer}
            onScroll={handleContainerScroll}
          >
            {INFINITE_PARAGRAPHS.map((element, index) => {
              const isActive = index === activeIndex;
              const isPassed = index < activeIndex;
              
              let statusClass = styles.focusItemInactive;
              if (isActive) {
                statusClass = styles.focusItemActive;
              } else if (isPassed) {
                statusClass = styles.focusItemPassed;
              } else {
                statusClass = styles.focusItemUpcoming;
              }

              return (
                <div 
                  key={index}
                  className={`${styles.focusItem} ${statusClass}`}
                >
                  <p className={styles.focusItemText}>{element}</p>
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Canvas column for the bicycle animation on the right */}
        <div className={`${styles.bicycleCanvasContainer} ${styles.interactive}`}>
          <Canvas
            shadows
            camera={{ position: [0, 0, 4], fov: 45 }}
            gl={{ antialias: true }}
          >
            <ambientLight intensity={0.4} />
            <directionalLight castShadow position={[5, 8, 5]} intensity={1.2} />
            <spotLight position={[-3, 5, 2]} angle={0.4} penumbra={1} intensity={1.5} color="#6366f1" />
            <pointLight position={[0, -2, 2]} intensity={0.8} color="#a855f7" />
            
            <BicycleScene scrollProgress={scrollProgress} bicycleScrollTop={bicycleScrollProgress} isMobile={isMobile} />
          </Canvas>
        </div>

        {/* Horizontal scrolling icon marquee at bottom-left */}
        <div className={styles.marqueeContainer}>
          <div className={styles.marqueeTrack}>
            {/* First copy */}
            <div className={styles.marqueeSlide}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              <span>Ethereum</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5" stroke="#0f172a" strokeWidth="2" fill="none"/></svg>
              <span>Solana</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
              <span>Chainlink</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 110 14 7 7 0 010-14z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>Polygon</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 16V8l8 8V8" stroke="#0f172a" strokeWidth="2" fill="none"/></svg>
              <span>Next.js</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93z"/></svg>
              <span>Web3</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-2 .9-2 2v3.8h1.5c1.38 0 2.5 1.12 2.5 2.5S4.88 15.8 3.5 15.8H2V19c0 1.1.9 2 2 2h3.8v-1.5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5V21H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z"/></svg>
              <span>Plugins</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 3v18m9-9H3"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2"/></svg>
              <span>Figma</span>
            </div>
            {/* Duplicate copy for seamless loop */}
            <div className={styles.marqueeSlide}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              <span>Ethereum</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5" stroke="#0f172a" strokeWidth="2" fill="none"/></svg>
              <span>Solana</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
              <span>Chainlink</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 110 14 7 7 0 010-14z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>Polygon</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 16V8l8 8V8" stroke="#0f172a" strokeWidth="2" fill="none"/></svg>
              <span>Next.js</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93z"/></svg>
              <span>Web3</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-2 .9-2 2v3.8h1.5c1.38 0 2.5 1.12 2.5 2.5S4.88 15.8 3.5 15.8H2V19c0 1.1.9 2 2 2h3.8v-1.5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5V21H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z"/></svg>
              <span>Plugins</span>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 3v18m9-9H3"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2"/></svg>
              <span>Figma</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
