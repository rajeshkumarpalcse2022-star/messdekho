import { Link } from "react-router-dom";
import { MapPin, Star } from "lucide-react";

export const PGCard = ({ pg, index = 0 }) => {
  return (
    <Link
      to={`/pg/${pg.id}`}
      className="group card-hover block overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-soft"
      style={{ animationDelay: `${index * 60}ms` }}
      data-testid={`pg-card-${pg.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={pg.images?.[0]}
          alt={pg.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-700 backdrop-blur">
          {pg.type}
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white">
          <Star className="h-3 w-3 fill-white" /> {pg.rating}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-lg font-semibold text-gray-900 line-clamp-1">
            {pg.title}
          </h3>
        </div>
        <div className="mt-1.5 flex items-center gap-1 text-sm text-gray-500">
          <MapPin className="h-3.5 w-3.5" />
          <span className="line-clamp-1">{pg.location}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pg.facilities.slice(0, 3).map((f) => (
            <span
              key={f}
              className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
            >
              {f}
            </span>
          ))}
          {pg.facilities.length > 3 && (
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-600">
              +{pg.facilities.length - 3}
            </span>
          )}
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className="text-xs text-gray-400">Starts at</div>
            <div className="font-heading text-xl font-bold text-gray-900">
              ₹{pg.price.toLocaleString("en-IN")}
              <span className="ml-1 text-xs font-medium text-gray-500">/mo</span>
            </div>
          </div>
          <span className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 transition group-hover:bg-emerald-700 group-hover:text-white group-hover:border-emerald-700">
            View details
          </span>
        </div>
      </div>
    </Link>
  );
};
