import React, { useEffect, useState } from "react";
import { useAuth } from "../src/contexts/AuthContext";
import Navbar from "../src/components/Navbar";
import Footer from "../src/components/Footer";
import { ThemeProvider } from "./src/contexts/ThemeContext";
import UploadModal from "./src/components/UploadModal";
import VideoGrid from "./src/components/VideoGrid";
import VideoDetailModal from "./src/components/VideoDetailModal";
import "./src/styles/index.css";
import "./src/styles/App.css";

const VideoPage: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideo, setSelectedVideo] = useState<any | null>(null);

  useEffect(() => {
    const savedTheme = (localStorage.getItem("theme") as "light" | "dark") || "light";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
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
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleUploadSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
    setIsUploadModalOpen(false);
  };

  return (
    <ThemeProvider>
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

              <main className="flex flex-col gap-6 px-2 pb-10">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <h1 className="text-2xl font-bold">AI 비디오 컬렉션</h1>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="제목으로 검색"
                      className="w-full sm:w-64 rounded-full border border-gray-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                      onClick={() => setIsUploadModalOpen(true)}
                      className="rounded-full bg-primary text-white px-4 py-2 text-sm font-semibold hover:opacity-90 transition-opacity"
                    >
                      새 비디오 업로드
                    </button>
                  </div>
                </div>

                <VideoGrid
                  refreshTrigger={refreshTrigger}
                  searchQuery={searchQuery}
                  onVideoSelect={(video: any) => setSelectedVideo(video)}
                />
              </main>
            </div>
          </div>
          <Footer />
        </div>

        <UploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          onUploadSuccess={handleUploadSuccess}
        />

        {selectedVideo && (
          <VideoDetailModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
        )}
      </div>
    </ThemeProvider>
  );
};

export default VideoPage;
