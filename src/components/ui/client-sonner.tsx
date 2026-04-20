"use client";

import { useEffect, useState } from "react";
import { Toaster as SonnerToaster } from "sonner";

/**
 * Client-only Toaster wrapper.
 * Sonner's Toaster may fail to render during SSR in TanStack Start (Vinxi/Nitro).
 * This wrapper delays rendering until after the first client-side mount,
 * ensuring the Toaster DOM element is always present.
 */
export function ClientToaster(props: React.ComponentProps<typeof SonnerToaster>) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return <SonnerToaster {...props} />;
}
