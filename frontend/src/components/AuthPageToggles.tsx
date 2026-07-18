"use client";

import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/hooks/useTheme";
import { Sun, Moon } from "lucide-react";

export function AuthPageToggles() {
  const { t, locale, setLocale } = useI18n();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
      <button
        onClick={toggleTheme}
        className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
        aria-label={t("theme.toggle")}
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
      <button
        onClick={() => setLocale(locale === "zh-CN" ? "en-US" : "zh-CN")}
        className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
        aria-label={t("language.toggle")}
      >
        {locale === "zh-CN" ? "EN" : "中文"}
      </button>
    </div>
  );
}
