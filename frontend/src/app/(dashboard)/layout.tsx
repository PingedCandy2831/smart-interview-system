"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useI18n, I18nProvider } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

const navKeys = [
  { href: "/dashboard", key: "nav.dashboard" as const },
  { href: "/questions", key: "nav.questions" as const },
  { href: "/interviews", key: "nav.interviews" as const },
  { href: "/results", key: "nav.results" as const },
  { href: "/analytics", key: "nav.analytics" as const },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">{children}</main>
      </div>
    </I18nProvider>
  );
}

function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { t, locale, setLocale } = useI18n();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="font-bold text-lg text-blue-600">
          {t("brand.name")}
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {navKeys.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={pathname === item.href ? "default" : "ghost"}
                size="sm"
                className="text-sm"
              >
                {t(item.key)}
              </Button>
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLocale(locale === "zh-CN" ? "en-US" : "zh-CN")}
            className="text-sm text-muted-foreground hover:text-foreground underline"
            aria-label={t("language.toggle")}
          >
            {locale === "zh-CN" ? "EN" : "中文"}
          </button>
          <button
            onClick={toggleTheme}
            className="text-sm text-muted-foreground hover:text-foreground"
            aria-label={t("theme.toggle")}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <span className="text-sm text-muted-foreground">{user?.username}</span>
          <Button variant="outline" size="sm" onClick={() => { logout(); window.location.href = "/login"; }}>
            {t("nav.logout")}
          </Button>
        </div>
      </div>
    </header>
  );
}
