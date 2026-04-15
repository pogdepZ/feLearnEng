import { useEffect, useMemo, useState } from "react";
import { getWordTopics, getWords } from "../api";

function normalizeText(text) {
  return String(text || "").trim().toLowerCase();
}

function StudyPage() {
  const [words, setWords] = useState([]);
  const [studyWords, setStudyWords] = useState([]);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState("en-vi");
  const [studyMode, setStudyMode] = useState("all");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [difficultIds, setDifficultIds] = useState([]);
  const [memoryNotes, setMemoryNotes] = useState({});
  const [topic, setTopic] = useState("all");
  const [topics, setTopics] = useState([]);
  const difficultKey = useMemo(() => difficultIds.join("|"), [difficultIds]);

  const current = studyWords[index];

  const promptText = useMemo(() => {
    if (!current) return "";
    return direction === "en-vi" ? `Từ tiếng Anh: ${current.word}` : `Nghĩa tiếng Việt: ${current.meaning || "(chưa có nghĩa)"}`;
  }, [current, direction]);

  const correctAnswer = useMemo(() => {
    if (!current) return "";
    return direction === "en-vi" ? current.meaning : current.word;
  }, [current, direction]);

  const fetchWords = async () => {
    try {
      setLoading(true);
      const data = await getWords();
      setWords(data);
      setStudyWords(data);
      setIndex(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopics = async () => {
    try {
      const data = await getWordTopics();
      setTopics(Array.isArray(data) ? data : []);
    } catch (_err) {
      setTopics([]);
    }
  };

  useEffect(() => {
    const storedDifficult = localStorage.getItem("toeic_difficult_words");
    const storedNotes = localStorage.getItem("toeic_memory_notes");

    if (storedDifficult) {
      try {
        setDifficultIds(JSON.parse(storedDifficult));
      } catch (_error) {
        setDifficultIds([]);
      }
    }

    if (storedNotes) {
      try {
        setMemoryNotes(JSON.parse(storedNotes));
      } catch (_error) {
        setMemoryNotes({});
      }
    }

    fetchTopics();
    fetchWords();
  }, []);

  useEffect(() => {
    const byMode = studyMode === "difficult" ? words.filter((item) => difficultIds.includes(item._id)) : words;
    const filtered = topic === "all" ? byMode : byMode.filter((item) => item.topic === topic);
    setStudyWords(filtered);
    setIndex((prev) => {
      if (filtered.length === 0) return 0;
      return Math.min(prev, filtered.length - 1);
    });
    setAnswer("");
    setFeedback("");
  }, [studyMode, words, topic, difficultKey]);

  const persistDifficult = (nextIds) => {
    setDifficultIds(nextIds);
    localStorage.setItem("toeic_difficult_words", JSON.stringify(nextIds));
  };

  const persistMemoryNotes = (nextNotes) => {
    setMemoryNotes(nextNotes);
    localStorage.setItem("toeic_memory_notes", JSON.stringify(nextNotes));
  };

  const handleCheck = () => {
    const ok = normalizeText(answer) === normalizeText(correctAnswer);
    setFeedback(ok ? "Đúng rồi!" : `Chưa đúng. Đáp án: ${correctAnswer || "(trống)"}`);

    // Auto-mark difficult words for focused review when user answers incorrectly.
    if (!ok && current && !difficultIds.includes(current._id)) {
      persistDifficult([...difficultIds, current._id]);
    }
  };

  const handleNext = () => {
    if (!studyWords.length) return;
    setIndex((prev) => (prev + 1) % studyWords.length);
    setAnswer("");
    setFeedback("");
  };

  const handleToggleDifficult = () => {
    if (!current) return;

    if (difficultIds.includes(current._id)) {
      persistDifficult(difficultIds.filter((id) => id !== current._id));
    } else {
      persistDifficult([...difficultIds, current._id]);
    }
  };

  const isCurrentDifficult = current ? difficultIds.includes(current._id) : false;

  const handleSaveMemoryNote = (value) => {
    if (!current) return;
    persistMemoryNotes({
      ...memoryNotes,
      [current._id]: value,
    });
  };

  return (
    <section className="page-enter space-y-4">
      <div className="rounded-2xl bg-white p-5 shadow-card">
        <h2 className="text-2xl font-extrabold text-brand-800">Học từ vựng (không GenAI)</h2>
        <p className="mt-1 text-sm text-slate-600">Hiện từng từ và bạn tự nhập đáp án. Có 2 chiều Anh → Việt và Việt → Anh.</p>

        <div className="mt-4 max-w-sm">
          <label className="mb-2 block text-sm font-semibold text-slate-700">Chế độ học</label>
          <div className="grid gap-2">
            <select
              value={direction}
              onChange={(e) => {
                setDirection(e.target.value);
                setAnswer("");
                setFeedback("");
              }}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            >
              <option value="en-vi">Tiếng Anh → Tiếng Việt</option>
              <option value="vi-en">Tiếng Việt → Tiếng Anh</option>
            </select>

            <select
              value={studyMode}
              onChange={(e) => setStudyMode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            >
              <option value="all">Học toàn bộ từ</option>
              <option value="difficult">Ôn lại từ khó</option>
            </select>

            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            >
              <option value="all">Tất cả chủ đề</option>
              {topics.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-card">Đang tải từ vựng...</div>
      ) : !current ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-card">
          {studyMode === "difficult"
            ? "Chưa có từ khó phù hợp với bộ lọc hiện tại."
            : "Chưa có từ vựng phù hợp với bộ lọc hiện tại."}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-card">
          <p className="text-sm font-semibold text-sky-300">
            Từ {index + 1}/{studyWords.length}
          </p>
          <h3 className="mt-3 text-xl font-bold text-slate-100">{promptText}</h3>

          <div className="mt-3 rounded-xl border border-slate-700 bg-slate-800 p-3 text-sm text-slate-200">
            <p className="font-semibold text-sky-300">Câu ví dụ ghi nhớ</p>
            <p className="mt-1">{current.example || "(Chưa có câu ví dụ)"}</p>
          </div>

          <textarea
            value={memoryNotes[current._id] || ""}
            onChange={(e) => handleSaveMemoryNote(e.target.value)}
            placeholder="Tự ghi câu ghi nhớ/cách hiểu của bạn cho từ này..."
            rows={3}
            className="mt-3 w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
          />

          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Nhập đáp án của bạn"
            className="mt-4 w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100 outline-none"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={handleCheck} className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white">
              Kiểm tra
            </button>
            <button
              onClick={handleNext}
              className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100"
            >
              Next
            </button>
            <button
              onClick={handleToggleDifficult}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                isCurrentDifficult
                  ? "bg-amber-500 text-white"
                  : "border border-amber-400 bg-transparent text-amber-300"
              }`}
            >
              {isCurrentDifficult ? "Đã đánh dấu khó" : "Đánh dấu câu khó"}
            </button>
          </div>

          {feedback && <p className="mt-3 text-sm font-semibold text-slate-200">{feedback}</p>}
        </div>
      )}
    </section>
  );
}

export default StudyPage;
