const variants = {
  primary:
    "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-600/15 focus-visible:ring-indigo-500",
  secondary:
    "bg-slate-900 text-white hover:bg-slate-800 shadow-sm focus-visible:ring-slate-500",
  outline:
    "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-xs focus-visible:ring-indigo-500",
  ghost:
    "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-400",
  destructive:
    "bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-600/15 focus-visible:ring-red-500",
  destructiveOutline:
    "border border-red-200 bg-white text-red-600 hover:bg-red-50 hover:border-red-300 focus-visible:ring-red-500",
};

const sizes = {
  xs: "px-2.5 py-1.5 text-xs rounded-md",
  sm: "px-3 py-2 text-xs rounded-lg",
  md: "px-4 py-2.5 text-sm rounded-lg",
  lg: "px-5 py-3 text-sm rounded-xl",
};

function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99] ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
