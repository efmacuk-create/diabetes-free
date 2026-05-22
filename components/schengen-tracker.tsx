"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Plane,
  Globe2,
  Clock3,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

interface Trip {
  country: string;
  entry: string;
  exit: string;
}

export default function SchengenTracker() {
  const STORAGE_KEY = "schengen90_trips";
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [form, setForm] = useState({
    country: "",
    entry: "",
    exit: "",
  });

  // Load trips from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setTrips(JSON.parse(saved));
    } else {
      // Default trips
      setTrips([
        {
          country: "Switzerland (Zurich)",
          entry: "2026-01-10",
          exit: "2026-01-22",
        },
        {
          country: "Switzerland (Zurich)",
          entry: "2026-03-05",
          exit: "2026-03-20",
        },
      ]);
    }
    setIsLoaded(true);
  }, []);

  // Save trips to localStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
    }
  }, [trips, isLoaded]);

  const addTrip = () => {
    if (!form.country || !form.entry || !form.exit) return;

    setTrips([
      ...trips,
      {
        country: form.country,
        entry: form.entry,
        exit: form.exit,
      },
    ]);

    setForm({ country: "", entry: "", exit: "" });
  };

  const removeTrip = (index: number) => {
    setTrips(trips.filter((_, i) => i !== index));
  };

  const calculateRollingDays = (tripData: Trip[]) => {
    const today = new Date();
    const rollingStart = new Date(today);
    rollingStart.setDate(today.getDate() - 179);

    let days = 0;

    tripData.forEach((trip) => {
      const entry = new Date(trip.entry);
      const exit = new Date(trip.exit);

      const start = entry < rollingStart ? rollingStart : entry;
      const end = exit > today ? today : exit;

      if (start <= end) {
        const diff =
          Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) +
          1;
        days += diff;
      }
    });

    return days;
  };

  const totalDays = useMemo(() => {
    return calculateRollingDays(trips);
  }, [trips]);

  const nextResetDate = useMemo(() => {
    if (trips.length === 0) return null;

    const sortedTrips = [...trips].sort(
      (a, b) => new Date(a.entry).getTime() - new Date(b.entry).getTime()
    );

    const earliestTrip = sortedTrips[0];
    const earliestEntry = new Date(earliestTrip.entry);

    earliestEntry.setDate(earliestEntry.getDate() + 180);

    return earliestEntry.toLocaleDateString();
  }, [trips]);

  const remainingDays = 90 - totalDays;
  const usagePercent = Math.min((totalDays / 90) * 100, 100);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-100 flex items-center justify-center">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-indigo-100 text-slate-700">
      {/* Header */}
      <header className="sticky top-0 z-20 backdrop-blur-xl bg-white/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500 text-white flex items-center justify-center shadow-lg">
              <Plane className="w-6 h-6" />
            </div>

            <div>
              <h1 className="text-2xl font-black text-slate-800">
                {"Cathy's Zurich Journeys"}
              </h1>
              <p className="text-sm text-slate-500">
                Personal Zurich travel and Schengen tracker
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
            <a
              href="#tracker"
              className="hover:text-indigo-500 transition-colors"
            >
              Tracker
            </a>
            <a
              href="#calculator"
              className="hover:text-indigo-500 transition-colors"
            >
              Calculator
            </a>
            <a href="#rules" className="hover:text-indigo-500 transition-colors">
              Rules
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 font-medium mb-6">
            <Globe2 className="w-4 h-4" />
            Schengen 90/180 Day Rule Assistant
          </div>

          <h2 className="text-5xl lg:text-7xl font-black text-slate-900 leading-tight">
            Master Your
            <span className="block text-indigo-500">Zurich Stay Timeline</span>
          </h2>

          <p className="mt-8 text-lg text-slate-600 leading-relaxed max-w-xl">
            Built for travellers, remote workers, and frequent visitors staying
            in Zurich and Switzerland. Track Schengen days, monitor your
            remaining allowance, and plan future trips with confidence.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="#tracker"
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-8 py-4 rounded-2xl shadow-xl font-semibold transition-transform hover:scale-105"
            >
              Start Tracking
            </a>

            <a
              href="#rules"
              className="bg-white border border-slate-200 hover:border-indigo-300 px-8 py-4 rounded-2xl shadow-lg font-semibold transition-transform hover:scale-105"
            >
              Learn More
            </a>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-6 max-w-lg">
            <div>
              <p className="text-3xl font-black text-slate-900">90</p>
              <p className="text-sm text-slate-500">Allowed days</p>
            </div>

            <div>
              <p className="text-3xl font-black text-slate-900">180</p>
              <p className="text-sm text-slate-500">Rolling period</p>
            </div>

            <div>
              <p className="text-3xl font-black text-slate-900">26</p>
              <p className="text-sm text-slate-500">Schengen countries</p>
            </div>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Remaining Days</p>
                <h3 className="text-5xl font-black text-indigo-500">
                  {remainingDays}
                </h3>
              </div>

              <div className="w-24 h-24 rounded-full border-8 border-indigo-100 flex items-center justify-center text-xl font-black text-indigo-500">
                {Math.round(usagePercent)}%
              </div>
            </div>

            <div className="mt-8">
              <div className="flex justify-between text-sm mb-2">
                <span>Used Days</span>
                <span>{totalDays} / 90</span>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-400 to-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-8 space-y-4 max-h-80 overflow-y-auto">
            {trips.map((trip, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-slate-50 rounded-2xl p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                    <Plane className="w-5 h-5" />
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-800">{trip.country}</h4>
                    <p className="text-sm text-slate-500">
                      {trip.entry} → {trip.exit}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => removeTrip(index)}
                  className="text-sm text-rose-500 hover:text-rose-700 font-medium"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tracker */}
      <section id="tracker" className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Add Trip */}
          <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-indigo-500" />
              <h3 className="text-2xl font-black text-slate-900">
                Add Travel Dates
              </h3>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Country
                </label>
                <input
                  type="text"
                  placeholder="Switzerland (Zurich)"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-4 outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Entry Date
                  </label>
                  <input
                    type="date"
                    value={form.entry}
                    onChange={(e) => setForm({ ...form, entry: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-4 outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Exit Date
                  </label>
                  <input
                    type="date"
                    value={form.exit}
                    onChange={(e) => setForm({ ...form, exit: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-4 outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
              </div>

              <button
                onClick={addTrip}
                className="w-full bg-indigo-500 hover:bg-indigo-600 text-white rounded-2xl py-4 font-bold shadow-lg transition-all hover:scale-[1.01]"
              >
                Add Trip
              </button>
            </div>
          </div>

          {/* Status */}
          <div
            id="calculator"
            className="bg-gradient-to-br from-indigo-500 to-blue-500 rounded-[2rem] p-8 text-white shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <Clock3 className="w-6 h-6" />
              <h3 className="text-2xl font-black">Travel Status</h3>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-white/70">Days Used</p>
                  <h4 className="text-5xl font-black mt-2">{totalDays}</h4>
                </div>

                <div>
                  <p className="text-white/70">Remaining</p>
                  <h4 className="text-5xl font-black mt-2">{remainingDays}</h4>
                </div>
              </div>

              <div className="mt-8 w-full bg-white/20 rounded-full h-5 overflow-hidden">
                <div
                  className="bg-white h-full rounded-full transition-all duration-500"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>

              <div className="mt-8 space-y-4">
                <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                  <p className="text-white/70 text-sm">Rolling Window Reset</p>
                  <p className="text-2xl font-black mt-2">
                    {nextResetDate || "No trips yet"}
                  </p>
                  <p className="text-sm text-white/70 mt-1">
                    Oldest counted Schengen days expire on this date.
                  </p>
                </div>
                {remainingDays > 20 ? (
                  <div className="flex items-start gap-3 bg-emerald-400/20 border border-emerald-300/30 rounded-2xl p-4">
                    <ShieldCheck className="w-5 h-5 mt-0.5" />
                    <div>
                      <p className="font-bold">{"You're within the limit"}</p>
                      <p className="text-sm text-white/80">
                        You still have enough days remaining.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 bg-amber-400/20 border border-amber-300/30 rounded-2xl p-4">
                    <AlertTriangle className="w-5 h-5 mt-0.5" />
                    <div>
                      <p className="font-bold">Warning</p>
                      <p className="text-sm text-white/80">
                        {"You're approaching the 90-day limit."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rules */}
      <section id="rules" className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h3 className="text-5xl font-black text-slate-900">
            Zurich Travel Planning
          </h3>
          <p className="mt-4 text-lg text-slate-600 max-w-3xl mx-auto">
            Perfect for visitors staying in Zurich for business, tourism, family
            visits, or long-term travel planning under Schengen rules.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100 hover:-translate-y-2 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mb-6">
              <Plane className="w-7 h-7 text-indigo-600" />
            </div>
            <h4 className="text-2xl font-black text-slate-900 mb-4">
              Track Zurich Arrivals
            </h4>
            <p className="text-slate-600 leading-relaxed">
              Add each trip to automatically calculate total Schengen days.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100 hover:-translate-y-2 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mb-6">
              <Calendar className="w-7 h-7 text-indigo-600" />
            </div>
            <h4 className="text-2xl font-black text-slate-900 mb-4">
              Rolling 180-Day Window
            </h4>
            <p className="text-slate-600 leading-relaxed">
              The app monitors your travel history dynamically across all trips.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100 hover:-translate-y-2 transition-all">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center mb-6">
              <AlertTriangle className="w-7 h-7 text-indigo-600" />
            </div>
            <h4 className="text-2xl font-black text-slate-900 mb-4">
              Stay Zurich-Compliant
            </h4>
            <p className="text-slate-600 leading-relaxed">
              Get warnings before you exceed the allowed stay duration.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-10 text-center text-slate-500 text-sm">
        {"© 2026 Cathy's Zurich Journeys • Personal Zurich and Schengen travel companion."}
      </footer>
    </div>
  );
}
