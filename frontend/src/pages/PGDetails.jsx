import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ExpertHelpWidget } from "@/components/ExpertHelpWidget";
import { dataStore, useAuth } from "@/context/AuthContext";
import { bookPG } from "@/api/booking";
import { getToken } from "@/utils/token";
import { Calendar, Check, MapPin, Soup, Star, Wifi, Wind } from "lucide-react";

const FACILITY_ICONS = {
  "Wi-Fi": Wifi,
  AC: Wind,
  Meals: Soup,
};

export default function PGDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const pg = useMemo(() => dataStore.getPGs().find((p) => p.id === id), [id]);
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState("overview");
  const [checkIn, setCheckIn] = useState(() => new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10));
  const [duration, setDuration] = useState("6 months");
  const [bookingLoading, setBookingLoading] = useState(false);

  if (!pg) {
    return (
      <div>
        <Navbar />
        <div className="mx-auto max-w-7xl px-5 py-24 text-center">
          <h2 className="font-heading text-2xl font-bold">PG not found</h2>
          <button onClick={() => nav("/listings")} className="mt-6 rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white">
            Back to listings
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const handleBook = async () => {
    if (!user) {
      nav(`/auth?redirect=/pg/${id}`);
      return;
    }

    const token = getToken();
    if (!token) {
      toast.error("You must be logged in to book a PG");
      nav(`/auth?redirect=/pg/${id}`);
      return;
    }

    if (user.role !== "user") {
      toast.error("Only user accounts can book a PG.");
      return;
    }

    setBookingLoading(true);
    try {
      const response = await bookPG(pg.id);
      toast.success("Booking request sent! Owner will confirm shortly.");
      setTimeout(() => nav("/my-bookings"), 700);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Failed to create booking. Please try again.";
      toast.error(message);
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="bg-[#F9FAFB]">
      <Navbar />
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8" data-testid={`pg-details-${pg.id}`}>
        <button onClick={() => nav(-1)} className="text-sm font-semibold text-gray-500 hover:text-emerald-700" data-testid="back-btn">
          ← Back
        </button>

        {/* Gallery */}
        <div className="mt-4 grid gap-3 md:grid-cols-4 md:grid-rows-2">
          <div className="relative overflow-hidden rounded-2xl md:col-span-2 md:row-span-2">
            <img src={pg.images[active]} alt={pg.title} className="h-64 w-full object-cover md:h-full" data-testid="gallery-main" />
          </div>
          {pg.images.slice(0, 4).map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative overflow-hidden rounded-2xl ${active === i ? "ring-2 ring-emerald-700 ring-offset-2" : ""}`}
              data-testid={`gallery-thumb-${i}`}
            >
              <img src={img} alt="" className="h-32 w-full object-cover md:h-full" />
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">{pg.type}</span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-700">{pg.sharing}</span>
                </div>
                <h1 className="mt-3 font-heading text-3xl font-bold text-gray-900 lg:text-4xl" data-testid="pg-title">{pg.title}</h1>
                <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="h-4 w-4 text-emerald-700" /> {pg.location}
                </div>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-gray-800">
                <Star className="h-4 w-4 fill-orange-400 text-orange-400" /> {pg.rating} <span className="text-gray-400">({pg.reviews})</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-8 flex gap-6 border-b border-gray-200" data-testid="details-tabs">
              {[
                ["overview", "Overview"],
                ["amenities", "Amenities"],
                ["mess", "Mess Menu"],
                ["reviews", "Reviews"],
              ].map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`-mb-px border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                    tab === k ? "border-emerald-700 text-emerald-700" : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
                  data-testid={`tab-${k}`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="mt-6">
              {tab === "overview" && (
                <div className="space-y-5">
                  <p className="text-gray-700 leading-relaxed">{pg.description}</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-gray-100 bg-white p-5">
                      <div className="text-xs uppercase tracking-widest text-gray-400">Hosted by</div>
                      <div className="mt-1 font-heading text-lg font-semibold">{pg.ownerName}</div>
                      <div className="mt-1 text-sm text-gray-500">Verified owner · 4+ years on Mess Dekho</div>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-white p-5">
                      <div className="text-xs uppercase tracking-widest text-gray-400">House rules</div>
                      <ul className="mt-2 space-y-1.5 text-sm text-gray-700">
                        <li>• No smoking indoors</li>
                        <li>• Guests allowed in common area till 9pm</li>
                        <li>• Quiet hours after 11pm</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
              {tab === "amenities" && (
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                  {pg.facilities.map((f) => {
                    const Icon = FACILITY_ICONS[f] || Check;
                    return (
                      <div key={f} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-medium text-gray-800">{f}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              {tab === "mess" && (
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
                  <table className="w-full text-sm">
                    <thead className="bg-emerald-50 text-emerald-800">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold">Meal</th>
                        <th className="px-4 py-3 text-left font-semibold">Monday</th>
                        <th className="px-4 py-3 text-left font-semibold">Wednesday</th>
                        <th className="px-4 py-3 text-left font-semibold">Sunday</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {[
                        ["Breakfast", "Poha & Chai", "Idli, Sambhar", "Chole Bhature"],
                        ["Lunch", "Dal, Roti, Sabzi", "Rajma Chawal", "Biryani, Raita"],
                        ["Dinner", "Paneer Curry, Roti", "Khichdi", "Pav Bhaji"],
                      ].map((row) => (
                        <tr key={row[0]}>
                          {row.map((c, i) => (
                            <td key={i} className={`px-4 py-3 ${i === 0 ? "font-semibold text-gray-800" : "text-gray-600"}`}>{c}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {tab === "reviews" && (
                <div className="space-y-4">
                  {[
                    { name: "Ramesh T.", rating: 5, text: "Food is incredible. Feels like home." },
                    { name: "Sneha K.", rating: 4, text: "Wi-Fi is very fast. Room is clean." },
                    { name: "Aditya M.", rating: 5, text: "Owner is super friendly and flexible." },
                  ].map((r, i) => (
                    <div key={i} className="rounded-2xl border border-gray-100 bg-white p-5">
                      <div className="flex items-center justify-between">
                        <div className="font-heading font-semibold">{r.name}</div>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: r.rating }).map((_, j) => (
                            <Star key={j} className="h-4 w-4 fill-orange-400 text-orange-400" />
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-sm text-gray-600">{r.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Booking card */}
          <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-soft lg:sticky lg:top-24" data-testid="booking-card">
            <div className="flex items-end gap-2">
              <span className="font-heading text-3xl font-bold text-gray-900">₹{pg.price.toLocaleString("en-IN")}</span>
              <span className="pb-1 text-sm text-gray-500">/ month</span>
            </div>
            <div className="mt-4 space-y-3">
              <label className="block">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gray-500">
                  <Calendar className="h-3.5 w-3.5" /> Move-in
                </div>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40"
                  data-testid="booking-checkin"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-semibold uppercase tracking-widest text-gray-500">Duration</div>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40"
                  data-testid="booking-duration"
                >
                  <option>3 months</option>
                  <option>6 months</option>
                  <option>12 months</option>
                </select>
              </label>
            </div>
            <div className="mt-5 space-y-1.5 border-t border-dashed border-gray-200 pt-4 text-sm">
              <div className="flex justify-between text-gray-600"><span>Monthly rent</span><span>₹{pg.price.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between text-gray-600"><span>Refundable deposit</span><span>₹{(pg.price * 2).toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between text-gray-600"><span>Brokerage</span><span className="text-emerald-700 font-semibold">₹0</span></div>
            </div>
            <button
              onClick={handleBook}
              disabled={bookingLoading}
              className="mt-6 w-full rounded-full bg-emerald-700 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
              data-testid="book-now-btn"
            >
              {bookingLoading ? "Processing..." : user ? "Request to book" : "Login to book"}
            </button>
            <p className="mt-3 text-center text-[11px] text-gray-400">You won't be charged yet</p>
          </aside>
        </div>
      </section>
      <Footer />
      <ExpertHelpWidget />
    </div>
  );
}
