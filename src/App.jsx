import { Link, Route, Routes, useLocation } from "react-router-dom";
import VocabPage from "./pages/VocabPage";
import QuizPage from "./pages/QuizPage";
import HistoryPage from "./pages/HistoryPage";
import StudyPage from "./pages/StudyPage";
import GrammarPage from "./pages/GrammarPage";

const navItems = [
  { to: "/", label: "Từ vựng" },
  { to: "/study", label: "Học từ" },
  { to: "/quiz", label: "Quiz" },
  { to: "/grammar", label: "Grammar" },
  { to: "/history", label: "Lịch sử" },
];

function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-brand-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
          <h1 className="text-lg font-extrabold tracking-tight text-brand-800 md:text-xl">TOEIC Vocab Trainer</h1>
          <nav className="flex gap-2">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active ? "bg-brand-600 text-white" : "text-brand-700 hover:bg-brand-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <Routes>
          <Route path="/" element={<VocabPage />} />
          <Route path="/study" element={<StudyPage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/grammar" element={<GrammarPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
