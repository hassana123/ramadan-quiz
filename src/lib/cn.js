// Joins class names and skips empty ones: cn("a", isOpen && "b")
export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}
