import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listTracks, type Track } from "../api/tracks";
import { buildCoverUrl } from "../utils/media";
import { usePlayerControls } from "../context/PlayerContext";
import Navbar from "../../src/components/Navbar";
import Footer from "../../src/components/Footer";
import { useAuth } from "../../src/contexts/AuthContext";

const MusicHomePage: React.FC = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [displayTracks, setDisplayTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { play, unavailable } = usePlayerControls();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const normalizeTracks = (data: unknown): Track[] => {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object" && Array.isArray((data as any).results)) {
      return (data as any).results;
    }
    return [];
  };

  const formatDuration = (value: number | string | null | undefined) => {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" && value.includes(":")) return value;
    const secNum = Number(value);
    if (Number.isNaN(secNum) || secNum < 0) return null;
    const m = Math.floor(secNum / 60);
    const s = `${Math.floor(secNum % 60)}`.padStart(2, "0");
    return `${m}:${s}`;
  };

  const shuffleTracks = (list: Track[]) => {
    const shuffled = [...list];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  useEffect(() => {
    const savedTheme = (localStorage.getItem("theme") as "light" | "dark") || "light";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  useEffect(() => {
    listTracks()
      .then((res) => {
        const normalized = normalizeTracks(res.data);
        setTracks(normalized);
        setDisplayTracks(normalized);
      })
      .catch(() => setError("음악을 불러오지 못했어요. 잠시 후 다시 시도하거나 새로고침 해주세요."))
      .finally(() => setLoading(false));
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const visibleTracks = useMemo(() => displayTracks.filter((t) => !unavailable.has(t.id)), [displayTracks, unavailable]);

  const getMetaText = (track: Track) => {
    const duration = formatDuration(track.duration_seconds ?? (track as any).duration);
    return track.genre ?? (duration ? `재생 ${duration}` : null);
  };

  const safeTracks = useMemo(() => tracks.filter((t) => !unavailable.has(t.id)), [tracks, unavailable]);

  const getTopList = <K extends keyof Track>(key: K, limit = 4) =>
    [...safeTracks].sort((a, b) => Number(b[key] ?? 0) - Number(a[key] ?? 0)).slice(0, limit);

  const topDownloaded = getTopList("downloads_count" as keyof Track);
  const topLiked = getTopList("likes_count");

  const TrackCard = React.memo(({ track, tracks }: { track: Track; tracks: Track[] }) => {
    const handlePlay = useCallback(() => play(track, tracks), [play, track, tracks]);
    return (
      <article className="bg-surface-light rounded-xl p-4 flex flex-col gap-2 shadow-sm hover:-translate-y-1 transition-transform w-full max-w-[240px]">
        <div className="relative aspect-square rounded-lg bg-surface-dark/10 overflow-hidden">
          <Link to={`/tracks/${track.id}`} className="absolute inset-0 z-0">
            {track.cover_url ? (
              <img src={buildCoverUrl(track.id)} alt={track.title} className="w-full h-full object-cover" loading="lazy" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-surface-dark/60 to-surface-dark/20" />
            )}
          </Link>
          <button
            onClick={handlePlay}
            className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-primary text-text-light flex items-center justify-center shadow-lg hover:opacity-90 transition-opacity"
            aria-label="재생"
          >
            <span className="material-symbols-outlined text-2xl">play_arrow</span>
          </button>
        </div>
        <div className="flex flex-col gap-1">
          <Link to={`/tracks/${track.id}`} className="group">
            <h4 className="font-bold line-clamp-2 group-hover:text-primary transition-colors">{track.title}</h4>
          </Link>
          {getMetaText(track) && <p className="text-sm text-muted-light line-clamp-2">{getMetaText(track)}</p>}
          <div className="text-xs text-muted-light flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                favorite
              </span>
              {track.likes_count ?? 0}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-base">download</span>
              {track.downloads_count ?? 0}
            </span>
          </div>
          <p className="text-xs text-muted-light truncate">
            {track.ai_provider} · {track.ai_model}
          </p>
        </div>
      </article>
    );
  });
  TrackCard.displayName = "TrackCard";

  const TopCard = React.memo(({ track, label }: { track: Track; label: string }) => (
    <article className="bg-surface-light rounded-xl p-4 flex gap-3 shadow-sm w-full max-w-[320px]">
      <div className="w-20 h-20 rounded-lg overflow-hidden bg-surface-dark/10 flex-shrink-0">
        {track.cover_url ? (
          <img src={buildCoverUrl(track.id)} alt={track.title} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-surface-dark/60 to-surface-dark/20" />
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span className="text-xs text-primary font-semibold">{label}</span>
        <Link to={`/tracks/${track.id}`} className="font-bold text-sm line-clamp-2 hover:text-primary transition-colors">
          {track.title}
        </Link>
        {getMetaText(track) && <p className="text-xs text-muted-light line-clamp-1">{getMetaText(track)}</p>}
        <div className="text-[11px] text-muted-light flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
              favorite
            </span>
            {track.likes_count ?? 0}
          </span>
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">download</span>
            {track.downloads_count ?? 0}
          </span>
        </div>
      </div>
    </article>
  ));
  TopCard.displayName = "TopCard";

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark">
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-4 sm:px-8 md:px-16 lg:px-24 xl:px-40 flex flex-1 justify-center py-10">
          <div className="layout-content-container flex flex-col w-full max-w-6xl flex-1 gap-12">
            <Navbar
              theme={theme}
              onToggleTheme={toggleTheme}
              isAuthenticated={isAuthenticated}
              userNickname={user?.nickname}
              onLogout={handleLogout}
            />

            <div className="@container flex flex-col gap-12">
              <section className="flex flex-col gap-4 text-center items-center px-4">
                <div className="flex flex-col gap-3 max-w-3xl">
                  <h2 className="text-4xl font-black leading-tight tracking-[-0.033em] @[480px]:text-5xl @[864px]:text-6xl">
                    AI가 만든 음악을 지금 바로 감상하세요
                  </h2>
                  <p className="text-base font-normal leading-normal @[480px]:text-lg text-muted-light">
                    마음에 드는 트랙을 재생하고, 마음에 들면 좋아요를 눌러주세요. 로그인 없어도 상세 페이지로 이동할 수 있습니다.
                  </p>
                </div>
              </section>

              <section className="flex flex-col gap-4">
                <div className="flex justify-between items-center px-2">
                  <h3 className="text-2xl font-bold leading-tight tracking-[-0.015em]">추천 트랙</h3>
                  <button
                    type="button"
                    onClick={() => setDisplayTracks((prev) => shuffleTracks(prev.length ? prev : tracks))}
                    className="flex items-center gap-2 h-10 px-3 rounded-full bg-surface-light text-sm font-medium hover:bg-black/5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">refresh</span>
                    새로고침
                  </button>
                </div>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,240px))] justify-center gap-6">
                  {loading &&
                    Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="aspect-[3/4] rounded-xl bg-surface-light animate-pulse" />
                    ))}
                  {!loading &&
                    !error &&
                    visibleTracks.map((track) => <TrackCard key={track.id} track={track} tracks={visibleTracks} />)}
                  {!loading && error && (
                    <div className="col-span-full text-center text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</div>
                  )}
                  {!loading && !error && visibleTracks.length === 0 && (
                    <div className="col-span-full text-center text-sm text-muted-light">표시할 트랙이 없어요.</div>
                  )}
                </div>
              </section>

              {(topDownloaded.length || topLiked.length) && (
                <section className="flex flex-col gap-4 px-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold leading-tight tracking-[-0.01em]">지금 인기</h3>
                  </div>
                  {topDownloaded.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <div className="text-sm font-semibold text-primary">다운로드 많은 순</div>
                      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,240px))] justify-center gap-6">
                        {topDownloaded.map((t) => (
                          <TopCard key={`download-${t.id}`} track={t} label="다운로드" />
                        ))}
                      </div>
                    </div>
                  )}
                  {topLiked.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <div className="text-sm font-semibold text-primary">좋아요 많은 순</div>
                      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,240px))] justify-center gap-6">
                        {topLiked.map((t) => (
                          <TopCard key={`like-${t.id}`} track={t} label="좋아요" />
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default MusicHomePage;
