import { useState } from 'react';
import { Plus, MessageSquare, LogOut, ChevronsUpDown, Trash2 } from 'lucide-react';
import ButtonNav from './ButtonNav';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useAuthContext } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/types';

interface Props {
  isOpen: boolean;
  conversations: Conversation[];
  activeId: string | null;
  onNewConversation: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onLogout: () => void;
}

function getInitials(email: string): string {
  return email.slice(0, 2).toUpperCase();
}

const Sidebar = ({
  isOpen,
  conversations,
  activeId,
  onNewConversation,
  onSelectConversation,
  onDeleteConversation,
  onLogout,
}: Props) => {
  const { user } = useAuthContext();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  return (
    <TooltipProvider delayDuration={300}>
      <aside
        className={cn(
          'shrink-0 bg-bg-secondary border-r border-border flex flex-col transition-all duration-200 ease-in-out',
          isOpen ? 'w-[260px]' : 'w-[45px]',
        )}
      >
        {/* Header — Logo */}
        <div className="h-14 border-b border-border flex items-center shrink-0 px-3">
          {isOpen ? (
            <span className="font-semibold text-[16px] text-text-primary">Aether</span>
          ) : (
            <div className="flex items-center justify-center text-white text-[12px] font-bold mx-auto select-none">
              A
            </div>
          )}
        </div>

        {/* Nova conversa */}
        <div className="p-2 shrink-0">
          <ButtonNav
            icon={<Plus className="w-4 h-4 shrink-0" />}
            label="Nova conversa"
            sidebarOpen={isOpen}
            onClick={onNewConversation}
          />
        </div>

        {/* Lista de conversas */}
        <nav className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
          {conversations.map((conversation) => (
            <div key={conversation.id} className="group flex items-center gap-0.5">
              <div className="flex-1 min-w-0">
                <ButtonNav
                  icon={<MessageSquare className="w-4 h-4 shrink-0" />}
                  label={conversation.title}
                  isActive={conversation.id === activeId}
                  sidebarOpen={isOpen}
                  onClick={() => onSelectConversation(conversation.id)}
                />
              </div>

              {isOpen && (
                <Popover
                  open={deleteConfirmId === conversation.id}
                  onOpenChange={(open) => setDeleteConfirmId(open ? conversation.id : null)}
                >
                  <PopoverTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Deletar conversa"
                      className="shrink-0 p-1 rounded opacity-0 group-hover:opacity-100 text-text-muted hover:text-text-primary hover:bg-bg transition-all duration-150 focus:outline-none focus-visible:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-56 p-3 bg-bg border border-border shadow-md"
                    side="right"
                    align="center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="text-[13px] text-text-primary font-medium mb-1">
                      Excluir conversa?
                    </p>
                    <p className="text-[12px] text-text-muted mb-3">
                      Esta ação não pode ser desfeita.
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="flex-1 px-3 py-1.5 text-[13px] rounded-[var(--radius)] border border-border text-text-secondary hover:bg-bg-hover transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => {
                          onDeleteConversation(conversation.id);
                          setDeleteConfirmId(null);
                        }}
                        className="flex-1 px-3 py-1.5 text-[13px] rounded-[var(--radius)] bg-red-500 text-white hover:bg-red-600 transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-red-500"
                      >
                        Excluir
                      </button>
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </div>
          ))}
        </nav>

        {/* Footer — Usuário */}
        <div className="border-t border-border p-2 shrink-0">
          <Popover open={isUserMenuOpen} onOpenChange={setIsUserMenuOpen}>
            <PopoverTrigger asChild>
              <button
                aria-label="Menu do usuário"
                className={cn(
                  'flex items-center w-full rounded-[var(--radius)] transition-colors duration-150 hover:bg-bg-hover focus:outline-none focus-visible:ring-1 focus-visible:ring-accent',
                  isOpen ? 'gap-2 px-2 py-2' : 'justify-center p-2',
                )}
              >
                <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-white text-[11px] font-semibold shrink-0 select-none">
                  {user ? getInitials(user.email) : '?'}
                </div>
                {isOpen && (
                  <>
                    <div className="flex flex-col items-start min-w-0 flex-1 text-left">
                      <span className="text-[13px] font-medium text-text-primary truncate w-full leading-tight">
                        {user?.email}
                      </span>
                    </div>
                    <ChevronsUpDown className="w-3.5 h-3.5 text-text-muted shrink-0" />
                  </>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent
              className="w-52 p-1 bg-bg border border-border shadow-md"
              align="start"
              side="top"
            >
              <button
                onClick={onLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-[14px] text-text-secondary hover:bg-bg-hover hover:text-text-primary rounded-[8px] transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              >
                <LogOut className="w-4 h-4" />
                <span>Sair</span>
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </aside>
    </TooltipProvider>
  );
};

export default Sidebar;
