"use client";

import { useLayoutEffect } from "react";
import { applyTheme, getStoredTheme } from "@/lib/theme";

export function ThemeInitializer() {
  useLayoutEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  return null;
}
