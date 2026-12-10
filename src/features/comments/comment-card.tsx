import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/ui/badge";
import { capitalize } from "@/lib/text";
import { cn } from "@/lib/utils";

export interface CommentCardProps {
  name: string;
  email: string;
  body: string;
  own?: boolean;
  pending?: boolean;
  actions?: React.ReactNode;
}

export function CommentCard({
  name,
  email,
  body,
  own = false,
  pending = false,
  actions,
}: CommentCardProps) {
  return (
    <article
      aria-busy={pending}
      className={cn(
        "flex gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-opacity",
        pending && "opacity-60",
      )}
    >
      <Avatar name={name} seed={email} />

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-sm leading-snug font-medium">
            {capitalize(name)}
          </h3>
          {own && (
            <Badge variant={pending ? "secondary" : "default"}>
              {pending ? "Sending…" : "You"}
            </Badge>
          )}
          {actions && <div className="ml-auto">{actions}</div>}
        </header>
        <p className="text-xs break-all text-muted-foreground">{email}</p>
        <p className="text-sm leading-relaxed break-words whitespace-pre-line">
          {capitalize(body)}
        </p>
      </div>
    </article>
  );
}
