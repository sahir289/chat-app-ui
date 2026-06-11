"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

import { isPublicMarketingPath } from "@/lib/routes/is-public-marketing-path";

const WIDGET_SCRIPT_SRC =
  "https://api.queriesresolve.com/widget.js?widgetKey=wgt_pm5ny8gftizz8c6wg2x3m2j6";

export function PublicWidgetScript() {
  const pathname = usePathname();

  if (!pathname || !isPublicMarketingPath(pathname)) {
    return null;
  }

  return <Script src={WIDGET_SCRIPT_SRC} strategy="afterInteractive" />;
}
