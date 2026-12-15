import { APP_NAME } from '@/constants/app.constants';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  mark?: React.ReactNode;
  name?: string;
}

export function Logo({ className, mark, name = APP_NAME }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2 font-heading font-semibold', className)}>
      <span
        aria-hidden="true"
        className="inline-flex size-7 items-center justify-center overflow-hidden rounded-lg border border-primary/20 bg-primary/10"
      >
        {mark ?? <span className="size-2.5 rounded-sm bg-primary" />}
      </span>
      <span>{name}</span>
    </span>
  );
}
