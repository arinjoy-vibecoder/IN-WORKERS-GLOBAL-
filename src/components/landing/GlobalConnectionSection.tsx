import React, { useState, useEffect, useRef } from 'react';
import { Globe, MapPin, ShieldCheck, ArrowRight, Sparkles, Layers, Compass, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { handleNavClick } from '../../lib/nav';
import {
  GLOBAL_HUBS,
  GLOBAL_CONNECTION_ARCS,
  WORLD_LAND_PATH,
  WORLD_BORDERS_PATH,
  WORLD_GRATICULE_PATH,
  MAP_VIEWBOX,
  HubNode
} from '../../lib/geoMapData';

interface GlobalConnectionSectionProps {
  navigate?: (path: string) => void;
}

// Label placement offsets to prevent overlapping and keep text legible in oceanic space
const LABEL_OFFSETS: Record<string, { anchor: 'start' | 'end' | 'middle'; dx: number; dy: number }> = {
  sf: { anchor: 'end', dx: -9, dy: 4 },
  ny: { anchor: 'start', dx: 9, dy: 4 },
  sp: { anchor: 'start', dx: 9, dy: 4 },
  lon: { anchor: 'end', dx: -8, dy: -6 },
  ber: { anchor: 'start', dx: 8, dy: -6 },
  lag: { anchor: 'end', dx: -9, dy: 4 },
  nbi: { anchor: 'start', dx: 9, dy: 4 },
  blr: { anchor: 'end', dx: -9, dy: 4 },
  sin: { anchor: 'start', dx: 9, dy: 4 },
  tyo: { anchor: 'start', dx: 9, dy: 4 },
  syd: { anchor: 'start', dx: 9, dy: 4 }
};

function formatCoords(coords: [number, number]): string {
  const [lon, lat] = coords;
  const latStr = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
  const lonStr = `${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
  return `${latStr}, ${lonStr}`;
}

export const GlobalConnectionSection: React.FC<GlobalConnectionSectionProps> = ({ navigate }) => {
  const [selectedHubId, setSelectedHubId] = useState<string>('sf');
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkTouch = () => {
      setIsTouchDevice(
        'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia('(hover: none)').matches
      );
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    return () => window.removeEventListener('resize', checkTouch);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relativeX = (e.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (e.clientY - rect.top) / rect.height - 0.5;
    // Extremely subtle, restrained parallax that translates uniformly without distortion
    setParallax({
      x: relativeX * 12,
      y: relativeY * 8
    });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
    setHoveredHubId(null);
  };

  const activeHub: HubNode =
    GLOBAL_HUBS.find(h => h.id === (hoveredHubId || selectedHubId)) || GLOBAL_HUBS[0];

  return (
    <section 
      id="global-network"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="py-24 sm:py-32 border-b border-slate-800/80 bg-slate-950 relative overflow-hidden selection:bg-emerald-500 selection:text-slate-950"
    >
      {/* Ambient background depth lights */}
      <div 
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] sm:w-[1100px] h-[450px] bg-emerald-500/5 rounded-full blur-[160px] pointer-events-none transition-transform duration-700 ease-out"
        style={{
          transform: `translate(calc(-50% + ${parallax.x * 0.4}px), calc(-50% + ${parallax.y * 0.4}px))`
        }}
      />
      <div className="absolute top-2/3 right-1/4 w-[500px] h-[300px] bg-teal-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto mb-16 sm:mb-20"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
            <Globe className="w-3.5 h-3.5" />
            <span>GLOBAL CONNECTION NETWORK</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">
            Work Without Borders.
          </h2>

          <p className="mt-4 text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed font-normal">
            IN Workers Global connects skilled contributors and enterprise organizations across 100+ countries with pre-funded escrow micro-tasks, AI dataset annotation, and verifiable digital payouts.
          </p>
        </motion.div>

        {/* Signature Global Visual Stage */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98, y: 20 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-slate-900/70 border border-slate-800/90 p-4 sm:p-7 lg:p-9 shadow-2xl backdrop-blur-sm relative"
        >
          {/* Top Status Bar over Map */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800/80 text-xs text-slate-400">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-slate-200 font-semibold text-xs tracking-wide">Live Global Workstream Network</span>
              <span className="text-slate-500 hidden sm:inline">•</span>
              <span className="hidden sm:inline text-slate-400">Natural Earth Mathematical Projection</span>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                No Deposit Required for Workers
              </span>
              <span className="text-slate-400 hidden md:inline">
                $10 Minimum Instant Cashout
              </span>
            </div>
          </div>

          {/* Map Vector Canvas Stage with Strictly Preserved Geographic Aspect Ratio */}
          <div 
            className="relative w-full h-[320px] sm:h-[400px] md:h-[460px] lg:h-[520px] rounded-2xl bg-slate-950/95 border border-slate-800/90 overflow-hidden select-none"
            style={{
              boxShadow: 'inset 0 0 90px rgba(0, 0, 0, 0.85)'
            }}
          >
            {/* Fine coordinate grid background with parallax */}
            <div 
              className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b18_1px,transparent_1px),linear-gradient(to_bottom,#1e293b18_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-60 pointer-events-none transition-transform duration-700 ease-out"
              style={{
                transform: `translate(${parallax.x * 0.3}px, ${parallax.y * 0.3}px)`
              }}
            />

            {/* Top-Right Active Indicator */}
            <div className="absolute top-3 right-3 text-[10px] font-mono text-emerald-400/90 pointer-events-none flex items-center gap-1.5 bg-slate-900/80 px-2.5 py-1 rounded-full border border-emerald-500/20 backdrop-blur-sm z-10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>SPHERICAL GREAT-CIRCLE ROUTING</span>
            </div>

            {/* Bottom-Right Geographic Reference */}
            <div className="absolute bottom-2.5 right-3 text-[9px] font-mono text-slate-500 pointer-events-none hidden sm:flex items-center gap-1.5 z-10">
              <Compass className="w-3 h-3 text-slate-400" />
              <span>WGS-84 / NATURAL EARTH 1:110M</span>
            </div>

            {/* SVG Real Geographic Vector Map Layer */}
            <svg 
              className="w-full h-full absolute inset-0 transition-transform duration-700 ease-out"
              style={{
                transform: `translate(${parallax.x * 0.6}px, ${parallax.y * 0.6}px)`
              }}
              viewBox={MAP_VIEWBOX}
              preserveAspectRatio="xMidYMid meet"
              fill="none"
            >
              <defs>
                {/* Regular Connection Arc Gradient */}
                <linearGradient id="geoArcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.7" />
                  <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.7" />
                </linearGradient>

                {/* Active Connection Arc Gradient */}
                <linearGradient id="activeGeoArcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34d399" stopOpacity="1" />
                  <stop offset="50%" stopColor="#5eead4" stopOpacity="1" />
                  <stop offset="100%" stopColor="#34d399" stopOpacity="1" />
                </linearGradient>

                {/* Subtle Glow Filter for Active Elements */}
                <filter id="geoGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* 1. True Projected Geographic Graticule (10° Latitude & Longitude Curves) */}
              <g className="geo-graticule" opacity="0.35">
                <path
                  d={WORLD_GRATICULE_PATH}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="0.5"
                  strokeDasharray="2 3"
                />
              </g>

              {/* Equator & Latitude Annotations (locked to exact projected Y) */}
              <g className="geo-latitudes" opacity="0.45">
                <text x="36" y="82" fill="#64748b" fontSize="8" fontFamily="monospace">70°N ARCTIC</text>
                <text x="36" y="289" fill="#64748b" fontSize="8" fontFamily="monospace">0° EQUATOR</text>
                <text x="36" y="442" fill="#64748b" fontSize="8" fontFamily="monospace">50°S SOUTHERN OCEAN</text>
              </g>

              {/* 2. Real World Landmasses (True Natural Earth Continents & Major Islands) */}
              <g className="geo-landmasses">
                <path
                  d={WORLD_LAND_PATH}
                  fill="#1e293b"
                  fillOpacity="0.65"
                  stroke="#334155"
                  strokeWidth="0.8"
                  className="transition-colors duration-300"
                />
              </g>

              {/* 3. Real International Sovereign Country Borders */}
              <g className="geo-borders" opacity="0.45">
                <path
                  d={WORLD_BORDERS_PATH}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="0.5"
                />
              </g>

              {/* 4. Intercontinental Spherical Great-Circle Connection Arcs */}
              <g className="geo-network-arcs">
                {GLOBAL_CONNECTION_ARCS.map((arc, index) => {
                  const isHighlighted =
                    activeHub.id === arc.from || activeHub.id === arc.to;

                  return (
                    <g key={arc.key}>
                      {/* Shadow background curve for contrast against continents */}
                      <path
                        d={arc.d}
                        stroke="#090d16"
                        strokeWidth="3.5"
                        fill="none"
                        opacity="0.85"
                      />

                      {/* Animated Great-Circle Curve */}
                      <motion.path
                        d={arc.d}
                        stroke={isHighlighted ? 'url(#activeGeoArcGradient)' : 'url(#geoArcGradient)'}
                        strokeWidth={isHighlighted ? '2.5' : '1.4'}
                        strokeDasharray={isHighlighted ? '6 4' : '4 4'}
                        strokeOpacity={isHighlighted ? 1 : 0.45}
                        fill="none"
                        filter={isHighlighted ? 'url(#geoGlow)' : undefined}
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: true }}
                        transition={{ 
                          duration: 1.6, 
                          delay: 0.15 + index * 0.08, 
                          ease: [0.16, 1, 0.3, 1] 
                        }}
                      />

                      {/* Moving light pulse packets along active intercontinental paths */}
                      {isHighlighted && (
                        <circle r="3.2" fill="#34d399" filter="url(#geoGlow)">
                          <animateMotion
                            path={arc.d}
                            dur="2.6s"
                            repeatCount="indefinite"
                            rotate="auto"
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </g>

              {/* 5. Geographically Positioned Enterprise & Talent Hub Nodes */}
              <g className="geo-hub-nodes">
                {GLOBAL_HUBS.map((hub) => {
                  const isSelected = hub.id === activeHub.id;
                  const offset = LABEL_OFFSETS[hub.id] || { anchor: 'start', dx: 8, dy: 4 };

                  return (
                    <g 
                      key={hub.id} 
                      className="cursor-pointer group"
                      onClick={() => setSelectedHubId(hub.id)}
                      onMouseEnter={() => setHoveredHubId(hub.id)}
                      onMouseLeave={() => setHoveredHubId(null)}
                    >
                      {/* Expanding radar wave pulse on active/selected node */}
                      {isSelected && (
                        <>
                          <circle
                            cx={hub.svgX}
                            cy={hub.svgY}
                            r="16"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="1"
                            strokeOpacity="0.4"
                          >
                            <animate
                              attributeName="r"
                              values="7;22;30"
                              dur="2.4s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.85;0.3;0"
                              dur="2.4s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        </>
                      )}

                      {/* Outer target ring */}
                      <circle
                        cx={hub.svgX}
                        cy={hub.svgY}
                        r={isSelected ? '8' : '5.5'}
                        fill={isSelected ? '#064e3b' : '#022c22'}
                        stroke={isSelected ? '#34d399' : '#059669'}
                        strokeWidth={isSelected ? '2' : '1.2'}
                        className="transition-all duration-300"
                      />

                      {/* Glowing Core Dot */}
                      <circle
                        cx={hub.svgX}
                        cy={hub.svgY}
                        r={isSelected ? '3.5' : '2.2'}
                        fill={isSelected ? '#ffffff' : '#34d399'}
                        className="transition-all duration-300"
                      />

                      {/* Geographically Aligned City Label */}
                      <text
                        x={hub.svgX + offset.dx}
                        y={hub.svgY + offset.dy}
                        textAnchor={offset.anchor}
                        fill={isSelected ? '#ffffff' : '#94a3b8'}
                        fontSize={isSelected ? '10.5' : '8.5'}
                        fontWeight={isSelected ? '700' : '500'}
                        fontFamily="system-ui, -apple-system, sans-serif"
                        className={`pointer-events-none transition-all duration-300 ${
                          isSelected ? 'block' : 'hidden md:block'
                        }`}
                      >
                        {hub.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Interactive Floating Hover / Selection Card inside the Map Stage */}
            <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-auto sm:max-w-sm pointer-events-auto z-20">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeHub.id}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-slate-900/95 border border-slate-700/80 rounded-2xl p-3.5 sm:p-4 shadow-2xl backdrop-blur-md"
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                        <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-extrabold text-white leading-tight">
                          {activeHub.name}, {activeHub.country}
                        </h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold">
                          <span>{activeHub.region}</span>
                          <span className="text-slate-600">•</span>
                          <span className="font-mono text-slate-400">{formatCoords(activeHub.coords)}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 shrink-0">
                      {activeHub.status}
                    </span>
                  </div>

                  {/* Active Disciplines in this Hub */}
                  <div className="space-y-1.5 sm:space-y-2 text-xs">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold block mb-1">
                        Active Disciplines
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {activeHub.disciplines.map((d, i) => (
                          <span 
                            key={i}
                            className="text-[9px] sm:text-[10px] font-medium bg-slate-800 text-slate-200 px-2 py-0.5 rounded-md border border-slate-700/60"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 sm:gap-2 pt-0.5">
                      <div className="bg-slate-950/70 p-2 rounded-xl border border-slate-800">
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">Escrow Settlement</span>
                        <span className="text-emerald-400 font-semibold text-[10px] sm:text-[11px] block mt-0.5 truncate">
                          {activeHub.settlement}
                        </span>
                      </div>
                      <div className="bg-slate-950/70 p-2 rounded-xl border border-slate-800">
                        <span className="text-[9px] text-slate-400 block uppercase font-bold">Payout Velocity</span>
                        <span className="text-slate-200 font-semibold text-[10px] sm:text-[11px] block mt-0.5 truncate">
                          {activeHub.latency}
                        </span>
                      </div>
                    </div>

                    <div className="pt-0.5 text-[10px] sm:text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Languages: <strong className="text-slate-300">{activeHub.languages}</strong></span>
                      <span className="text-emerald-400 font-medium">Verified Talent</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Grid: Direct Hub Selectors & Global Workstream Specs */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            
            {/* Left: Quick Region Filter Chips */}
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  Select Active Regional Nodes ({GLOBAL_HUBS.length} Verified Hubs)
                </h3>
                <span className="text-[11px] text-slate-400 hidden sm:inline">Click any hub to inspect live parameters</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {GLOBAL_HUBS.map((hub) => {
                  const isSelected = hub.id === activeHub.id;
                  return (
                    <button
                      key={hub.id}
                      onClick={() => setSelectedHubId(hub.id)}
                      className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-500/60 text-white shadow-md shadow-emerald-500/10'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                        <span className="text-[9px] text-slate-400 truncate">{hub.country}</span>
                      </div>
                      <div className="font-bold text-xs truncate">{hub.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Escrow & Global Work Integrity Banner */}
            <div className="lg:col-span-4 bg-slate-950 p-5 rounded-2xl border border-slate-800/90 space-y-3 shadow-xl">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                Global Contributor Protection
              </div>
              
              <p className="text-xs text-slate-300 leading-relaxed">
                Whether annotating datasets from Lagos, cleansing enterprise records from London, or auditing translations from Tokyo, funds are held securely in platform escrow before any task begins.
              </p>

              <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row gap-2.5">
                <a
                  href="/tasks"
                  onClick={(e) => handleNavClick(e, '/tasks', navigate)}
                  className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-emerald-500/20 text-center flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Explore Tasks</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>

                <a
                  href="/register"
                  onClick={(e) => handleNavClick(e, '/register', navigate)}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-xs rounded-xl border border-slate-800 transition-all text-center cursor-pointer"
                >
                  Join Network
                </a>
              </div>
            </div>

          </div>

        </motion.div>

      </div>
    </section>
  );
};
