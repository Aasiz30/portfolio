import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Search, 
  Trash2, 
  Archive, 
  CheckCircle2, 
  Mail, 
  ArrowUpRight, 
  Clock, 
  RefreshCw,
  Inbox,
  Filter
} from 'lucide-react';
import { Message } from '../../types';
import { getMessages, markMessageRead, archiveMessage, deleteMessage } from '../../services/api';

export const AdminMessagesPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<'all' | 'unread' | 'archived'>('all');
  const [search, setSearch] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const data = await getMessages(true);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Inquiries & Messages | Admin Panel';
    loadMessages();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_messages_v1') {
        loadMessages();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const handleToggleRead = async (msg: Message) => {
    const newRead = !msg.read;
    await markMessageRead(msg.id!, newRead);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: newRead } : m)));
    if (selectedMessage?.id === msg.id) {
      setSelectedMessage((prev) => prev ? { ...prev, read: newRead } : null);
    }
  };

  const handleToggleArchive = async (msg: Message) => {
    const newArchived = !msg.archived;
    await archiveMessage(msg.id!, newArchived);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, archived: newArchived } : m)));
    if (selectedMessage?.id === msg.id) {
      setSelectedMessage((prev) => prev ? { ...prev, archived: newArchived } : null);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (selectedMessage?.id === id) {
      setSelectedMessage(null);
    }
  };

  const filteredMessages = messages.filter((m) => {
    if (filterMode === 'unread') {
      if (m.read || m.archived) return false;
    } else if (filterMode === 'archived') {
      if (!m.archived) return false;
    } else {
      // 'all' active messages (excluding archived)
      if (m.archived) return false;
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q) ||
        (m.service_type && m.service_type.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Inbound Leads
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Client Inquiries
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Review and respond to submissions from the public Contact form.
          </p>
        </div>

        <button
          type="button"
          onClick={loadMessages}
          className="px-4 py-2.5 bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white text-xs font-mono uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition-all cursor-pointer ${
              filterMode === 'all'
                ? 'bg-[#0066FF] text-white border-[#0066FF] font-bold'
                : 'bg-black text-zinc-400 border-white/10 hover:border-white/30'
            }`}
          >
            Active Inbox ({messages.filter((m) => !m.archived).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('unread')}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition-all cursor-pointer ${
              filterMode === 'unread'
                ? 'bg-[#0066FF] text-white border-[#0066FF] font-bold'
                : 'bg-black text-zinc-400 border-white/10 hover:border-white/30'
            }`}
          >
            Unread ({messages.filter((m) => !m.read && !m.archived).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('archived')}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider border transition-all cursor-pointer ${
              filterMode === 'archived'
                ? 'bg-[#0066FF] text-white border-[#0066FF] font-bold'
                : 'bg-black text-zinc-400 border-white/10 hover:border-white/30'
            }`}
          >
            Archived ({messages.filter((m) => m.archived).length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by name, email..."
            className="w-full pl-9 pr-4 py-2 bg-[#111111] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-hidden focus:border-[#0066FF] font-mono"
          />
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Main Messages List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-[#111111] border border-white/10 animate-pulse" />
          ))}
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="p-16 bg-[#111111] border border-white/10 text-center space-y-3">
          <Inbox className="w-8 h-8 text-zinc-600 mx-auto" />
          <div className="text-xs font-mono uppercase text-zinc-400">
            No messages found in this view
          </div>
          <p className="text-[11px] text-zinc-500 max-w-sm mx-auto font-light">
            When potential clients submit the public contact form, their inquiries will land here in real time.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMessages.map((msg) => (
            <div
              key={msg.id}
              onClick={() => {
                setSelectedMessage(msg);
                if (!msg.read) handleToggleRead(msg);
              }}
              className={`p-5 sm:p-6 bg-[#111111] border transition-all cursor-pointer space-y-4 hover:border-zinc-500 ${
                !msg.read ? 'border-[#0066FF] bg-blue-500/[0.04]' : 'border-white/10'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 shrink-0 ${!msg.read ? 'bg-[#0066FF]' : 'bg-transparent'}`} />
                  <span className="font-display font-bold uppercase text-sm text-white">
                    {msg.name}
                  </span>
                  <span className="text-xs font-mono text-zinc-400">
                    &lt;{msg.email}&gt;
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-zinc-500" />
                    <span>{msg.created_at ? new Date(msg.created_at).toLocaleString() : 'Recent'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                <span className="px-2 py-0.5 bg-black border border-white/10 text-zinc-300">
                  Type: {msg.service_type || 'General'}
                </span>
                <span className="px-2 py-0.5 bg-black border border-white/10 text-[#0066FF]">
                  Budget: {msg.budget_range || 'Flexible'}
                </span>
              </div>

              <p className="text-xs text-zinc-300 font-light leading-relaxed">
                {msg.message}
              </p>

              {/* Action Toolbar */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleRead(msg);
                    }}
                    className="text-zinc-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 ${msg.read ? 'text-emerald-400' : 'text-zinc-500'}`} />
                    <span>{msg.read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleArchive(msg);
                    }}
                    className="text-zinc-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{msg.archived ? 'Restore' : 'Archive'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(msg.id!);
                    }}
                    className="text-zinc-400 hover:text-red-400 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent('Regarding your project inquiry')}`}
                  onClick={(e) => e.stopPropagation()}
                  className="px-3 py-1 bg-[#0066FF] hover:bg-blue-600 text-white font-bold flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Direct Reply</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
