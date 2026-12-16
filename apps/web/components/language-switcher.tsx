"use client";

import { LanguageLinks } from "@/components/language-links";
import { LanguageLinksWithCallback } from "@/components/language-links-with-callback";
import { Suspense } from "react";

export function LanguageSwitcher() {
  return (
    <Suspense fallback={<LanguageLinks callback={null} />}>
      <LanguageLinksWithCallback />
    </Suspense>
  );
}
