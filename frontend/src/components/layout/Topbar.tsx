import { Menu, Moon, Sun } from 'lucide-react';

interface Props {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const Topbar = ({ onToggleSidebar, theme, onToggleTheme }: Props) => {
  const buttonClass =
    'w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:bg-bg-hover hover:text-text-primary transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-accent';

  return (
    <header className="h-14 border-b border-border bg-bg flex items-center justify-between px-4 shrink-0">
      <button onClick={onToggleSidebar} aria-label="Toggle sidebar" className={buttonClass}>
        <Menu className="w-4 h-4" />
      </button>

      <button
        onClick={onToggleTheme}
        aria-label={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
        className={buttonClass}
      >
        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>
    </header>
  );
};

export default Topbar;
