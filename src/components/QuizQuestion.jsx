function QuizQuestion({ index, total, question, selectedAnswer, showResult, correctAnswer, onSelect }) {
  const labels = ["A", "B", "C", "D"];

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-card">
      <p className="text-sm font-semibold text-sky-300">
        Câu {index + 1}/{total}
      </p>
      <h3 className="mt-2 text-lg font-bold text-slate-100">{question.question}</h3>
      {(question.questionType || question.toeicPattern) && (
        <p className="mt-1 text-xs text-slate-300">
          {question.questionType === "grammar" ? "Ngữ pháp" : "Từ vựng"}
          {question.toeicPattern ? ` • Mẫu: ${question.toeicPattern}` : ""}
        </p>
      )}

      <div className="mt-4 grid gap-3">
        {question.choices.map((choice, idx) => {
          const isCorrectChoice = showResult && choice === correctAnswer;
          const isWrongSelected = showResult && selectedAnswer === choice && choice !== correctAnswer;

          return (
            <label
              key={`${choice}-${idx}`}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                isCorrectChoice
                  ? "border-emerald-500 bg-emerald-950"
                  : isWrongSelected
                    ? "border-red-600 bg-red-950"
                    : selectedAnswer === choice
                      ? "border-sky-400 bg-sky-950"
                      : "border-slate-700 bg-slate-800 hover:border-sky-500"
              }`}
            >
              <input
                type="radio"
                name={`question-${index}`}
                checked={selectedAnswer === choice}
                onChange={() => onSelect(choice)}
                className="h-4 w-4 accent-sky-400"
              />
              <span className="text-sm font-semibold text-sky-300">{labels[idx]}.</span>
              <span className="text-slate-200">{choice}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

export default QuizQuestion;
