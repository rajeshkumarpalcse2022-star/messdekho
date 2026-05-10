import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ConnectingCities } from "@/components/ConnectingCities";
import { PGCard } from "@/components/PGCard";
import { ExpertHelpWidget } from "@/components/ExpertHelpWidget";
import { SearchBar } from "@/components/search/SearchBar";
import { dataStore } from "@/context/AuthContext";
import { pgService } from "@/services/pgService";
import { CITIES } from "@/data/mockData";
import { ArrowRight, ChevronLeft, ChevronRight, Clock, IndianRupee, ShieldCheck, Soup, Sparkles, Star, Users, Users2 } from "lucide-react";

const HERO_IMG = "https://images.unsplash.com/photo-1617341623760-1919df79274c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBidWlsZGluZyUyMGV4dGVyaW9yfGVufDB8fHx8MTc3NjYyODQ0Mnww&ixlib=rb-4.1.0&q=85";
const STUDENTS_IMG = "https://images.pexels.com/photos/6684600/pexels-photo-6684600.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const FOOD_IMG = "https://images.pexels.com/photos/5775684/pexels-photo-5775684.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

// City image mapping with preferred primary (Wikimedia) urls where possible.
// We also provide a picsum.photos fallback (seeded per city) in case external hosts are blocked.
const CITY_IMAGES = {
  Bengaluru: {
    primary:
      "https://upload.wikimedia.org/wikipedia/commons/6/60/Vidhana_Soudha%2C_Bengaluru.jpg",
  },
  Mumbai: {
    primary:
      "https://upload.wikimedia.org/wikipedia/commons/1/10/Gateway_of_India_%28Mumbai%29_03.jpg",
  },
  Pune: {
    primary:
      "https://upload.wikimedia.org/wikipedia/commons/9/9f/Pune_skyline.jpg",
  },
  Delhi: {
    primary:
      "https://upload.wikimedia.org/wikipedia/commons/4/4f/India_Gate_in_New_Delhi_03-2016.jpg",
  },
  Chennai: {
    primary:
      "https://upload.wikimedia.org/wikipedia/commons/6/69/Marina_Beach_Chennai_%28cropped%29.jpg",
  },
  Hyderabad: {
    primary:
      "https://upload.wikimedia.org/wikipedia/commons/8/8d/Charminar%2C_Hyderabad.jpg",
  },
};

// City Carousel Component
function CityCarousel({ cities, nav, safePGs }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      setCanScrollLeft(scrollRef.current.scrollLeft > 0);
      setCanScrollRight(
        scrollRef.current.scrollLeft <
          scrollRef.current.scrollWidth - scrollRef.current.clientWidth - 10
      );
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, []);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const amount = 320;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
      setTimeout(checkScroll, 300);
    }
  };

  return (
    <div className="relative">
      {/* Scrollable Container */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-6 overflow-x-auto scroll-smooth pb-4 no-scrollbar px-2"
      >
        {cities.map((city) => (
          <button
            key={city}
            onClick={() => nav(`/listings?city=${city}`)}
            className="group relative flex-shrink-0 w-64 h-44 overflow-hidden rounded-2xl bg-transparent transform transition-shadow duration-300 hover:shadow-2xl"
            data-testid={`city-carousel-${city.toLowerCase()}`}
            aria-label={`Open listings for ${city}`}
          >
            {/* Image with robust fallback */}
            <img
              src={CITY_IMAGES[city]?.primary || `https://picsum.photos/seed/${city.toLowerCase()}/800/600`}
              alt={city}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(e) => {
                // fallback to picsum seeded image to ensure visibility
                e.currentTarget.onerror = null;
                e.currentTarget.src = `https://picsum.photos/seed/${city.toLowerCase()}/800/600`;
              }}
            />

            {/* Subtle dark gradient for text contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

            {/* Text badge at bottom-left for strong contrast */}
            <div className="absolute left-4 bottom-4 right-4 flex items-center justify-between">
              <div className="bg-black/60 backdrop-blur rounded-md px-3 py-2">
                <h3 className="font-heading text-lg font-semibold text-white drop-shadow">{city}</h3>
                <p className="text-xs text-white/90">{safePGs.filter((p) => p.city === city).length} properties</p>
              </div>
              <div className="ml-3 rounded-full bg-white/90 p-2 shadow-md">
                <ChevronRight className="h-4 w-4 text-gray-800" />
              </div>
            </div>

            {/* Rounded border and soft outline */}
            <div className="absolute inset-0 rounded-2xl ring-1 ring-white/20 pointer-events-none" />
          </button>
        ))}
      </div>

      {/* Navigation Buttons */}
      {canScrollLeft && (
        <button
          onClick={() => scroll("left")}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xl text-gray-800 transition-transform hover:-translate-x-1 active:scale-95"
          aria-label="Scroll left"
          data-testid="carousel-prev"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {canScrollRight && (
        <button
          onClick={() => scroll("right")}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xl text-gray-800 transition-transform hover:translate-x-1 active:scale-95"
          aria-label="Scroll right"
          data-testid="carousel-next"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export default function Home() {
  const nav = useNavigate();
  const [pgs, setPGs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPGs = async () => {
      try {
        const res = await pgService.getAllPGs();
        console.log("FULL RESPONSE:", res);
        console.log("DATA:", res.data);
        console.log("PG ARRAY:", res.data.data.pgs);
        setPGs(res.data.data.pgs || []);
        console.log("STATE PGS:", pgs);
      } catch (err) {
        console.error("Failed to fetch PGs:", err);
        setPGs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPGs();
  }, []);

  const safePGs = Array.isArray(pgs) ? pgs : [];

  return (
    <div className="bg-[#F9FAFB]">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden" data-testid="home-hero">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/85 via-emerald-800/70 to-emerald-900/40" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 pb-28 pt-20 lg:px-8 lg:pb-36 lg:pt-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-100 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> 12,400+ verified stays across India
          </div>
          <h1 className="mt-5 max-w-4xl font-heading text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl" data-testid="home-hero-title">
            Find a PG that actually feels like <span className="text-orange-300">home.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-emerald-50/90">
            Hand-vetted PGs, hostels & mess services — transparent pricing, real resident reviews, and home-cooked meals included.
          </p>

          {/* OYO-style composed search bar */}
          <div className="mt-10 max-w-5xl">
            <SearchBar />
          </div>

          <div className="mt-8 flex flex-wrap gap-6 text-sm text-emerald-50/90">
            <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-orange-300" /> Verified owners</div>
            <div className="flex items-center gap-2"><Soup className="h-4 w-4 text-orange-300" /> Home-style meals</div>
            <div className="flex items-center gap-2"><Users className="h-4 w-4 text-orange-300" /> 40k+ happy residents</div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">Handpicked</div>
            <h2 className="mt-2 font-heading text-3xl font-bold text-gray-900 lg:text-4xl" data-testid="featured-title">
              Featured stays this week
            </h2>
          </div>
          <button
            onClick={() => nav("/listings")}
            className="hidden items-center gap-1 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 transition hover:border-emerald-300 hover:text-emerald-700 md:flex"
            data-testid="view-all-btn"
          >
            View all <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {loading ? (
            <div>Loading PGs...</div>
          ) : Array.isArray(pgs) && pgs.length === 0 ? (
            <div>No PGs available</div>
          ) : (
            safePGs.map((pg) => (
              <div key={pg._id} style={{ border: "1px solid #ccc", padding: "16px", borderRadius: "8px" }}>
                <h1>{pg.title}</h1>
                <p>{pg.location}</p>
                <p>₹{pg.price}/month</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Why Mess Dekho - Features Showcase */}
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="text-center">
          <h2 className="font-heading text-3xl font-bold text-gray-900 lg:text-4xl">
            Why Choose <span className="text-emerald-700">Mess Dekho</span>?
          </h2>
          <p className="mt-2 text-base text-gray-600">
            We're committed to delivering exceptional quality and service
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {/* Feature 1: Verified Owners */}
          <div className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-6 transition hover:border-emerald-200 hover:bg-emerald-50/40 hover:shadow-lg">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 font-heading text-base font-semibold text-gray-900">Verified Owners</h3>
            <p className="mt-1.5 text-xs text-gray-600">
              Every owner is KYC-verified; we run background checks on premises safety.
            </p>
          </div>

          {/* Feature 2: Mess Certified */}
          <div className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-4 transition hover:border-orange-200 hover:bg-orange-50/40 hover:shadow-lg">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-700 transition group-hover:scale-110 group-hover:bg-orange-600 group-hover:text-white">
              <Soup className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <h3 className="mt-2 font-heading text-sm font-semibold text-gray-900">Mess Certified</h3>
            <p className="mt-1 text-[11px] text-gray-600">
              Weekly audits
            </p>
          </div>

          {/* Feature 3: Real Reviews */}
          <div className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-6 transition hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-lg">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700 transition group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
              <Star className="h-5 w-5" fill="currentColor" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 font-heading text-base font-semibold text-gray-900">Real Reviews</h3>
            <p className="mt-1.5 text-xs text-gray-600">
              Only residents who've stayed 30+ days can leave reviews.
            </p>
          </div>

          {/* Feature 4: Fair Pricing */}
          <div className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-6 transition hover:border-pink-200 hover:bg-pink-50/40 hover:shadow-lg">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-pink-100 text-pink-700 transition group-hover:scale-110 group-hover:bg-pink-600 group-hover:text-white">
              <IndianRupee className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 font-heading text-base font-semibold text-gray-900">Fair Pricing</h3>
            <p className="mt-1.5 text-xs text-gray-600">
              No hidden fees. No brokerage. Lock rent for up to 12 months.
            </p>
          </div>

          {/* Feature 5: 24/7 Support */}
          <div className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-6 transition hover:border-purple-200 hover:bg-purple-50/40 hover:shadow-lg">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-700 transition group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white">
              <Clock className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 font-heading text-base font-semibold text-gray-900">24/7 Support</h3>
            <p className="mt-1.5 text-xs text-gray-600">
              Round-the-clock customer support for all your queries and concerns.
            </p>
          </div>

          {/* Feature 6: Community */}
          <div className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-6 transition hover:border-amber-200 hover:bg-amber-50/40 hover:shadow-lg">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white">
              <Users2 className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <h3 className="mt-3 font-heading text-base font-semibold text-gray-900">Community</h3>
            <p className="mt-1.5 text-xs text-gray-600">
              40k+ happy residents and growing community of hostel dwellers.
            </p>
          </div>
        </div>
      </section>

      {/* Popular Cities - Modern Carousel */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="mb-10">
          <div className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">Trending</div>
          <h2 className="mt-2 font-heading text-3xl font-bold text-gray-900 lg:text-4xl">Popular cities</h2>
          <p className="mt-2 text-sm text-gray-600">Find trusted PGs and mess services across India</p>
        </div>

        <CityCarousel cities={CITIES} nav={nav} safePGs={safePGs} />
      </section>

      <ConnectingCities />

      <Footer />
      <ExpertHelpWidget />
    </div>
  );
}
