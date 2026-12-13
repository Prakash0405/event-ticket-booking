const badgeVariants = {
  default: "bg-slate-100 text-slate-700 border-slate-200/80",
  primary: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  warning: "bg-amber-50 text-amber-700 border-amber-200/70",
  danger: "bg-red-50 text-red-700 border-red-200/70",
  dark: "bg-slate-900/85 text-white border-slate-700/50",
};

function Badge({ children, variant = "default", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight ${
        badgeVariants[variant] || badgeVariants.default
      } ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
