import { createContext, use, useEffect, useState } from "react";
import type { PropsWithChildren } from "react";

import { Toast } from "@/components/ui/Toast";

const visibleMs = 4000;

type ShowToast = (message: string) => void;

const ToastContext = createContext<ShowToast | null>(null);

// Returns a function that shows a message for a few seconds
export function useToast(): ShowToast {
  const showToast = use(ToastContext);

  if (!showToast) {
    throw new Error("useToast must be used inside <ToastProvider>");
  }

  return showToast;
}

// Wraps the whole app, so a toast stays visible when the screen changes
export function ToastProvider({ children }: PropsWithChildren) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeout = setTimeout(() => setMessage(""), visibleMs);

    return () => clearTimeout(timeout);
  }, [message]);

  return (
    <ToastContext value={setMessage}>
      {children}
      {message !== "" && <Toast message={message} />}
    </ToastContext>
  );
}
