import { useMemo, useState } from "react";
import QuizQuestion from "../components/QuizQuestion";
import ProgressBar from "../components/ProgressBar";
import QuizResult from "../components/QuizResult";
import {
  generateRandomQuiz,
  getWordTopics,
  getSavedGeneratedQuizzes,
  openSavedGeneratedQuiz,
  submitQuiz,
} from "../api";
import useStore from "../store/useStore";
import { useEffect } from "react";
import FlashcardStudy from "../components/FlashcardStudy";

function QuizPage() {
  const { currentQuiz, quizAnswers, setCurrentQuiz, setQuizAnswer, resetQuizAnswers } = useStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [quizMode, setQuizMode] = useState("mixed");
  const [quizType, setQuizType] = useState("ai");
  const [count, setCount] = useState(10);
  const [topic, setTopic] = useState("all");
  const [topics, setTopics] = useState([]);
  const [useAllWords, setUseAllWords] = useState(false);
  const [savedGenerated, setSavedGenerated] = useState([]);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [checkedMap, setCheckedMap] = useState({});

  const currentQuestion = currentQuiz[currentIndex];
  const isFlashcardMode = ["flashcard_en_vi", "flashcard_vi_en"].includes(quizType);
  const answeredCount = useMemo(() => Object.keys(quizAnswers).length, [quizAnswers]);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const data = await getWordTopics();
        setTopics(data || []);
      } catch (_err) {
        setTopics([]);
      }
    };

    fetchTopics();
  }, []);

  useEffect(() => {
    const fetchSavedGenerated = async () => {
      try {
        setLoadingSaved(true);
        const data = await getSavedGeneratedQuizzes();
        setSavedGenerated(data || []);
      } catch (_error) {
        setSavedGenerated([]);
      } finally {
        setLoadingSaved(false);
      }
    };

    fetchSavedGenerated();
  }, []);

  const handleGenerateQuiz = async () => {
    try {
      setLoadingQuiz(true);
      setError("");
      setResult(null);
      resetQuizAnswers();
      setCheckedMap({});

      const data = await generateRandomQuiz({
        topic,
        count,
        mode: quizMode,
        quizType,
        useAllWords,
      });

      setCurrentQuiz(data.questions || []);
      setCurrentIndex(0);

      if (quizType === "ai") {
        const refreshed = await getSavedGeneratedQuizzes();
        setSavedGenerated(refreshed || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Không thể tạo đề quiz. Nếu dùng quiz AI, hãy kiểm tra API_KEY (Gemini)."
      );
    } finally {
      setLoadingQuiz(false);
    }
  };

  const handleOpenSavedGenerated = async () => {
    if (!selectedSavedId) return;

    try {
      setError("");
      setResult(null);
      resetQuizAnswers();

      const data = await openSavedGeneratedQuiz(selectedSavedId);
      setCurrentQuiz(data.questions || []);
      setQuizType("ai");
      setCurrentIndex(0);
      setCheckedMap({});
    } catch (err) {
      setError(err.response?.data?.message || "Không thể mở đề AI đã lưu");
    }
  };

  const handleCheckCurrentQuestion = () => {
    if (!currentQuestion) return;

    if (!quizAnswers[currentIndex]) {
      setError("Bạn chưa chọn đáp án cho câu này.");
      return;
    }

    setError("");
    setCheckedMap((prev) => ({
      ...prev,
      [currentIndex]: true,
    }));
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError("");

      const payload = currentQuiz.map((q, idx) => ({
        ...q,
        userAnswer: quizAnswers[idx] || "",
      }));

      const data = await submitQuiz(payload);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Nộp bài thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setCurrentQuiz([]);
    resetQuizAnswers();
    setCurrentIndex(0);
    setCheckedMap({});
  };

  if (result) {
    return (
      <section className="page-enter space-y-4">
        <QuizResult score={result.score} total={result.total} questions={result.questions || []} onRetry={handleRetry} />
      </section>
    );
  }

  return (
    <section className="page-enter space-y-5">
      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-card">
        <h2 className="text-2xl font-extrabold text-sky-300">Quiz TOEIC ngẫu nhiên theo chủ đề</h2>
        <p className="mt-1 text-sm text-slate-300">
          Hỗ trợ lấy toàn bộ từ vựng để tạo quiz, đồng thời có 2 chế độ dịch Anh - Việt và Việt - Anh.
        </p>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200">Loại bài quiz</label>
            <select
              value={quizType}
              onChange={(e) => setQuizType(e.target.value)}
              className="w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-400"
            >
              <option value="ai">Quiz TOEIC bằng AI</option>
              <option value="review">Trắc nghiệm ôn từ vựng</option>
              <option value="translate_en_vi">Dịch: Tiếng Anh → Tiếng Việt</option>
              <option value="translate_vi_en">Dịch: Tiếng Việt → Tiếng Anh</option>
              <option value="flashcard_en_vi">Flashcard: Tiếng Anh → Tiếng Việt</option>
              <option value="flashcard_vi_en">Flashcard: Tiếng Việt → Tiếng Anh</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200">Chủ đề</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-400"
            >
              <option value="all">Tất cả chủ đề</option>
              {topics.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200">Số câu</label>
            <input
              type="number"
              min={1}
              max={200}
              value={count}
              onChange={(e) => setCount(Number(e.target.value) || 1)}
              disabled={useAllWords}
              className="w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-400"
            />
            {useAllWords && <p className="mt-1 text-xs text-slate-400">Đang dùng toàn bộ từ vựng, bỏ qua giới hạn số câu.</p>}
            {!useAllWords && <p className="mt-1 text-xs text-slate-400">Bạn có thể nhập tùy ý từ 1 đến 200 câu.</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-200">Chế độ tạo đề AI</label>
            <select
              value={quizMode}
              onChange={(e) => setQuizMode(e.target.value)}
              disabled={quizType !== "ai"}
              className="w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-400 disabled:opacity-50"
            >
              <option value="mixed">Tổng hợp TOEIC (Ngữ pháp + Từ vựng)</option>
              <option value="grammar">Ưu tiên Ngữ pháp TOEIC</option>
              <option value="vocabulary">Ưu tiên Từ vựng TOEIC</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <input
              type="checkbox"
              checked={useAllWords}
              onChange={(e) => setUseAllWords(e.target.checked)}
              className="h-4 w-4 accent-sky-400"
            />
            Lấy toàn bộ từ vựng để tạo quiz
          </label>
          <button
            onClick={handleGenerateQuiz}
            disabled={loadingQuiz}
            className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            {loadingQuiz ? "Đang tạo đề..." : "Tạo đề ngẫu nhiên"}
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-slate-700 bg-slate-800/80 p-4">
          <p className="text-sm font-bold text-slate-100">Mở đề AI đã gen</p>
          <p className="mt-1 text-xs text-slate-300">Đề AI đã lưu trong DB, mở lại để làm mà không tốn token.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={selectedSavedId}
              onChange={(e) => setSelectedSavedId(e.target.value)}
              className="min-w-[260px] rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100"
            >
              <option value="">Chọn đề AI đã lưu</option>
              {savedGenerated.map((item) => (
                <option key={item._id} value={item._id}>
                  {new Date(item.createdAt).toLocaleString("vi-VN")} | {item.topic} | {item.mode} | {item.questionCount} câu
                </option>
              ))}
            </select>
            <button
              onClick={handleOpenSavedGenerated}
              disabled={!selectedSavedId}
              className="rounded-xl border border-sky-400 px-4 py-2 text-sm font-semibold text-sky-300 disabled:opacity-50"
            >
              Mở đề đã lưu
            </button>
            <button
              onClick={async () => {
                setLoadingSaved(true);
                try {
                  const data = await getSavedGeneratedQuizzes();
                  setSavedGenerated(data || []);
                } finally {
                  setLoadingSaved(false);
                }
              }}
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200"
            >
              {loadingSaved ? "Đang tải..." : "Làm mới"}
            </button>
          </div>
        </div>
      </div>

      {error && <p className="rounded-xl border border-red-700 bg-red-950 p-3 text-sm font-semibold text-red-200">{error}</p>}

      {currentQuiz.length > 0 && currentQuestion && isFlashcardMode && (
        <FlashcardStudy
          index={currentIndex}
          total={currentQuiz.length}
          card={currentQuestion}
          canPrev={currentIndex > 0}
          canNext={currentIndex < currentQuiz.length - 1}
          onPrev={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
          onNext={() => setCurrentIndex((prev) => Math.min(prev + 1, currentQuiz.length - 1))}
        />
      )}

      {currentQuiz.length > 0 && currentQuestion && !isFlashcardMode && (
        <>
          <ProgressBar value={answeredCount} total={currentQuiz.length} />
          <QuizQuestion
            index={currentIndex}
            total={currentQuiz.length}
            question={currentQuestion}
            selectedAnswer={quizAnswers[currentIndex]}
            showResult={Boolean(checkedMap[currentIndex])}
            correctAnswer={currentQuestion.correctAnswer}
            onSelect={(value) => setQuizAnswer(currentIndex, value)}
          />

          {checkedMap[currentIndex] && (
            <p
              className={`rounded-xl border p-3 text-sm font-semibold ${
                quizAnswers[currentIndex] === currentQuestion.correctAnswer
                  ? "border-emerald-600 bg-emerald-950 text-emerald-200"
                  : "border-red-700 bg-red-950 text-red-200"
              }`}
            >
              {quizAnswers[currentIndex] === currentQuestion.correctAnswer
                ? "Chính xác. Bạn làm tốt lắm!"
                : `Chưa đúng. Đáp án đúng là: ${currentQuestion.correctAnswer}`}
            </p>
          )}

          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
              disabled={currentIndex === 0}
              className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Trước
            </button>

            <button
              onClick={handleCheckCurrentQuestion}
              className="rounded-xl border border-sky-500 bg-slate-800 px-4 py-2 text-sm font-semibold text-sky-300"
            >
              Kiểm tra câu này
            </button>

            {currentIndex < currentQuiz.length - 1 ? (
              <button
                onClick={() => setCurrentIndex((prev) => Math.min(prev + 1, currentQuiz.length - 1))}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white"
              >
                Sau
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {submitting ? "Đang nộp bài..." : "Nộp bài"}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default QuizPage;
