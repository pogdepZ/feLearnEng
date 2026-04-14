import { useState } from "react";

function FlashcardStudy({ index, total, card, onPrev, onNext, canPrev, canNext }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-card">
        <p className="text-sm font-semibold text-sky-300">
          Flashcard {index + 1}/{total}
        </p>
        <h3 className="mt-3 text-xl font-bold text-slate-100">{card.question}</h3>

        <button
          onClick={() => setRevealed((prev) => !prev)}
          className="mt-4 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white"
        >
          {revealed ? "Ẩn đáp án" : "Hiện đáp án"}
        </button>

        {revealed && (
          <div className="mt-4 rounded-xl border border-sky-500/30 bg-sky-950 p-4">
            <p className="text-sm font-semibold text-slate-200">Đáp án:</p>
            <p className="mt-1 text-lg font-bold text-sky-300">{card.answer}</p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onPrev}
          disabled={!canPrev}
          className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Trước
        </button>
        <button
          onClick={onNext}
          disabled={!canNext}
          className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-500"
        >
          Sau
        </button>
      </div>
    </div>
  );
}

export default FlashcardStudy;
