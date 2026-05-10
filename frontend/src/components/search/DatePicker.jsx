import { useEffect, useRef, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

/**
 * DatePicker (range)
 * -----------------------------------------------------------
 * Click to open a popover that shows two months side-by-side.
 * - First click selects the check-in date.
 * - Second click (after check-in) selects check-out (must be >= check-in).
 * - Past dates disabled.
 * - Highlights range between selected endpoints.
 */
export const DatePicker = ({ checkIn, checkOut, onChange, onFocusSection }) => {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => startOfMonth(checkIn || new Date()));
  const [phase, setPhase] = useState("in"); // in | out
  const popRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const h = (e) => popRef.current && !popRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const today = startOfDay(new Date());

  const pick = (day) => {
    if (isBefore(day, today)) return;
    if (phase === "in" || !checkIn || isBefore(day, checkIn)) {
      onChange({ checkIn: day, checkOut: null });
      setPhase("out");
    } else {
      onChange({ checkIn, checkOut: day });
      setPhase("in");
      setTimeout(() => setOpen(false), 150);
    }
  };

  const monthGrid = (monthDate) => {
    const start = startOfWeek(startOfMonth(monthDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(monthDate), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  };

  const inRange = (d) => checkIn && checkOut && isAfter(d, checkIn) && isBefore(d, checkOut);

  const label =
    checkIn && checkOut
      ? `${format(checkIn, "d MMM")} → ${format(checkOut, "d MMM")}`
      : checkIn
        ? `${format(checkIn, "d MMM")} · pick check-out`
        : "Check-in → Check-out";

  return (
    <div className="relative" ref={popRef}>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          onFocusSection?.();
        }}
        className="flex w-full items-center gap-2 px-4 py-3 text-left"
        data-testid="sb-dates-trigger"
      >
        <CalendarDays className="h-4 w-4 text-emerald-700" />
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Stay dates</div>
          <div className={`truncate text-sm font-medium ${checkIn ? "text-gray-900" : "text-gray-400"}`}>
            {label}
          </div>
        </div>
      </button>

      {open && (
        <div
          className="absolute left-1/2 top-full z-40 mt-2 w-[min(680px,92vw)] -translate-x-1/2 overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_25px_60px_rgba(4,120,87,0.18)] animate-fade-up"
          data-testid="sb-dates-popover"
        >
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCursor(addMonths(cursor, -1))}
              disabled={isBefore(startOfMonth(addMonths(cursor, -1)), startOfMonth(today))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-30"
              data-testid="sb-cal-prev"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-700">
              Select your stay
            </div>
            <button
              type="button"
              onClick={() => setCursor(addMonths(cursor, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:border-emerald-300 hover:text-emerald-700"
              data-testid="sb-cal-next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {[cursor, addMonths(cursor, 1)].map((m, mi) => (
              <div key={mi}>
                <div className="mb-3 text-center font-heading text-sm font-semibold text-gray-900">
                  {format(m, "MMMM yyyy")}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-gray-400">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                    <div key={i}>{d}</div>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-7 gap-1">
                  {monthGrid(m).map((day) => {
                    const disabled = isBefore(day, today);
                    const isStart = checkIn && isSameDay(day, checkIn);
                    const isEnd = checkOut && isSameDay(day, checkOut);
                    const isMuted = !isSameMonth(day, m);
                    const isBetween = inRange(day);
                    return (
                      <button
                        type="button"
                        key={day.toISOString()}
                        onClick={() => pick(day)}
                        disabled={disabled}
                        className={`relative h-9 rounded-lg text-xs font-medium transition ${
                          isStart || isEnd
                            ? "bg-emerald-700 text-white"
                            : isBetween
                              ? "bg-emerald-50 text-emerald-800"
                              : isMuted
                                ? "text-gray-300 hover:bg-gray-50"
                                : "text-gray-700 hover:bg-emerald-50"
                        } ${disabled ? "cursor-not-allowed text-gray-300 hover:bg-transparent" : ""}`}
                        data-testid={`sb-day-${format(day, "yyyy-MM-dd")}`}
                      >
                        {format(day, "d")}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
            <span>
              {checkIn && checkOut
                ? `${Math.round((checkOut - checkIn) / 86400000)} night(s)`
                : "Select a date range"}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onChange({ checkIn: null, checkOut: null })}
                className="rounded-full border border-gray-200 px-3 py-1 font-semibold text-gray-600 hover:border-emerald-300"
                data-testid="sb-cal-clear"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full bg-gray-900 px-3 py-1 font-semibold text-white hover:bg-gray-800"
                data-testid="sb-cal-done"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
