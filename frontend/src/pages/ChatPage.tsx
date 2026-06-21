import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatInput from '@/components/chat/ChatInput';
import MessageList from '@/components/chat/MessageList';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import { useAuthContext } from '@/context/AuthContext';
import { useChat } from '@/hooks/useChat';
import { useTheme } from '@/hooks/useTheme';

const ChatPage = () => {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuthContext();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const {
    conversations,
    activeId,
    activeConversation,
    isStreaming,
    selectedModel,
    setSelectedModel,
    newConversation,
    selectConversation,
    deleteConversation,
    sendMessage,
    stopStreaming,
  } = useChat();

  function handleLogout(): void {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex h-screen bg-bg overflow-hidden font-sans">
      <Sidebar
        isOpen={isSidebarOpen}
        conversations={conversations}
        activeId={activeId}
        onNewConversation={newConversation}
        onSelectConversation={selectConversation}
        onDeleteConversation={deleteConversation}
        onLogout={handleLogout}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <Topbar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className="flex-1 flex flex-col overflow-hidden">
          <MessageList
            messages={activeConversation?.messages ?? []}
            isStreaming={isStreaming}
            onSuggestionClick={sendMessage}
          />

          <div className="px-4 pb-6 pt-2 shrink-0">
            <div className="max-w-[720px] mx-auto">
              <ChatInput
                onSend={sendMessage}
                onStop={stopStreaming}
                isStreaming={isStreaming}
                selectedModel={selectedModel}
                onModelChange={setSelectedModel}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChatPage;
