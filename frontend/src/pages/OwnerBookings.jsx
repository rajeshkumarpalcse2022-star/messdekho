import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/DashboardLayout";
import { dataStore, useAuth } from "@/context/AuthContext";
import { CalendarCheck, Check, LayoutDashboard, Plus, X } from "lucide-react";

const MENU = [
  { to: "/owner", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/owner/add", label: "Add PG", icon: Plus },
  { to: "/owner/bookings", label: "Bookings", icon: CalendarCheck },
];

export default function OwnerBookings() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);

  const { bookings, pgMap } = useMemo(() => {
    const pgs = dataStore.getPGs().filter((p) => p.ownerId === user.id || p.ownerId === "owner-1");
    const ids = new Set(pgs.map((p) => p.id));
    const pgMap = Object.fromEntries(pgs.map((p) => [p.id, p]));
    return { bookings: dataStore.getBookings().filter((b) => ids.has(b.pgId)), pgMap };
  }, [user, tick]);

  const update = (id, status) => {
    dataStore.updateBooking(id, { status });
    setTick((t) => t + 1);
    toast.success(`Booking ${status}`);
  };

  return (
    <DashboardLayout
      title="Incoming bookings"
      subtitle="Review and respond to booking requests from residents."
      menu={MENU}
      testId="owner-bookings-page"
    >
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-soft">
        <table className="w-full text-sm" data-testid="owner-bookings-table">
          <thead className="bg-gray-50 text-xs uppercase tracking-widest text-gray-500">
            <tr>
              <th className="px-4 py-3 text-left">Resident</th>
              <th className="px-4 py-3 text-left">PG</th>
              <th className="px-4 py-3 text-left">Move-in</th>
              <th className="px-4 py-3 text-left">Duration</th>
              <th className="px-4 py-3 text-left">Rent</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.length === 0 ? (
              <tr><td colSpan={7} className="p-10 text-center text-gray-500">No booking requests yet.</td></tr>
            ) : (
              bookings.map((b) => {
                const pg = pgMap[b.pgId];
                return (
                  <tr key={b.id} className="hover:bg-gray-50" data-testid={`owner-booking-${b.id}`}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">{b.userName}</div>
                      <div className="text-xs text-gray-500">{b.userEmail}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{pg?.title}</td>
                    <td className="px-4 py-3 text-gray-600">{b.checkIn}</td>
                    <td className="px-4 py-3 text-gray-600">{b.duration}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">₹{b.amount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        b.status === "confirmed" ? "bg-emerald-50 text-emerald-700" :
                        b.status === "pending" ? "bg-orange-50 text-orange-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {b.status === "pending" ? (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => update(b.id, "confirmed")} className="flex items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800" data-testid={`approve-${b.id}`}>
                            <Check className="h-3 w-3" /> Approve
                          </button>
                          <button onClick={() => update(b.id, "cancelled")} className="flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100" data-testid={`reject-${b.id}`}>
                            <X className="h-3 w-3" /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
