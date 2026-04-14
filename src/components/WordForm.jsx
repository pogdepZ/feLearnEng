import { useEffect, useState } from "react";

const defaultForm = {
  word: "",
  meaning: "",
  example: "",
  topic: "general",
  partOfSpeech: "noun",
  difficulty: 1,
};

function WordForm({ initialData, onClose, onSubmit }) {
  const [form, setForm] = useState(defaultForm);

  useEffect(() => {
    if (initialData) {
      setForm({
        word: initialData.word || "",
        meaning: initialData.meaning || "",
        example: initialData.example || "",
        topic: initialData.topic || "general",
        partOfSpeech: initialData.partOfSpeech || "noun",
        difficulty: initialData.difficulty || 1,
      });
    } else {
      setForm(defaultForm);
    }
  }, [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "difficulty" ? Number(value) : value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
        <h2 className="text-xl font-bold text-brand-800">{initialData ? "Sửa từ vựng" : "Thêm từ mới"}</h2>

        <div className="mt-4 grid gap-3">
          <input
            required
            name="word"
            value={form.word}
            onChange={handleChange}
            placeholder="Word"
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-400"
          />
          <input
            name="meaning"
            value={form.meaning}
            onChange={handleChange}
            placeholder="Nghĩa tiếng Việt"
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-400"
          />
          <textarea
            name="example"
            value={form.example}
            onChange={handleChange}
            placeholder="Câu ví dụ"
            rows={3}
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-400"
          />
          <input
            name="topic"
            value={form.topic}
            onChange={handleChange}
            placeholder="Chủ đề (vd: marketing, finance, hr)"
            className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-400"
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              name="partOfSpeech"
              value={form.partOfSpeech}
              onChange={handleChange}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-400"
            >
              <option value="noun">noun</option>
              <option value="verb">verb</option>
              <option value="adj">adj</option>
              <option value="adv">adv</option>
            </select>

            <select
              name="difficulty"
              value={form.difficulty}
              onChange={handleChange}
              className="rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-brand-400"
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
          >
            Hủy
          </button>
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
            Lưu
          </button>
        </div>
      </form>
    </div>
  );
}

export default WordForm;
