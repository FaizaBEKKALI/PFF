import { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft, MessageSquare, Clock, User, Check, CheckCheck } from 'lucide-react';
import api from '../lib/api';
import useAuthStore from '../stores/authStore';

export default function ChatPage() {
  const { user } = useAuthStore();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  
  const messagesEndRef = useRef(null);

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch all user chat rooms
  const fetchChats = async (selectFirst = false) => {
    try {
      const { data } = await api.get('/chats');
      setChats(data);
      if (selectFirst && data.length > 0 && !activeChat) {
        handleSelectChat(data[0]);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des discussions', err);
    } finally {
      setLoadingChats(false);
    }
  };

  // Poll for new messages/chats periodically
  useEffect(() => {
    fetchChats(true);
    const interval = setInterval(() => {
      fetchChats(false);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Poll for messages in the active chat room
  useEffect(() => {
    if (!activeChat) return;
    
    const fetchMessages = async () => {
      try {
        const { data } = await api.get(`/chats/${activeChat.id}`);
        setMessages(data.messages || []);
      } catch (err) {
        console.error('Erreur lors du chargement des messages', err);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [activeChat]);

  const handleSelectChat = async (chat) => {
    setActiveChat(chat);
    setLoadingMessages(true);
    try {
      const { data } = await api.get(`/chats/${chat.id}`);
      setMessages(data.messages || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat || sending) return;

    setSending(true);
    const textToSend = newMessage;
    setNewMessage(''); // clear input early for UX

    try {
      const { data } = await api.post(`/chats/${activeChat.id}/messages`, {
        body: textToSend
      });
      setMessages(prev => [...prev, data]);
      fetchChats(false);
    } catch (err) {
      console.error('Erreur lors de l\'envoi du message', err);
      alert('Impossible d\'envoyer le message');
    } finally {
      setSending(false);
    }
  };

  const getChatPartner = (chat) => {
    if (user?.role === 'doctor') {
      return {
        name: chat.patient?.user?.name || 'Patient',
        initial: chat.patient?.user?.name?.[0] || 'P',
        role: 'Patient'
      };
    } else {
      return {
        name: chat.doctor?.user?.name || 'Médecin',
        initial: chat.doctor?.user?.name?.[0] || 'M',
        role: chat.doctor?.specialty?.name_fr || 'Médecin'
      };
    }
  };

  return (
    <div className="h-[calc(100vh-10rem)] min-h-[500px] bg-white rounded-2xl border border-gray-100 shadow-sm flex overflow-hidden">
      {/* Chats sidebar list */}
      <div className={`w-full lg:w-80 border-r border-gray-100 flex flex-col ${activeChat ? 'hidden lg:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare className="text-primary-500" size={20} />
            Discussions
          </h2>
          <span className="px-2.5 py-0.5 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full">
            {chats.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {loadingChats && chats.length === 0 ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : chats.length === 0 ? (
            <div className="text-center py-12 px-4 text-gray-400">
              <MessageSquare className="mx-auto mb-3 opacity-30" size={32} />
              <p className="text-sm">Aucune discussion active</p>
              <p className="text-xs text-gray-400 mt-1">Contactez un médecin depuis son profil pour commencer.</p>
            </div>
          ) : (
            chats.map((chat) => {
              const partner = getChatPartner(chat);
              const isSelected = activeChat?.id === chat.id;
              const hasUnread = chat.latest_message && chat.latest_message.sender_id !== user?.id && !chat.latest_message.read_at;

              return (
                <button
                  key={chat.id}
                  onClick={() => handleSelectChat(chat)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 ${
                    isSelected
                      ? 'bg-primary-50 text-primary-900'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0 ${
                    isSelected ? 'bg-primary-500 text-white shadow-md shadow-primary-200' : 'bg-primary-100 text-primary-700'
                  }`}>
                    {partner.initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm truncate text-gray-900">{partner.name}</p>
                      {chat.latest_message && (
                        <span className="text-[10px] text-gray-400">
                          {new Date(chat.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs truncate ${hasUnread ? 'text-gray-900 font-bold' : 'text-gray-400'} mt-0.5`}>
                      {chat.latest_message ? chat.latest_message.body : 'Aucun message'}
                    </p>
                  </div>
                  {hasUnread && (
                    <span className="w-2.5 h-2.5 bg-primary-500 rounded-full flex-shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Message space */}
      <div className={`flex-1 flex flex-col bg-gray-50/50 ${!activeChat ? 'hidden lg:flex' : 'flex'}`}>
        {activeChat ? (
          <>
            {/* Header */}
            <div className="h-16 bg-white border-b border-gray-100 px-4 lg:px-6 flex items-center gap-3 flex-shrink-0">
              <button
                onClick={() => setActiveChat(null)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg text-gray-500"
              >
                <ArrowLeft size={20} />
              </button>
              
              <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-xl flex items-center justify-center font-bold text-md">
                {getChatPartner(activeChat).initial}
              </div>

              <div>
                <p className="font-semibold text-gray-900 text-sm">{getChatPartner(activeChat).name}</p>
                <p className="text-[10px] text-primary-500 font-medium">{getChatPartner(activeChat).role}</p>
              </div>
            </div>

            {/* Message list */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
              {loadingMessages ? (
                <div className="flex justify-center items-center h-full">
                  <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-20 text-gray-400">
                  <MessageSquare className="mx-auto mb-3 opacity-20" size={32} />
                  <p className="text-sm">Envoyez un message pour commencer la discussion.</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwn = msg.sender_id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                        isOwn 
                          ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-tr-none' 
                          : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                      }`}>
                        <p className="leading-relaxed break-words">{msg.body}</p>
                        <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-70">
                          <Clock size={10} className="inline" />
                          <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {isOwn && (
                            msg.read_at ? <CheckCheck size={11} className="text-green-200" /> : <Check size={11} />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input field */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex gap-3 flex-shrink-0">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Rédigez votre message..."
                disabled={sending}
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:bg-white transition-all"
              />
              <button
                type="submit"
                disabled={!newMessage.trim() || sending}
                className="w-11 h-11 bg-primary-500 text-white rounded-xl flex items-center justify-center hover:bg-primary-600 transition-all disabled:opacity-50 disabled:hover:bg-primary-500 shadow-md shadow-primary-200 flex-shrink-0"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
            <MessageSquare className="opacity-10 mb-4" size={64} />
            <h3 className="font-bold text-gray-700 text-lg">Votre Messagerie</h3>
            <p className="text-sm text-gray-400 mt-1 max-w-sm text-center">Sélectionnez une discussion à gauche pour commencer à échanger avec votre professionnel de santé ou patient.</p>
          </div>
        )}
      </div>
    </div>
  );
}
