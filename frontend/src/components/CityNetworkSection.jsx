import { CITY_NETWORK, ALL_CITIES_EXPANDED } from "@/data/mockData";
import { MapPin, Home } from "lucide-react";
import { useState } from "react";

export const CityNetworkSection = () => {
  const [hoveredCity, setHoveredCity] = useState(null);

  // Natural city positioning (not circular) - positioned organically across India map
  const cityPositions = {
    "Kolkata": { top: "15%", left: "75%", labelBelow: true },
    "Lucknow": { top: "18%", left: "50%", labelBelow: true },
    "Delhi": { top: "12%", left: "35%", labelBelow: true },
    "Mumbai": { top: "42%", left: "12%", labelBelow: true },
    "Pune": { top: "50%", left: "68%", labelBelow: true },
    "Bangalore": { top: "72%", left: "62%", labelBelow: true },
    "Hyderabad": { top: "68%", left: "48%", labelBelow: true },
    "Chennai": { top: "80%", left: "72%", labelBelow: true },
    "Ahmedabad": { top: "38%", left: "72%", labelBelow: true },
  };

  // Generate curved SVG path from logo to city
  const generateCurvedLine = (cityName) => {
    const pos = cityPositions[cityName];
    if (!pos) return "";
    
    const startX = 120;
    const startY = 280;
    const endX = 400 * (parseFloat(pos.left) / 100);
    const endY = 600 * (parseFloat(pos.top) / 100);
    
    const controlX = (startX + endX) / 2 + (Math.random() - 0.5) * 40;
    const controlY = (startY + endY) / 2 - 60;
    
    return `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`;
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
      <div className="overflow-hidden rounded-3xl bg-white shadow-lg border border-gray-100">
        <div className="grid gap-0 lg:grid-cols-2">
          {/* LEFT: Premium Infographic Map */}
          <div className="relative w-full h-auto lg:min-h-[650px] bg-gradient-to-br from-emerald-50/30 via-gray-50/50 to-blue-50/20 overflow-hidden">
            {/* Dotted India/World Map Background */}
            <div className="absolute inset-0 opacity-15 [background-image:radial-gradient(circle,rgba(16,185,129,0.3)_0.8px,transparent_0.8px)] [background-size:32px_32px]" />
            
            {/* Soft floating gradient overlays for premium SaaS feel */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-200 rounded-full blur-3xl opacity-5" />
            <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-blue-200 rounded-full blur-3xl opacity-5" />

            {/* SVG Container for connection lines */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 400 600"
              preserveAspectRatio="xMidYMid slice"
              style={{ filter: "drop-shadow(0 0 0.75rem rgba(0,0,0,0.05))" }}
            >
              <defs>
                {/* Gradient for curved lines */}
                <linearGradient id="cityConnectionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
                  <stop offset="50%" stopColor="#059669" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#047857" stopOpacity="0.5" />
                </linearGradient>

                {/* Glow filter */}
                <filter id="connectionGlow">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="0.7" />
                  </feComponentTransfer>
                </filter>
              </defs>

              {/* Curved connection lines from logo to each city */}
              {CITY_NETWORK.map((city, index) => (
                <g key={`line-${city.name}`}>
                  {/* Glow line layer */}
                  <path
                    d={generateCurvedLine(city.name)}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.2"
                    filter="url(#connectionGlow)"
                    style={{
                      animation: `glowPulse 4s ease-in-out infinite`,
                      animationDelay: `${index * 0.1}s`,
                    }}
                  />

                  {/* Main animated dashed line */}
                  <path
                    d={generateCurvedLine(city.name)}
                    fill="none"
                    stroke="url(#cityConnectionGrad)"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    strokeLinecap="round"
                    opacity="0.65"
                    style={{
                      animation: `dashAnimation 3.5s linear infinite`,
                      animationDelay: `${index * 0.12}s`,
                    }}
                  />

                  {/* Particle floating along line */}
                  <circle
                    cx="120"
                    cy="280"
                    r="1.5"
                    fill="#10b981"
                    opacity="0.7"
                    style={{
                      animation: `particleFlow 4s ease-in-out infinite`,
                      animationDelay: `${index * 0.15}s`,
                    }}
                  />
                </g>
              ))}

              <style>{`
                @keyframes dashAnimation {
                  0% { stroke-dashoffset: 0; }
                  100% { stroke-dashoffset: -14; }
                }
                @keyframes glowPulse {
                  0%, 100% { opacity: 0.1; }
                  50% { opacity: 0.3; }
                }
                @keyframes particleFlow {
                  0% { offset-distance: 0%; opacity: 0; }
                  20% { opacity: 1; }
                  80% { opacity: 1; }
                  100% { offset-distance: 100%; opacity: 0; }
                }
              `}</style>
            </svg>

            {/* Content Layer - Logo and Cities */}
            <div className="relative h-full w-full p-8 lg:p-12" style={{ minHeight: "650px" }}>
              {/* Central Mess Dekho Logo (Center-Left) */}
              <div className="absolute" style={{ left: "8%", top: "50%", transform: "translate(0, -50%)" }}>
                {/* Glow effect behind logo */}
                <div className="absolute -inset-6 rounded-3xl bg-emerald-500/10 blur-2xl" />
                <div className="absolute -inset-4 rounded-3xl border border-emerald-200/30" style={{ animation: "rotateGlow 8s linear infinite" }} />

                {/* Logo Container */}
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 text-white shadow-2xl border border-emerald-500/60 backdrop-blur-sm">
                    <Home className="h-12 w-12" strokeWidth={1.5} />
                  </div>

                  {/* Logo Text */}
                  <div className="mt-3 text-center">
                    <div className="font-heading font-black text-xs text-gray-700 tracking-widest">MESS</div>
                    <div className="font-heading font-black text-lg text-emerald-700">DEKHO</div>
                  </div>
                </div>
              </div>

              {/* City Nodes - Spread naturally across map */}
              {CITY_NETWORK.map((city) => {
                const pos = cityPositions[city.name];
                if (!pos) return null;

                return (
                  <div
                    key={city.name}
                    className="absolute group cursor-pointer"
                    style={{
                      left: pos.left,
                      top: pos.top,
                      transform: "translate(-50%, -50%)",
                    }}
                    onMouseEnter={() => setHoveredCity(city.name)}
                    onMouseLeave={() => setHoveredCity(null)}
                  >
                    {/* Glow dot under image */}
                    <div className="absolute left-1/2 -translate-x-1/2 flex justify-center pointer-events-none z-10" style={{ top: "calc(100% + 4px)" }}>
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-md shadow-emerald-500/50 animate-pulse" />
                    </div>

                    {/* City Image Container */}
                    <div className="relative">
                      {/* Hover glow effect */}
                      <div
                        className="absolute -inset-1 rounded-full bg-emerald-400 opacity-0 group-hover:opacity-40 blur-lg transition-opacity duration-300 z-0"
                      />

                      {/* Circular Image */}
                      <div
                        className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-4 border-white shadow-lg transition-all duration-300 bg-gray-100 flex-shrink-0 z-10"
                        style={{
                          boxShadow: hoveredCity === city.name
                            ? "0 12px 40px rgba(16, 185, 129, 0.4), inset 0 -2px 6px rgba(0, 0, 0, 0.1)"
                            : "0 4px 16px rgba(0, 0, 0, 0.15)",
                          transform: hoveredCity === city.name ? "scale(1.1)" : "scale(1)",
                        }}
                      >
                        <img
                          src={city.image}
                          alt={city.name}
                          className="w-full h-full object-cover object-center"
                          loading="lazy"
                          onError={(e) => {
                            e.target.src = `https://via.placeholder.com/200x200?text=${city.name}`;
                          }}
                        />

                        {/* Subtle overlay on hover */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/8 transition-colors duration-300" />
                      </div>
                    </div>

                    {/* City Label - Below image, never overlapping */}
                    <div className="absolute left-1/2 -translate-x-1/2 mt-2 text-center pointer-events-none" style={{ top: "calc(100% + 8px)", minWidth: "90px" }}>
                      <div className="text-xs sm:text-sm font-bold text-gray-700 group-hover:text-emerald-700 transition-colors duration-200 whitespace-nowrap">
                        {city.name}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Global animation styles */}
              <style>{`
                @keyframes rotateGlow {
                  from { transform: rotate(0deg); }
                  to { transform: rotate(360deg); }
                }
              `}</style>
            </div>
          </div>

          {/* RIGHT: Premium Content Section */}
          <div className="flex flex-col justify-between gap-8 bg-white p-8 sm:p-10 lg:p-12">
            {/* Top Content */}
            <div>
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-700 mb-3">
                <MapPin className="h-3.5 w-3.5" />
                Connecting Cities Nationwide
              </div>

              {/* Heading */}
              <h2 className="mt-4 font-heading text-3xl sm:text-4xl font-bold leading-tight text-gray-900">
                Mess Dekho,
                <br />
                <span className="text-gray-800">Connecting Students</span>
                <br />
                <span className="bg-gradient-to-r from-emerald-600 to-emerald-700 bg-clip-text text-transparent font-black">
                  Across India
                </span>
              </h2>

              {/* Description */}
              <p className="mt-5 text-gray-600 text-sm sm:text-base leading-relaxed">
                Discover premium mess accommodations in 25+ cities across India. Trusted by 10,000+ students and 500+ verified mess owners.
              </p>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 bg-gradient-to-b from-emerald-50/40 to-emerald-50/10 rounded-2xl p-6 border border-emerald-100/50">
              <div className="text-center group">
                <div className="text-2xl sm:text-3xl font-black text-emerald-700 group-hover:scale-110 transition-transform">25+</div>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 font-medium">Cities</p>
              </div>
              <div className="text-center border-l border-r border-emerald-200/50 group">
                <div className="text-2xl sm:text-3xl font-black text-emerald-700 group-hover:scale-110 transition-transform">10K+</div>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 font-medium">Students</p>
              </div>
              <div className="text-center group">
                <div className="text-2xl sm:text-3xl font-black text-emerald-700 group-hover:scale-110 transition-transform">500+</div>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 font-medium">Listings</p>
              </div>
            </div>

            {/* Featured Cities */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="font-heading font-bold text-gray-900 text-sm uppercase tracking-wide mb-4 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-700" />
                Find Your Perfect Mess
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {ALL_CITIES_EXPANDED.map((city) => (
                  <div
                    key={city}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-emerald-50 transition-colors group cursor-pointer"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-700 group-hover:scale-150 transition-transform" />
                    <span className="text-xs sm:text-sm font-medium text-gray-700 group-hover:text-emerald-700 transition-colors">
                      {city}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};