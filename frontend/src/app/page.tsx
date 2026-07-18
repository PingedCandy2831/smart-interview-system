"use client";

import { useI18n, I18nProvider } from "@/lib/i18n";
import { AuthPageToggles } from "@/components/AuthPageToggles";

function HomeContent() {
  const { t } = useI18n();

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <AuthPageToggles />
      <div className="text-center space-y-8 p-8 max-w-2xl">
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white">
          {t("home.title")}
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">
          {t("home.subtitle")}
        </p>
        <div className="flex gap-4 justify-center">
          <a
            href="/login"
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            {t("home.signin")}
          </a>
          <a
            href="/register"
            className="px-8 py-3 border border-gray-300 dark:border-gray-600 rounded-lg font-medium hover:bg-white/50 dark:hover:bg-gray-700/50 transition-colors"
          >
            {t("home.register")}
          </a>
        </div>
        <div className="grid grid-cols-3 gap-6 mt-16 text-sm text-gray-600 dark:text-gray-400">
          <div className="space-y-2">
            <div className="text-2xl font-bold text-blue-600">AI</div>
            <div>{t("home.ai_title")}</div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-bold text-blue-600">Real-time</div>
            <div>{t("home.streaming_title")}</div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-bold text-blue-600">Analytics</div>
            <div>{t("home.analytics_title")}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <I18nProvider>
      <HomeContent />
    </I18nProvider>
  );
}
