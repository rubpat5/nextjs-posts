import { Avatar } from "@/components/avatar";

export function Author({ userId }: { userId: number }) {
  return (
    <span className="flex items-center gap-2 text-sm text-muted-foreground">
      <Avatar name={`A ${userId}`} seed={`author-${userId * 47}`} size="sm" />
      Author {userId}
    </span>
  );
}
