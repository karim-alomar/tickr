"use client";

import { LanguageLinks } from "@/components/language-links";
import { CALLBACK_PARAM } from "@/config/constants/callback";
import { useSearchParams } from "next/navigation";

export function LanguageLinksWithCallback() {
  return <LanguageLinks callback={useSearchParams().get(CALLBACK_PARAM)} />;
}
