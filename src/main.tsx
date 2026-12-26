import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { ErrorBoundary } from "@sentry/react";
import { initializeErrorReporting } from "./lib/error-reporting";
import App from "./App.tsx";
import "./index.css";

initializeErrorReporting();

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <ErrorBoundary fallback={
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-2xl font-semibold">Something went wrong / Algo salió mal</h1>
        <p>Please reload the page. / Vuelva a cargar la página.</p>
        <button className="rounded-md bg-primary px-6 py-3 text-primary-foreground" onClick={() => window.location.reload()}>
          Reload page / Recargar página
        </button>
      </main>
    }>
      <App />
    </ErrorBoundary>
  </HelmetProvider>,
);
