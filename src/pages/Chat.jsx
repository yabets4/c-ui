import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../components/AuthContext';

const Chat = () => {
    const { user } = useAuth();
    const { id: conversationId } = useParams();
    const [searchParams] = useSearchParams();

    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        if (conversationId) {
            fetchMessages(conversationId);
        }
    }, [conversationId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchConversations = async () => {
        try {
            const response = await api.get('/conversations');
            setConversations(response.data);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch conversations', err);
        }
    };

    const fetchMessages = async (id) => {
        try {
            const response = await api.get(`/conversations/${id}`);
            setActiveConversation(response.data);
            setMessages(response.data.messages);
        } catch (err) {
            console.error('Failed to fetch messages', err);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;

        setSending(true);
        try {
            const payload = {
                body: newMessage,
                conversation_id: conversationId,
            };

            // If starting a new conversation from search params
            if (!conversationId) {
                payload.tenant_id = searchParams.get('tenant');
                payload.product_id = searchParams.get('product');
                delete payload.conversation_id;
            }

            const response = await api.post('/messages', payload);
            setMessages([...messages, response.data]);
            setNewMessage('');

            // If it was a new conversation, we'd ideally redirect, but firstOrCreate handles it
            if (!conversationId) {
                fetchConversations();
            }
        } catch (err) {
            console.error('Failed to send message', err);
        } finally {
            setSending(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="flex h-[calc(100vh-120px)] bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden mt-4">
            {/* Inbox Sidebar */}
            <aside className="w-80 border-r border-gray-100 flex flex-col bg-gray-50/30">
                <div className="p-6">
                    <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                        Inbox <span className="text-sm px-2 py-0.5 bg-purple-100 text-purple-600 rounded-lg">{conversations.length}</span>
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto px-4 space-y-2">
                    {conversations.map(conv => (
                        <button
                            key={conv.id}
                            onClick={() => window.location.href = `/messages/${conv.id}`}
                            className={`w-full p-4 rounded-2xl text-left transition-all flex items-center gap-4 ${activeConversation?.id === conv.id ? 'bg-white shadow-lg border border-purple-100 rotate-1' : 'hover:bg-white hover:shadow-md border border-transparent'}`}
                        >
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center font-bold text-purple-600 text-xl">
                                {user?.id === conv.buyer_id ? conv.tenant?.name[0] : conv.buyer?.name[0]}
                            </div>
                            <div className="flex-1 truncate">
                                <div className="font-bold text-gray-800 truncate">
                                    {user?.id === conv.buyer_id ? conv.tenant?.name : conv.buyer?.name}
                                </div>
                                <div className="text-xs text-gray-500 truncate flex items-center gap-1">
                                    {conv.product?.name && <span className="bg-gray-100 px-1 rounded">🛋️ {conv.product.name}</span>}
                                </div>
                            </div>
                        </button>
                    ))}
                    {conversations.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <span className="text-4xl block mb-2">🎈</span>
                            No messages yet.
                        </div>
                    )}
                </div>
            </aside>

            {/* Chat Window */}
            <main className="flex-1 flex flex-col bg-white">
                {activeConversation ? (
                    <>
                        {/* Chat Header */}
                        <header className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                                    {user?.id === activeConversation.buyer_id ? activeConversation.tenant?.name[0] : activeConversation.buyer?.name[0]}
                                </div>
                                <div>
                                    <h3 className="font-black text-gray-900">
                                        {user?.id === activeConversation.buyer_id ? activeConversation.tenant?.name : activeConversation.buyer?.name}
                                    </h3>
                                    <p className="text-xs text-green-500 font-bold flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                        Active Negotiation
                                    </p>
                                </div>
                            </div>
                            {activeConversation.product && (
                                <div className="flex items-center gap-3 bg-gray-50 p-2 pr-4 rounded-2xl border border-gray-100 max-w-[200px]">
                                    <img src={activeConversation.product.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                                    <div className="truncate text-xs font-bold text-gray-600">{activeConversation.product.name}</div>
                                </div>
                            )}
                        </header>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-8 space-y-6">
                            {messages.map(msg => (
                                <div key={msg.id} className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[70%] p-4 rounded-2xl ${msg.sender_id === user.id ? 'bg-gray-900 text-white rounded-tr-none shadow-xl' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                                        <p className="text-sm leading-relaxed">{msg.body}</p>
                                        <div className={`text-[10px] mt-2 opacity-60 ${msg.sender_id === user.id ? 'text-right' : 'text-left'}`}>
                                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <footer className="p-6 bg-gray-50/50">
                            <form onSubmit={handleSendMessage} className="relative flex items-center gap-4 bg-white p-2 pl-6 rounded-3xl border border-gray-200 shadow-sm focus-within:border-purple-400 transition-all">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Ask about dimensions, price, or wood types..."
                                    className="flex-1 bg-transparent py-3 text-sm focus:outline-none font-medium"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim() || sending}
                                    className="h-10 px-6 bg-gray-900 text-white text-xs font-black rounded-2xl hover:bg-black transition-all disabled:opacity-50 active:scale-95"
                                >
                                    {sending ? '...' : 'Send Message 🚀'}
                                </button>
                            </form>
                        </footer>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-gray-400">
                        <div className="w-24 h-24 bg-purple-50 rounded-[2rem] flex items-center justify-center text-5xl mb-6">💬</div>
                        <h3 className="text-2xl font-black text-gray-800 mb-2">Your Negotiations</h3>
                        <p className="max-w-xs mx-auto">Select a conversation from the sidebar to discuss furniture details, custom dimensions, and pricing.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Chat;
