"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { searchCities } from "@/lib/prayerTimes";
import { fetchCities } from "@/services/cities";

// Find me, or search for a city. prayers: from usePrayerPlace
export function PlacePicker({ prayers, onDone }) {
  const [cities, setCities] = useState([]);
  const [hasFailed, setHasFailed] = useState(false);
  const [text, setText] = useState("");
  const found = searchCities(cities, text);

  useEffect(() => {
    let isOpen = true;
    fetchCities().then(
      (list) => isOpen && setCities(list),
      () => isOpen && setHasFailed(true),
    );
    return () => {
      isOpen = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <Button
        variant="dark"
        fullWidth
        icon={<Icon name="place" />}
        isLoading={prayers.isFinding}
        onClick={async () => (await prayers.findMe()) && onDone()}
      >
        {prayers.isFinding ? "Finding you..." : "Use where I am"}
      </Button>
      <p className="text-center text-sm leading-5.5 text-muted">Your location stays on this phone. We never see it.</p>
      {prayers.problem && (
        <p role="alert" className="text-center text-sm text-error">
          {prayers.problem}
        </p>
      )}
      <TextField
        label="Or search for your city"
        type="search"
        placeholder="Ilorin, London, Jakarta..."
        autoComplete="off"
        value={text}
        error={hasFailed ? "The cities didn't load. Check your internet." : undefined}
        onChange={(event) => setText(event.target.value)}
      />
      {text.trim() && cities.length > 0 && found.length === 0 && (
        <p className="text-center text-sm">No city found. Try the nearest big town.</p>
      )}
      <ul className="max-h-72 overflow-y-auto empty:hidden">
        {found.map((city) => (
          <li key={city.id}>
            <button
              type="button"
              onClick={() => {
                prayers.choose(city);
                onDone();
              }}
              className="flex min-h-13 w-full items-center gap-3 border-b border-line/20 px-1 text-left focus-visible:outline-3 focus-visible:outline-star"
            >
              <Icon name="place" className="size-5 shrink-0 text-leaf-dark" />
              <span className="min-w-0 flex-1 truncate">
                <strong className="font-medium">{city.name}</strong>
                <span className="text-sm text-muted">
                  {[city.region, city.countryName].filter(Boolean).map((name) => ` · ${name}`)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
