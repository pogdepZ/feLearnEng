import { useEffect, useState } from "react";
import { createGrammar, generateAndSaveGrammar, getGrammar } from "../api";

const defaultForm = {
  title: "",
  description: "",
  structure: "",
  examples: "",
  toeicTips: "",
};

function GrammarPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [rawText, setRawText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState("");

  const fetchGrammar = async () => {
    try {
      setLoading(true);
      const data = await getGrammar();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrammar();
  }, []);

  const handleCreateManual = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setMessage("");
      await createGrammar({
        title: form.title,
        description: form.description,
        structure: form.structure,
        examples: form.examples
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        toeicTips: form.toeicTips
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
      });
      setForm(defaultForm);
      setMessage("Đã thêm ngữ pháp thủ công.");
      fetchGrammar();
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể lưu ngữ pháp");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateAndSave = async () => {
    try {
      setGenerating(true);
      setMessage("");
      await generateAndSaveGrammar(rawText);
      setRawText("");
      setMessage("GenAI thành công và đã lưu vào DB.");
      fetchGrammar();
    } catch (error) {
      setMessage(error.response?.data?.message || "Không thể GenAI ngữ pháp");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <section className="page-enter space-y-4">
      <div className="rounded-2xl bg-white p-5 shadow-card">
        <h2 className="text-2xl font-extrabold text-brand-800">Grammar Page</h2>
        <p className="mt-1 text-sm text-slate-600">Bạn có thể thêm ngữ pháp thủ công hoặc nhập ghi chú rồi bấm GenAI để chuẩn hóa JSON và lưu DB.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreateManual} className="rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-lg font-bold text-brand-800">Thêm ngữ pháp thủ công</h3>
          <div className="mt-3 grid gap-2">
            <input
              required
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Tiêu đề"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Mô tả"
              rows={3}
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <input
              value={form.structure}
              onChange={(e) => setForm((prev) => ({ ...prev, structure: e.target.value }))}
              placeholder="Cấu trúc"
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <textarea
              value={form.examples}
              onChange={(e) => setForm((prev) => ({ ...prev, examples: e.target.value }))}
              placeholder="Ví dụ (mỗi dòng 1 câu)"
              rows={3}
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <textarea
              value={form.toeicTips}
              onChange={(e) => setForm((prev) => ({ ...prev, toeicTips: e.target.value }))}
              placeholder="Mẹo TOEIC (mỗi dòng 1 ý)"
              rows={3}
              className="rounded-xl border border-slate-200 px-3 py-2"
            />
            <button disabled={saving} className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
              {saving ? "Đang lưu..." : "Lưu ngữ pháp"}
            </button>
          </div>
        </form>

        <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-card">
          <h3 className="text-lg font-bold text-sky-300">GenAI chuẩn hóa JSON và lưu DB</h3>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Dán ghi chú ngữ pháp tự do vào đây..."
            rows={10}
            className="mt-3 w-full rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
          />
          <button
            onClick={handleGenerateAndSave}
            disabled={generating || !rawText.trim()}
            className="mt-3 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {generating ? "Đang GenAI..." : "GenAI và lưu"}
          </button>
        </div>
      </div>

      {message && <p className="rounded-xl bg-brand-50 p-3 text-sm font-semibold text-brand-700">{message}</p>}

      <div className="rounded-2xl bg-white p-5 shadow-card">
        <h3 className="text-lg font-bold text-brand-800">Danh sách ngữ pháp</h3>
        {loading ? (
          <p className="mt-3 text-slate-500">Đang tải...</p>
        ) : (
          <div className="mt-3 grid gap-3">
            {items.map((item) => (
              <div key={item._id} className="rounded-xl border border-slate-200 p-3">
                <p className="text-base font-bold text-slate-800">{item.title}</p>
                <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                <p className="mt-2 text-sm font-semibold text-brand-700">Cấu trúc: {item.structure}</p>
                {!!item.examples?.length && (
                  <p className="mt-1 text-sm text-slate-700">Ví dụ: {item.examples.join(" | ")}</p>
                )}
              </div>
            ))}
            {!items.length && <p className="text-slate-500">Chưa có ngữ pháp nào.</p>}
          </div>
        )}
      </div>
    </section>
  );
}

export default GrammarPage;
