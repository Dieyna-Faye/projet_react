const COLORS = [
  'bg-blue-50 border-blue-100',
  'bg-purple-50 border-purple-100',
  'bg-amber-50 border-amber-100',
  'bg-pink-50 border-pink-100',
  'bg-emerald-50 border-emerald-100',
]

export default function TaskCard({ task, index, onTake, onOpenMenu }) {
  const color = COLORS[index % COLORS.length]

  return (
    <div className={`rounded-xl border p-4 ${color}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={task.status === 'done'} readOnly className="w-4 h-4 rounded" />
          <h3 className="font-semibold text-slate-800 text-sm">{task.title}</h3>
        </div>
        <button onClick={() => onOpenMenu?.(task)} className="text-slate-400 hover:text-slate-600 text-lg leading-none">
          &#8230;
        </button>
      </div>
      <p className="text-xs text-slate-500 line-clamp-2 mb-3">{task.description}</p>
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{task.start_date} {task.end_date ? `- ${task.end_date}` : ''}</span>
        {!task.assigned_to && onTake && (
          <button
            onClick={() => onTake(task)}
            className="text-blue-600 font-medium hover:underline"
          >
            Prendre
          </button>
        )}
      </div>
    </div>
  )
}
