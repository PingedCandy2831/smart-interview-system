"use client";

import { I18nProvider as RawProvider, type Locale, translations, type TranslationKey } from "@/lib/i18n";
import { createContext, useContext, useState, useCallback } from "react";

interface I18nClientProps {
  children: React.ReactNode;
}

export function I18nClient({ children }: I18nClientProps) {
  return <RawProvider>{children}</RawProvider>;
}
