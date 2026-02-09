"use client";

import { useState } from "react";

type Format = {
  itag: string;
  quality: string;
  filesize?: number | null;
  ext: string;
  type: "combined" | "video";
};

export default function Home() {
  const [url, setUrl] = useState("");
  const [formats, setFormats] = useState<Format[]>([]);
  const [selectedFormat, setSelectedFormat] = useState("");
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  // ----------------- Handlers -----------------
  const handleCheck = async () => {
    if (!url) return;

    setChecking(true);
    setError("");
    setFormats([]);
    setSelectedFormat("");

    try {
      const res = await fetch(`${BACKEND_URL}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!res.ok) throw new Error("Failed to fetch video info");

      const data = await res.json();

      const mergedFormats: Format[] = [
        ...(data.combined || []).map((f: any) => ({
          ...f,
          type: "combined",
        })),
        ...(data.videoOnly || []).map((f: any) => ({
          ...f,
          type: "video",
        })),
      ];

      setFormats(mergedFormats);
    } catch (err: any) {
      setError(err.message || "Error fetching video info");
    } finally {
      setChecking(false);
    }
  };

  const handleDownload = async () => {
    if (!selectedFormat) return;

    setDownloading(true);
    setError("");

    try {
      const res = await fetch(`${BACKEND_URL}/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, itag: selectedFormat }),
      });

      if (!res.ok) throw new Error("Download failed");

      const data = await res.json();
      window.location.href = `${BACKEND_URL}${data.download_url}`;
    } catch (err: any) {
      setError(err.message || "Download failed");
    } finally {
      setDownloading(false);
    }
  };

  const handleReset = () => {
    setUrl("");
    setFormats([]);
    setSelectedFormat("");
    setError("");
  };

  // ----------------- Loader -----------------
  const Loader = () => (
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
      <span className="font-semibold">Processing...</span>
    </div>
  );

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 bg-black text-zinc-100 px-4">

      {/* Title */}
      <div className="bg-white text-black font-extrabold text-5xl px-6 py-4 rounded-xl shadow-md">
        Video Downloader
      </div>

      <p className="text-zinc-400 font-mono text-center max-w-md">
        Download Facebook Videos & Reels
      </p>
      <p className="text-zinc-400 font-mono text-center max-w-md">
        Developed by FHS...
      </p>

      {/* URL Input */}
      <input
        type="text"
        placeholder="Paste video URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="w-full max-w-md px-4 py-2 rounded-md bg-zinc-900 border border-zinc-700 text-white focus:ring-2 focus:ring-white"
      />

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={handleCheck}
          disabled={checking}
          className="bg-white text-black px-6 py-2 rounded-md hover:bg-zinc-200 disabled:opacity-50 flex items-center justify-center"
        >
          {checking ? <Loader /> : "Check Formats"}
        </button>

        <button
          onClick={handleReset}
          className="bg-red-600 px-6 py-2 rounded-md hover:bg-red-700"
        >
          Reset
        </button>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      {/* Format Selector */}
      {formats.length > 0 && (
        <div className="w-full max-w-md flex flex-col gap-4">
          <label className="font-semibold text-lg">
            Select Quality
          </label>

          <select
            value={selectedFormat}
            onChange={(e) => setSelectedFormat(e.target.value)}
            className="w-full px-4 py-2 rounded-md bg-zinc-900 border border-zinc-700 text-white"
          >
            <option value="">Choose a format</option>

            {formats.map((f) => (
              <option key={f.itag} value={f.itag}>
                {f.type === "combined" ? "✅ Combined" : "🎵 Video-only"} —{" "}
                {f.quality}
                {f.filesize
                  ? ` (${(f.filesize / 1024 / 1024).toFixed(1)} MB)`
                  : ""}
              </option>
            ))}
          </select>

          <button
            onClick={handleDownload}
            disabled={!selectedFormat || downloading}
            className="bg-white text-black px-6 py-2 rounded-md hover:bg-zinc-200 disabled:opacity-50 flex justify-center"
          >
            {downloading ? <Loader /> : "Download"}
          </button>
        </div>
      )}
    </main>
  );
}
