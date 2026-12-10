"use client";

import { useFormStatus } from "react-dom";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";

type ButtonProps = ComponentProps<typeof Button>;

export function PendingSubmitButton({
  children,
  pendingLabel,
  idleIcon,
  ...props
}: ButtonProps & {
  children: ReactNode;
  pendingLabel?: string;
  idleIcon?: ReactNode;
}) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending || props.disabled} {...props}>
      {pending ? (
        <Spinner label={pendingLabel ?? "Working…"} />
      ) : (
        <>
          {idleIcon}
          {children}
        </>
      )}
    </Button>
  );
}
