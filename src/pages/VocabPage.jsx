import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import WordCard from "../components/WordCard";
import WordForm from "../components/WordForm";
import { createWord, deleteWord, getWordTopics, getWords, importWordsFromJson, updateWord } from "../api";

function VocabPage() {
  const navigate = useNavigate();

  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingWord, setEditingWord] = useState(null);
  const [topics, setTopics] = useState([]);

  const [partOfSpeech, setPartOfSpeech] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [topic, setTopic] = useState("");

  const filters = useMemo(
    () => ({
      ...(partOfSpeech ? { partOfSpeech } : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(topic ? { topic } : {}),
    }),
    [partOfSpeech, difficulty, topic]
  );

  const fetchWords = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getWords(filters);
      setWords(data);
    } catch (err) {
      setError(err.response?.data?.message || "Không thể tải danh sách từ vựng");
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
    fetchWords();
  }, [partOfSpeech, difficulty, topic]);

  useEffect(() => {
    fetchTopics();
  }, []);

  const handleSaveWord = async (payload) => {
    try {
      if (editingWord) {
        await updateWord(editingWord._id, payload);
      } else {
        await createWord(payload);
      }
      setShowForm(false);
      setEditingWord(null);
      await Promise.all([fetchWords(), fetchTopics()]);
    } catch (err) {
      alert(err.response?.data?.message || "Lưu từ thất bại");
    }
  };

  const handleEdit = (word) => {
    setEditingWord(word);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Bạn chắc chắn muốn xóa từ này?");
    if (!confirmed) return;

    try {
      await deleteWord(id);
      await Promise.all([fetchWords(), fetchTopics()]);
    } catch (err) {
      alert(err.response?.data?.message || "Xóa từ thất bại");
    }
  };

  const handleImportJsonFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImporting(true);
      setError("");

      const rawText = await file.text();
      const parsed = JSON.parse(rawText);

      const words = Array.isArray(parsed) ? parsed : parsed.words;
      if (!Array.isArray(words)) {
        throw new Error("JSON phải là mảng hoặc object có trường 'words' dạng mảng");
      }

      const result = await importWordsFromJson(words);
      await Promise.all([fetchWords(), fetchTopics()]);
      alert(`Import thành công: ${result.insertedCount} từ`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Import JSON thất bại");
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  return (
    <section className="page-enter space-y-5">
      <div className="rounded-2xl bg-white p-5 shadow-card">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-brand-800">Quản lý từ vựng TOEIC</h2>
            <p className="text-sm text-slate-600">Lật thẻ để học nhanh, sau đó chọn từ để thi ngay.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
              {importing ? "Đang import..." : "Import JSON"}
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportJsonFile}
                className="hidden"
                disabled={importing}
              />
            </label>
            <button
              onClick={() => {
                setEditingWord(null);
                setShowForm(true);
              }}
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
            >
              + Thêm từ mới
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <select
            value={partOfSpeech}
            onChange={(e) => setPartOfSpeech(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">Tất cả part of speech</option>
            <option value="noun">noun</option>
            <option value="verb">verb</option>
            <option value="adj">adj</option>
            <option value="adv">adv</option>
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">Tất cả difficulty</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
          </select>

          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          >
            <option value="">Tất cả chủ đề</option>
            {topics.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            onClick={() => navigate("/quiz")}
            className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white"
          >
            Vào trang quiz ngẫu nhiên
          </button>
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-100 p-3 text-sm font-semibold text-red-700">{error}</p>}

      {loading ? (
        <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-card">Đang tải dữ liệu...</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {words.map((word) => (
            <WordCard
              key={word._id}
              word={word}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {!loading && words.length === 0 && (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-card">Chưa có từ vựng nào.</div>
      )}

      {showForm && (
        <WordForm
          initialData={editingWord}
          onClose={() => {
            setShowForm(false);
            setEditingWord(null);
          }}
          onSubmit={handleSaveWord}
        />
      )}
    </section>
  );
}

export default VocabPage;
