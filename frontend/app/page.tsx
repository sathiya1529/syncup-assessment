"use client";

import { useEffect, useState } from "react";
import { getSocket } from "../lib/socket";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:4000";

interface Feed {
  _id: string;
  title: string;
  content: string;
  author: string;
  category: string;
  createdAt: string;
}

export default function Home() {
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    async function fetchFeeds() {
      try {
        const res = await fetch(`${BACKEND_URL}/feed`);
        const json = await res.json();
        if (json.success) setFeeds(json.data);
        else setError("Failed to load feeds");
      } catch (err) {
        setError("Cannot connect to server");
      } finally {
        setLoading(false);
      }
    }
    fetchFeeds();
  }, []);

  useEffect(() => {
    const socket = getSocket();

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("new_feed", (feed: Feed) => {
      setFeeds((prev) => {
        if (prev.find((f) => f._id === feed._id)) return prev;
        return [feed, ...prev];
      });
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("new_feed");
    };
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">SyncUp Feed</h1>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-500" : "bg-red-400"}`} />
            <span className="text-sm text-gray-500">{connected ? "Live" : "Offline"}</span>
            <a href="/admin" className="ml-4 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700">
              Add Feed
            </a>
          </div>
        </div>

        {loading && (
          <div className="text-center text-gray-400 py-20">Loading feeds...</div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {!loading && !error && feeds.length === 0 && (
          <div className="text-center text-gray-400 py-20">
            No feeds yet.{" "}
            <a href="/admin" className="text-blue-500 underline">Add one!</a>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {feeds.map((feed) => (
            <div key={feed._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium uppercase tracking-wide text-blue-500 bg-blue-50 px-2 py-1 rounded-full">
                  {feed.category}
                </span>
                <span className="text-xs text-gray-400">
                  {new Date(feed.createdAt).toLocaleString()}
                </span>
              </div>
              <h2 className="text-lg font-semibold text-gray-800 mb-1">{feed.title}</h2>
              <p className="text-gray-600 text-sm mb-3">{feed.content}</p>
              <p className="text-xs text-gray-400">— {feed.author}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}