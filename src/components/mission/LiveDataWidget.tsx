import { useState } from 'react';
import { CloudSun, RefreshCw, KeyRound, Send, Database } from 'lucide-react';

const MONID_KEY_STORAGE = 'monid-api-key';

interface WeatherState {
  status: 'idle' | 'loading' | 'ok' | 'error';
  temperature?: number;
  windSpeed?: number;
  code?: number;
  fetchedAt?: string;
  error?: string;
}

const WEATHER_CODES: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Violent showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm, hail',
  99: 'Thunderstorm, hail',
};

function cityCoords(city: string): { lat: number; lon: number } | null {
  const q = city.trim().toLowerCase();
  const table: Record<string, { lat: number; lon: number }> = {
    'san francisco': { lat: 37.77, lon: -122.42 },
    'new york': { lat: 40.71, lon: -74.01 },
    tokyo: { lat: 35.68, lon: 139.69 },
    london: { lat: 51.51, lon: -0.13 },
    berlin: { lat: 52.52, lon: 13.4 },
    paris: { lat: 48.86, lon: 2.35 },
    sydney: { lat: -33.87, lon: 151.21 },
    'sao paulo': { lat: -23.55, lon: -46.63 },
    nairobi: { lat: -1.29, lon: 36.82 },
    delhi: { lat: 28.61, lon: 77.21 },
  };
  return table[q] ?? null;
}

export function LiveDataWidget({ city }: { city: string }) {
  const [weather, setWeather] = useState<WeatherState>({ status: 'idle' });
  const [monidKey, setMonidKey] = useState<string>(() => localStorage.getItem(MONID_KEY_STORAGE) ?? '');
  const [monidQuery, setMonidQuery] = useState('');
  const [monidResult, setMonidResult] = useState<string | null>(null);
  const [monidBusy, setMonidBusy] = useState(false);

  const loadWeather = async () => {
    const coords = cityCoords(city);
    if (!coords) {
      setWeather({ status: 'error', error: `No coordinates for "${city}". Try San Francisco, New York, Tokyo, London, Berlin, Paris, Sydney, Sao Paulo, Nairobi or Delhi.` });
      return;
    }
    setWeather({ status: 'loading' });
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,wind_speed_10m,weather_code`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);
      const data = (await res.json()) as { current?: { temperature_2m?: number; wind_speed_10m?: number; weather_code?: number } };
      if (!data.current) throw new Error('Unexpected Open-Meteo response shape');
      setWeather({
        status: 'ok',
        temperature: data.current.temperature_2m,
        windSpeed: data.current.wind_speed_10m,
        code: data.current.weather_code,
        fetchedAt: new Date().toLocaleTimeString(),
      });
    } catch (e) {
      setWeather({ status: 'error', error: e instanceof Error ? e.message : 'Weather fetch failed' });
    }
  };

  const runMonid = async () => {
    if (!monidKey.trim() || !monidQuery.trim()) {
      setMonidResult('Error: paste your Monid API key and enter a query first.');
      return;
    }
    setMonidBusy(true);
    setMonidResult(null);
    try {
      const res = await fetch('https://api.monid.ai/v1/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${monidKey.trim()}` },
        body: JSON.stringify({ query: monidQuery.trim() }),
      });
      const text = await res.text();
      let pretty: string;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        pretty = text;
      }
      setMonidResult(`HTTP ${res.status} ${res.statusText}\n\n${pretty}`);
    } catch (e) {
      setMonidResult(`Network error: ${e instanceof Error ? e.message : 'request failed'}`);
    } finally {
      setMonidBusy(false);
    }
  };

  return (
    <div className="grid gap-4" data-testid="live-data">
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CloudSun className="h-4 w-4 text-burn-500" />
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">Live weather — {city}</h3>
          </div>
          <button
            onClick={loadWeather}
            disabled={weather.status === 'loading'}
            className="flex items-center gap-1.5 rounded-md border border-neutral-700 px-2.5 py-1 text-xs text-neutral-300 transition hover:border-burn-500 hover:text-burn-400 disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${weather.status === 'loading' ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
        {weather.status === 'idle' && <p className="mt-3 text-sm text-neutral-500">Press refresh to fetch the current conditions via Open-Meteo.</p>}
        {weather.status === 'loading' && <p className="mt-3 font-mono text-sm text-neutral-500">Fetching…</p>}
        {weather.status === 'error' && <p className="mt-3 text-sm text-status-error">{weather.error}</p>}
        {weather.status === 'ok' && (
          <div className="mt-3 flex items-end gap-6 font-mono">
            <div>
              <div className="text-3xl font-bold tabular-nums text-neutral-100">{weather.temperature}°C</div>
              <div className="mt-1 text-xs text-neutral-500">{WEATHER_CODES[weather.code ?? -1] ?? 'Unknown'}</div>
            </div>
            <div className="text-xs text-neutral-500">
              wind {weather.windSpeed} km/h
              <br />
              fetched {weather.fetchedAt} — live data, Open-Meteo
            </div>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-dashed border-burn-800 bg-neutral-900/50 p-5" data-testid="monid">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-burn-500" />
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">Monid plug-in — bring your own key</h3>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">
          Paste your own Monid API key to query paid data sources from this dashboard. The key is stored only in this browser&apos;s localStorage, is never
          hardcoded, and calls go straight from your browser to api.monid.ai. Without a key, calls fail honestly — no sample data is shown.
        </p>
        <div className="mt-3 grid gap-2">
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-600" />
            <input
              type="password"
              value={monidKey}
              onChange={(e) => {
                setMonidKey(e.target.value);
                localStorage.setItem(MONID_KEY_STORAGE, e.target.value);
              }}
              placeholder="monid_live_… (paste your key)"
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 py-1.5 pl-9 pr-3 font-mono text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-burn-500 focus:outline-none"
              autoComplete="off"
            />
          </div>
          <div className="flex gap-2">
            <input
              value={monidQuery}
              onChange={(e) => setMonidQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runMonid()}
              placeholder="What data do you need? e.g. twitter posts about EVs"
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-burn-500 focus:outline-none"
            />
            <button
              onClick={runMonid}
              disabled={monidBusy}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-md bg-burn-600 px-3 py-1.5 text-sm font-medium text-neutral-50 transition hover:bg-burn-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {monidBusy ? 'Calling…' : 'Call Monid'}
            </button>
          </div>
        </div>
        {monidResult !== null && (
          <pre className="mt-3 max-h-48 overflow-auto rounded-md border border-neutral-800 bg-neutral-950 p-3 font-mono text-xs leading-relaxed text-neutral-300" data-testid="monid-result">
            {monidResult}
          </pre>
        )}
      </section>
    </div>
  );
}
