function ProgressBar({ value, total }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
      <div className="mb-2 flex justify-between text-sm font-semibold text-sky-300">
        <span>Tiến độ</span>
        <span>{percent}%</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-700">
        <div className="h-full rounded-full bg-sky-500 transition-all duration-300" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default ProgressBar;
