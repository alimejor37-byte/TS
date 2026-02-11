
import React, { useState, useEffect } from 'react';
import { Language, ChatThread, CallType, User } from '../types';
import { STRINGS, MOCK_CHATS } from '../constants';
import VoiceRecorder from './VoiceRecorder';
import AudioMessageBubble from './AudioMessageBubble';
import { StorageService } from '../services/StorageService';

interface Message {
  id: string;
  sender: 'me' | 'partner';
  type: 'text' | 'audio';
  content?: string;
  audioUrl?: string;
  duration?: string;
  timestamp: string;
}

interface MessagesProps {
  lang: Language;
  user: User;
  onStartCall: (type: CallType, partner?: { name: string; avatar: string }) => void;
}

const Messages: React.FC<MessagesProps> = ({ lang, onStartCall, user }) => {
  const t = STRINGS[lang];
  const [activeChat, setActiveChat] = useState<ChatThread | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  
  // Persist messages for demo purposes
  const [chatMessages, setChatMessages] = useState<Record<string, Message[]>>(() => {
    const saved = localStorage.getItem('ts_messages_v1');
    return saved ? JSON.parse(saved) : {
      'c1': [
        { id: '1', sender: 'partner', type: 'text', content: "Hani jit! check hadak l-lien dyal python notes.", timestamp: '10:30' }
      ]
    };
  });

  useEffect(() => {
    localStorage.setItem('ts_messages_v1', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const handleSendText = () => {
    if (!messageInput.trim() || !activeChat) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      type: 'text',
      content: messageInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => ({ ...prev, [activeChat.id]: [...(prev[activeChat.id] || []), newMessage] }));
    setMessageInput('');
  };

  const handleSendAudio = (url: string, duration: string) => {
    if (!activeChat) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      type: 'audio',
      audioUrl: url,
      duration: duration,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => ({ ...prev, [activeChat.id]: [...(prev[activeChat.id] || []), newMessage] }));
    setIsRecording(false);
  };

  return (
    <div className="h-[75vh] flex rounded-[4rem] overflow-hidden border border-white/5 glass shadow-4xl relative">
      {/* Sidebar */}
      <div className={`w-full md:w-80 border-r border-white/5 flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-8 border-b border-white/5 bg-white/5">
          <h2 className="text-3xl font-black text-white tracking-tighter mb-6">{t.messages}</h2>
          <input type="text" placeholder="Search peers..." className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-xs text-white focus:ring-2 focus:ring-orange-500/40 outline-none" />
        </div>
        <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-3">
          {MOCK_CHATS.map(chat => (
            <button 
              key={chat.id} 
              onClick={() => setActiveChat(chat as any)}
              className={`w-full p-5 flex items-center gap-4 rounded-[2.5rem] transition-all tap-scale ${activeChat?.id === chat.id ? 'bg-orange-500/10 border border-orange-500/20 active-glow' : 'hover:bg-white/5 border border-transparent'}`}
            >
              <div className="relative">
                <img src={chat.partnerAvatar} className="w-14 h-14 rounded-2xl object-cover" alt="avatar" />
                {chat.unread && <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 border-4 border-black rounded-full shadow-[0_0_10px_#ff6a00]"></div>}
              </div>
              <div className="text-left overflow-hidden">
                <h4 className="font-black text-white text-sm truncate">{chat.partnerName}</h4>
                <p className="text-[10px] text-slate-500 font-bold truncate">{chat.lastMessage}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`flex-1 flex flex-col bg-black/40 ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
        {activeChat ? (
          <>
            <div className="p-8 border-b border-white/5 flex items-center justify-between glass z-10">
               <div className="flex items-center gap-4">
                  <button onClick={() => setActiveChat(null)} className="md:hidden text-2xl">🔙</button>
                  <img src={activeChat.partnerAvatar} className="w-12 h-12 rounded-2xl border-2 border-orange-500/20" alt="partner" />
                  <div>
                    <h4 className="font-black text-white leading-tight">{activeChat.partnerName}</h4>
                    <p className="text-[10px] font-black uppercase text-emerald-500 tracking-widest">Online Now</p>
                  </div>
               </div>
               <div className="flex gap-4">
                  <button onClick={() => onStartCall('audio', {name: activeChat.partnerName, avatar: activeChat.partnerAvatar})} className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-xl hover:bg-orange-500/10 text-orange-400 transition-all tap-scale active-glow">🎙️</button>
                  <button onClick={() => onStartCall('video', {name: activeChat.partnerName, avatar: activeChat.partnerAvatar})} className="w-12 h-12 rounded-2xl glass flex items-center justify-center text-xl hover:bg-orange-500/10 text-orange-400 transition-all tap-scale active-glow">📹</button>
               </div>
            </div>
            
            <div className="flex-1 p-10 overflow-y-auto flex flex-col space-y-6 custom-scroll bg-[radial-gradient(circle_at_top_right,rgba(255,106,0,0.02),transparent)]">
               {(chatMessages[activeChat.id] || []).map((msg) => (
                 <div key={msg.id} className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}>
                   {msg.type === 'text' ? (
                     <div className={`max-w-[80%] p-6 rounded-[2.5rem] ${msg.sender === 'me' ? 'premium-gradient text-white rounded-tr-none shadow-xl' : 'bg-white/5 text-slate-200 border border-white/10 rounded-tl-none'}`}>
                        <p className="text-sm font-bold leading-relaxed">{msg.content}</p>
                     </div>
                   ) : (
                     <AudioMessageBubble audioUrl={msg.audioUrl!} duration={msg.duration!} isMe={msg.sender === 'me'} />
                   )}
                   <span className="text-[8px] font-black text-slate-600 uppercase mt-2 px-2">{msg.timestamp}</span>
                 </div>
               ))}
            </div>
            
            <div className="p-8 border-t border-white/5 bg-black/20">
              {isRecording ? (
                <VoiceRecorder onSend={handleSendAudio} onCancel={() => setIsRecording(false)} />
              ) : (
                <div className="flex items-center gap-4">
                  <button className="w-14 h-14 rounded-2xl glass flex items-center justify-center text-2xl hover:bg-white/10 transition-all tap-scale">📎</button>
                  <div className="flex-1 relative">
                    <input 
                      type="text" 
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                      placeholder="Type something amazing..." 
                      className="w-full bg-white/5 border border-white/10 rounded-3xl py-5 px-8 focus:ring-2 focus:ring-orange-500/40 text-white outline-none font-medium text-sm" 
                    />
                  </div>
                  
                  {messageInput.trim() ? (
                    <button onClick={handleSendText} className="w-16 h-16 rounded-2xl premium-gradient text-white flex items-center justify-center text-2xl shadow-xl tap-scale active-glow">🚀</button>
                  ) : (
                    <button onClick={() => setIsRecording(true)} className="w-16 h-16 rounded-2xl bg-orange-600/10 border border-orange-500/20 text-orange-500 flex items-center justify-center text-2xl hover:bg-orange-500 hover:text-white transition-all tap-scale active-glow">🎙️</button>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 opacity-30">
             <div className="w-24 h-24 rounded-[2.5rem] border-4 border-orange-500 flex items-center justify-center text-6xl mb-8">💬</div>
             <h3 className="text-3xl font-black text-white">Direct Connect</h3>
             <p className="mt-2 font-medium text-slate-500">Pick a peer to start collaborating.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
