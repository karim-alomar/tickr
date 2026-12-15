"use client";

import Link from "next/link";
import { useSession } from "@/components/session-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";

export function AccountNav() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="flex items-center gap-3" aria-hidden="true">
        <Skeleton className="h-4 w-10" />
        <Skeleton className="h-8 w-16" />
      </div>
    );
  }

  if (session && !session.user.isAnonymous) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span>{session.user.name}</span>
        <Button variant="outline" onClick={() => authClient.signOut()}>
          Log out
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {session && <span className="text-muted-foreground">Guest</span>}
      <Link href="/login" className={buttonVariants()}>
        Log in
      </Link>
    </div>
  );
}
