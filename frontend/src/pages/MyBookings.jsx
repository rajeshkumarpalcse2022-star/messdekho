import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { dataStore, useAuth } from "@/context/AuthContext";
import { Calendar, MapPin } from "lucide-react";

const STATUS_STYLES = {
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-orange-50 text-orange-700 border-orange-200",
  cancelled: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function MyBookings() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  const bookings = useMemo(
    () => dataStore.getBookings().filter((b) => b.userId === user.id),
    [user, tick]
  );
  const pgs = dataStore.getPGs();

  const cancel = (id) => {
    dataStore.updateBooking(id, { status: "cancelled" });
    setTick((t) => t + 1);
    toast.success("Booking cancelled");
  };

  return (
    <div className="bg-[#F9FAFB]">
      <Navbar />
      <section className="mx-auto max-w-5xl px-5 py-12 lg:px-8 lg:py-16" data-testid="my-bookings-page">
        <div className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-700">My Stays</div>
        <h1 className="mt-2 font-heading text-3xl font-bold text-gray-900 lg:text-4xl">Your bookings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your confirmed & upcoming PG reservations.</p>

        {bookings.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white p-14 text-center" data-testid="no-bookings">
            <div className="text-4xl">🗂️</div>
            <div className="mt-3 font-heading text-xl font-semibold">No bookings yet</div>
            <p className="mt-2 max-w-sm text-sm text-gray-500">Discover hand-picked PGs near you and book with zero brokerage.</p>
            <Link to="/listings" className="mt-5 rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white">Browse PGs</Link>
          </div>
        ) : (
          <div className="mt-10 space-y-4" data-testid="bookings-list">
            {bookings.map((b) => {
              const pg = pgs.find((p) => p.id === b.pgId);
              if (!pg) return null;
              return (
                <div key={b.id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-soft md:flex" data-testid={`booking-row-${b.id}`}>
                  <img src={pg.images[0]} alt={pg.title} className="h-48 w-full object-cover md:h-auto md:w-64" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] uppercase tracking-widest text-gray-400">Booking #{b.id}</div>
                        <Link to={`/pg/${pg.id}`} className="font-heading text-lg font-semibold text-gray-900 hover:text-emerald-700">{pg.title}</Link>
                        <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                          <MapPin className="h-3.5 w-3.5" /> {pg.location}
                        </div>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider ${STATUS_STYLES[b.status]}`}
                        data-testid={`booking-status-${b.id}`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <div className="mt-4 grid gap-3 text-sm text-gray-700 sm:grid-cols-3">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-400"><Calendar className="h-3.5 w-3.5" /> Move-in</div>
                        <div className="mt-0.5 font-semibold">{b.checkIn}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-400">Duration</div>
                        <div className="mt-0.5 font-semibold">{b.duration}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-400">Monthly rent</div>
                        <div className="mt-0.5 font-semibold">₹{b.amount.toLocaleString("en-IN")}</div>
                      </div>
                    </div>
                    {b.status !== "cancelled" && (
                      <div className="mt-5 flex gap-3">
                        <Link to={`/pg/${pg.id}`} className="rounded-full border border-gray-200 px-4 py-1.5 text-xs font-semibold text-gray-700 hover:border-emerald-300 hover:text-emerald-700">
                          View PG
                        </Link>
                        <button
                          onClick={() => cancel(b.id)}
                          className="rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                          data-testid={`cancel-booking-${b.id}`}
                        >
                          Cancel booking
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}
