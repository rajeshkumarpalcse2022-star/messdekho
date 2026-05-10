import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Search } from "lucide-react";
import { LocationInput } from "@/components/search/LocationInput";
import { DatePicker } from "@/components/search/DatePicker";
import { GuestSelector } from "@/components/search/GuestSelector";

/**
 * SearchBar
 * -----------------------------------------------------------
 * Composed, OYO-style horizontal search bar. Sections:
 *   Location  |  Stay dates  |  Rooms & Guests  |  [Search]
 * Highlights the active section (the one most recently focused).
 * Stacks vertically on small screens for mobile usability.
 *
 * On submit:
 *   1. Builds a query string with all collected values.
 *   2. Navigates to `/search?...` (which renders the PG Listing page).
 *   3. Also console.logs the full payload for debugging.
 */
export const SearchBar = () => {
  const nav = useNavigate();
  const [location, setLocation] = useState("");
  const [{ checkIn, checkOut }, setDates] = useState({ checkIn: null, checkOut: null });
  const [{ rooms, guests }, setRG] = useState({ rooms: 1, guests: 1 });
  const [active, setActive] = useState(null); // 'loc' | 'date' | 'guest'

  const focusCls = (key) => (active === key ? "bg-emerald-50/60" : "hover:bg-gray-50/80");

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      location: location.trim(),
      checkIn: checkIn ? format(checkIn, "yyyy-MM-dd") : null,
      checkOut: checkOut ? format(checkOut, "yyyy-MM-dd") : null,
      rooms,
      guests,
    };
    // eslint-disable-next-line no-console
    console.log("[MessDekho] Search payload →", payload);

    const q = new URLSearchParams();
    if (payload.location) q.set("q", payload.location);
    if (payload.checkIn) q.set("checkIn", payload.checkIn);
    if (payload.checkOut) q.set("checkOut", payload.checkOut);
    q.set("rooms", String(rooms));
    q.set("guests", String(guests));
    nav(`/search?${q.toString()}`);
  };

  return (
    <form
      onSubmit={submit}
      className="w-full overflow-visible rounded-2xl bg-white p-2 shadow-[0_30px_60px_rgba(4,120,87,0.25)]"
      data-testid="search-bar"
    >
      <div className="flex flex-col divide-y divide-gray-200 lg:flex-row lg:items-stretch lg:divide-x lg:divide-y-0">
        {/* 1. Location + Near me */}
        <div
          className={`flex flex-1 rounded-xl transition ${focusCls("loc")}`}
          onFocus={() => setActive("loc")}
          onClick={() => setActive("loc")}
        >
          <LocationInput
            value={location}
            onChange={setLocation}
            onFocusSection={() => setActive("loc")}
          />
        </div>

        {/* 2. Dates */}
        <div
          className={`lg:w-[240px] rounded-xl transition ${focusCls("date")}`}
          onClick={() => setActive("date")}
        >
          <DatePicker
            checkIn={checkIn}
            checkOut={checkOut}
            onChange={setDates}
            onFocusSection={() => setActive("date")}
          />
        </div>

        {/* 3. Guests */}
        <div
          className={`lg:w-[230px] rounded-xl transition ${focusCls("guest")}`}
          onClick={() => setActive("guest")}
        >
          <GuestSelector
            rooms={rooms}
            guests={guests}
            onChange={setRG}
            onFocusSection={() => setActive("guest")}
          />
        </div>

        {/* 4. Search */}
        <div className="flex items-stretch p-1 lg:p-0">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 lg:rounded-r-xl lg:rounded-l-none"
            data-testid="search-bar-submit"
          >
            <Search className="h-4 w-4" /> Search
          </button>
        </div>
      </div>
    </form>
  );
};
