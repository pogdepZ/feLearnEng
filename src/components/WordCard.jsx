import { useState } from "react";

function WordCard({ word, onEdit, onDelete }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="page-enter rounded-2xl bg-white p-3 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-brand-100 px-2 py-1 text-xs font-semibold text-brand-700">
            Chủ đề: {word.topic || "general"}
          </span>
          {word.usedInQuiz && (
            <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">Đã ra quiz</span>
          )}
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(word)}
            className="rounded-lg bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-200"
          >
            Sửa
          </button>
          <button
            onClick={() => onDelete(word._id)}
            className="rounded-lg bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-200"
          >
            Xóa
          </button>
        </div>
      </div>

      <div className="perspective h-48 cursor-pointer" onClick={() => setFlipped((prev) => !prev)}>
        <div
          className={`relative h-full w-full rounded-xl transition-transform duration-500 transform-style-3d ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          <div className="backface-hidden absolute inset-0 rounded-xl border border-brand-100 bg-gradient-to-br from-brand-100 to-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{word.partOfSpeech}</p>
            <h3 className="mt-3 text-2xl font-extrabold text-brand-800">{word.word}</h3>
            <p className="mt-4 inline-block rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
              Difficulty {word.difficulty}
            </p>
            <p className="mt-4 text-xs text-slate-500">Chạm để lật thẻ</p>
          </div>

          <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-xl border border-brand-100 bg-white p-4">
            <p className="text-sm font-bold text-brand-700">Nghĩa</p>
            <p className="mt-1 text-sm text-slate-700">{word.meaning || "(Chưa có nghĩa)"}</p>
            <p className="mt-4 text-sm font-bold text-brand-700">Ví dụ</p>
            <p className="mt-1 text-sm text-slate-700">{word.example || "(Chưa có ví dụ)"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WordCard;
