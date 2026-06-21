import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ButtonNavProps {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  sidebarOpen: boolean;
  onClick: () => void;
  className?: string;
}

const ButtonNav = ({ icon, label, isActive = false, sidebarOpen, onClick, className }: ButtonNavProps) => {
  const button = (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn(
        'flex items-center w-full rounded-[var(--radius)] transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent',
        sidebarOpen ? 'gap-2 px-3 py-2' : 'justify-center p-2',
        isActive
          ? 'bg-bg-hover text-text-primary font-medium'
          : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary',
        className,
      )}
    >
      {icon}
      {sidebarOpen && <span className="truncate text-[14px]">{label}</span>}
    </button>
  );

  if (sidebarOpen) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
};

export default ButtonNav;
