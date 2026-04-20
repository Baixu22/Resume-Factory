import { useLocale } from "@/i18n/compat/client";

export default function GoDashboard({
  children,
  type = "dashboard",
}: {
  children: React.ReactNode;
  type?: "dashboard" | "templates" | "resumes";
}) {
  const locale = useLocale();

  const routeMap = {
    dashboard: "/app/dashboard",
    resumes: "/app/dashboard/resumes",
    templates: "/app/dashboard/templates"
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        // Use full page navigation to avoid AnimatePresence + React DOM
        // reconciliation errors (insertBefore). The Dashboard layout uses
        // AnimatePresence for sidebar/dock transitions — client-side routing
        // keeps exit-animation nodes alive which conflicts with React unmounting.
        window.location.href = routeMap[type];
      }}
    >
      {children}
    </form>
  );
}
