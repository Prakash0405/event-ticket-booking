function EmptyState({ icon: Icon, title, description, action, className = "" }) {
  return (
    <div
      className={`bg-white border border-slate-200/90 rounded-2xl py-16 px-6 text-center shadow-xs ${className}`}
    >
      {Icon && (
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <Icon className="h-7 w-7" strokeWidth={1.75} />
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
        {title}
      </h3>
      {description && (
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export default EmptyState;
