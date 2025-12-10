import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listTracks, type Track } from "../api/tracks";
import { buildCoverUrl } from "../utils/media";
import Navbar from "../../src/components/Navbar";
import Footer from "../../src/components/Footer";
import { useAuth } from "../../src/contexts/AuthContext";

const ProfilePage = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const formatDuration = (value: number | string | null | undefined) => {
    if (value === null || value === undefined) return null;
    if (typeof value === "string" && value.includes(":")) return value;
    const secNum = Number(value);
    if (Number.isNaN(secNum) || secNum < 0) return null;
    const m = Math.floor(secNum / 60);
    const s = `${Math.floor(secNum % 60)}`.padStart(2, "0");
    return `${m}:${s}`;
  };

  const getMetaText = (track: Track) => {
    const duration = formatDuration(track.duration_seconds ?? (track as any).duration);
    return track.genre ?? (duration ? `재생 ${duration}` : null);
  };

  useEffect(() => {
    const savedTheme = (localStorage.getItem("theme") as "light" | "dark") || "light";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  useEffect(() => {
    listTracks()
      .then((res) => setTracks(res.data))
      .catch(() => setError("트랙 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요."))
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

  const safeTracks = useMemo(() => tracks ?? [], [tracks]);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark">
      <div className="layout-container flex h-full grow flex-col">
        <div className="px-4 sm:px-8 md:px-16 lg:px-24 xl:px-40 flex flex-1 justify-center py-8">
          <div className="layout-content-container flex flex-col w-full max-w-6xl flex-1 gap-10">
            <Navbar
              theme={theme}
              onToggleTheme={toggleTheme}
              isAuthenticated={isAuthenticated}
              userNickname={user?.nickname}
              onLogout={handleLogout}
            />

            <div className="flex flex-col gap-8 px-2">
              <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-surface-dark/60 to-surface-dark/20" />
                  <div className="flex flex-col">
                    <h2 className="text-3xl font-bold">Guest Artist</h2>
                    <p className="text-sm text-muted-light">
                      AI가 만든 음악을 탐색하고, 마음에 드는 트랙을 컬렉션에 담아보세요. 로그인 없이도 목록과 상세를 볼 수
                      있습니다.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full md:w-auto text-center">
                  <div className="bg-surface-light rounded-xl p-3">
                    <div className="text-2xl font-bold">24</div>
                    <div className="text-sm text-muted-light">내 트랙</div>
                  </div>
                  <div className="bg-surface-light rounded-xl p-3">
                    <div className="text-2xl font-bold">1.2k</div>
                    <div className="text-sm text-muted-light">좋아요</div>
                  </div>
                  <div className="bg-surface-light rounded-xl p-3">
                    <div className="text-2xl font-bold">320</div>
                    <div className="text-sm text-muted-light">다운로드</div>
                  </div>
                </div>
              </header>

              <section className="flex flex-col gap-4">
                <h3 className="text-xl font-bold">내가 만든 트랙</h3>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,240px))] gap-4">
                  {loading &&
                    Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="aspect-[3/4] rounded-xl bg-surface-light animate-pulse" />
                    ))}
                  {!loading &&
                    !error &&
                    safeTracks.map((track) => (
                      <article
                        key={track.id}
                        className="bg-surface-light rounded-xl p-4 flex flex-col gap-2 shadow-sm hover:-translate-y-1 transition-transform w-full max-w-[240px]"
                      >
                        <div className="relative aspect-square rounded-lg bg-surface-dark/10 overflow-hidden">
                          {track.cover_url ? (
                            <img src={buildCoverUrl(track.id)} alt={track.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-surface-dark/60 to-surface-dark/20" />
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <Link to={`/tracks/${track.id}`} className="group">
                            <h4 className="font-bold line-clamp-2 group-hover:text-primary transition-colors">{track.title}</h4>
                          </Link>
                          {getMetaText(track) && (
                            <p className="text-sm text-muted-light line-clamp-2">{getMetaText(track)}</p>
                          )}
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
                    ))}
                  {!loading && error && (
                    <div className="col-span-full text-center text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</div>
                  )}
                  {!loading && !error && tracks.length === 0 && (
                    <div className="col-span-full text-center text-sm text-muted-light">아직 업로드한 트랙이 없습니다.</div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
};

export default ProfilePage;
