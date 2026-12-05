"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/authService";

export function useLetsTalkNavigation() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    authService.refreshSession().then((user) => {
      if (active) {
        setIsAuthenticated(Boolean(user));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLetsTalk = useCallback(
    async (topicTitle?: string) => {
      const user = isAuthenticated
        ? authService.getCurrentUser()
        : await authService.refreshSession();

      if (user) {
        if (topicTitle) {
          router.push(`/app/find?topic=${encodeURIComponent(topicTitle.toLowerCase())}`);
        } else {
          router.push("/app");
        }
        return;
      }

      router.push("/login?mode=signup");
    },
    [isAuthenticated, router]
  );

  return { isAuthenticated, handleLetsTalk };
}

