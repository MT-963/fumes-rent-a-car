import { Logo } from "@/components/site/logo";

/** The black wordmark on the light theme and the white one on the dark theme. */
export function AdminLogo({ size }: { size: "small" | "large" }) {
  return (
    <>
      <Logo size={size} priority className="dark:hidden" />
      <Logo variant="white" size={size} priority className="hidden dark:block" />
    </>
  );
}
