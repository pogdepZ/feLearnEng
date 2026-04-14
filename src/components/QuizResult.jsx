function QuizResult({ score, total, questions, onRetry }) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-card">
      <div className="rounded-xl bg-gradient-to-r from-sky-600 to-cyan-500 p-5 text-white">
        <p className="text-sm font-semibold">Kết quả</p>
        <h2 className="mt-2 text-3xl font-extrabold">
          {score}/{total}
        </h2>
      </div>

      <div className="mt-5 grid gap-3">
        {questions.map((q, idx) => {
          const correct = q.userAnswer === q.correctAnswer;
          return (
            <div key={`${q.word}-${idx}`} className="rounded-xl border border-slate-700 bg-slate-800 p-3">
              <p className="text-sm font-bold text-slate-100">{idx + 1}. {q.question}</p>
              <p className={`mt-2 text-sm font-semibold ${correct ? "text-emerald-600" : "text-red-600"}`}>
                {correct ? "Đúng" : "Sai"} | Bạn chọn: {q.userAnswer || "(bỏ trống)"}
              </p>
              <p className="text-sm text-sky-300">Đáp án đúng: {q.correctAnswer}</p>
            </div>
          );
        })}
      </div>

      <button onClick={onRetry} className="mt-5 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white">
        Làm bài mới
      </button>
    </div>
  );
}

export default QuizResult;
