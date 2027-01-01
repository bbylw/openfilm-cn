import { useEffect } from "react";
import { usePageMeta, useRoute, useScrollManager } from "./lib/router";
import { DocsPage } from "./pages/DocsPage";
import { LandingPage } from "./pages/LandingPage";
import { NotFound } from "./pages/NotFound";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";

function MissingPage() {
  usePageMeta("未找到页面 · OpenFilm", "这个地址不在时间线上。", "/404");
  return (
    <>
      <SiteHeader />
      <NotFound />
      <SiteFooter />
    </>
  );
}

export function App() {
  const route = useRoute();
  useScrollManager(route);

  useEffect(() => {
    const onNavigate = () => {
      const main = document.getElementById("main");
      if (main && window.location.pathname.startsWith("/docs")) {
        main.focus({ preventScroll: true });
      }
    };
    window.addEventListener("openfilm:navigate", onNavigate);
    return () => window.removeEventListener("openfilm:navigate", onNavigate);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      {route.path === "/" || route.path === "/index.html" ? (
        <LandingPage />
      ) : route.path === "/docs" || route.path.startsWith("/docs/") ? (
        <DocsPage />
      ) : (
        <MissingPage />
      )}
    </>
  );
}
