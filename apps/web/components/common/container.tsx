"use client";

import { PageHeading } from "@/components/layout/page-heading";
import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";
import { TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  title?: string;
  description?: string;
  isLoading?: boolean;
  skeleton?: ReactNode;
  isError?: boolean;
  errorTitle?: string;
  errorDescription?: string;
  onRetry?: () => void;
  className?: string;
};

export function Container({
  children,
  title,
  description,
  isLoading = false,
  skeleton,
  isError = false,
  errorTitle,
  errorDescription,
  onRetry,
  className,
}: ContainerProps) {
  const t = useTranslations("common");
  let content = children;

  if (isError) {
    const message = (
      <StateMessage
        icon={TriangleAlertIcon}
        title={errorTitle ?? t("errorTitle")}
        description={errorDescription ?? t("genericError")}
      >
        {onRetry && <Button onClick={onRetry}>{t("retry")}</Button>}
      </StateMessage>
    );
    content = title ? <Card>{message}</Card> : message;
  } else if (isLoading) {
    content = (
      <div role="status" aria-label={t("loading")}>
        {skeleton ?? <Skeleton className="h-72 w-full" />}
      </div>
    );
  }

  return (
    <section className={cn("grid min-w-0 content-start gap-6", className)}>
      {title && <PageHeading title={title} description={description} />}
      {content}
    </section>
  );
}
