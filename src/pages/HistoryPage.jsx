import { useEffect, useState } from "react";
import { getHistory } from "../api";

function formatDate(value) {
  return new Date(value).toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getHistory();
      setHistory(data);
    } catch (err) {
      setError(err.response?.data?.message || "Không thể tải lịch sử");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <section className="page-enter space-y-4">
      <div className="rounded-2xl bg-white p-5 shadow-card">
        <h2 className="text-2xl font-extrabold text-brand-800">Lịch sử thi gần đây</h2>
        <p className="mt-1 text-sm text-slate-600">Top 10 kết quả mới nhất.</p>
      </div>

      {error && <p className="rounded-xl bg-red-100 p-3 text-sm font-semibold text-red-700">{error}</p>}

      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow-card">Đang tải lịch sử...</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
          <table className="min-w-full text-sm">
            <thead className="bg-brand-50 text-left text-brand-800">
              <tr>
                <th className="px-4 py-3 font-bold">Ngày</th>
                <th className="px-4 py-3 font-bold">Điểm</th>
                <th className="px-4 py-3 font-bold">Tổng câu</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item._id} className="border-t border-slate-100">
                  <td className="px-4 py-3 text-slate-700">{formatDate(item.createdAt)}</td>
                  <td className="px-4 py-3 font-semibold text-brand-700">{item.score}</td>
                  <td className="px-4 py-3 text-slate-700">{item.total}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {!history.length && <p className="p-5 text-center text-slate-500">Chưa có dữ liệu lịch sử.</p>}
        </div>
      )}
    </section>
  );
}

export default HistoryPage;
