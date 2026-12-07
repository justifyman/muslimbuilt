import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, initials } from "@/lib/utils";

export function UserAvatar({
  user,
  className,
}: {
  user: { displayName: string; avatarUrl: string | null; username?: string };
  className?: string;
}) {
  return (
    <Avatar className={cn("size-8", className)}>
      {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
      <AvatarFallback className="bg-muted font-semibold text-muted-foreground">
        {initials(user.displayName) || "?"}
      </AvatarFallback>
    </Avatar>
  );
}
