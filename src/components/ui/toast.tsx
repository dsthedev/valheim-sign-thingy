import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { X } from "lucide-react"
import type { ReactNode } from "react"

const toastManager = ToastPrimitive.createToastManager()

export const toast = {
  success(message: string) {
    toastManager.add({ title: message, type: "success" })
  },
  error(message: string) {
    toastManager.add({ title: message, type: "error" })
  },
  info(message: string) {
    toastManager.add({ title: message, type: "info" })
  },
}

function ToastViewport() {
  const { toasts } = ToastPrimitive.useToastManager()

  return (
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport className="fixed inset-x-0 bottom-4 z-[100] mx-auto flex w-full max-w-sm flex-col gap-2 px-4 outline-none">
        {toasts.map((item) => (
          <ToastPrimitive.Root
            key={item.id}
            toast={item}
            className="transition duration-200 data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0 data-[ending-style]:translate-y-2 data-[ending-style]:opacity-0"
          >
            <ToastPrimitive.Content className="flex items-start justify-between gap-3 border border-border bg-popover p-3 text-popover-foreground shadow-lg data-[type=error]:border-destructive">
              <ToastPrimitive.Title className="text-sm font-medium">
                {item.title}
              </ToastPrimitive.Title>
              <ToastPrimitive.Close
                aria-label="Dismiss notification"
                className="-mr-1 -mt-1 inline-flex size-7 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden="true" className="size-4" />
              </ToastPrimitive.Close>
            </ToastPrimitive.Content>
          </ToastPrimitive.Root>
        ))}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <ToastPrimitive.Provider toastManager={toastManager} timeout={3000} limit={4}>
      {children}
      <ToastViewport />
    </ToastPrimitive.Provider>
  )
}