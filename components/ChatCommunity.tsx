
import React, { useState, useRef, useEffect } from 'react';
import { User, ChatMessage, Contact } from '../types';

interface ChatCommunityProps {
  user: User;
  onUpdateUser: (u: User) => void;
}

const AVATAR_COLORS = [
  'bg-emerald-500', 'bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-violet-500', 'bg-indigo-500'
];

const QUICK_EMOJIS = ['😊', '😂', '❤️', '👍', '🔥', '👏', '🙌', '😮', '🤔', '😢', '✨', '🎓'];

const GLOBAL_MESSAGES_KEY = 'eduverse-global-messages-v2';

const ChatCommunity: React.FC<ChatCommunityProps> = ({ user, onUpdateUser }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [activeContactPhone, setActiveContactPhone] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  
  // New Contact Form State (Simplified: removed newAvatarUrl)
  const [newPhone, setNewPhone] = useState('');
  const [newName, setNewName] = useState('');
  
  // File state (for message attachments)
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedMimeType, setAttachedMimeType] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userDpRef = useRef<HTMLInputElement>(null);

  const contactsKey = `eduverse-contacts-${user.phone}`;

  useEffect(() => {
    const loadData = () => {
      const savedMessages = localStorage.getItem(GLOBAL_MESSAGES_KEY);
      const savedContacts = localStorage.getItem(contactsKey);
      
      if (savedMessages) setMessages(JSON.parse(savedMessages));
      if (savedContacts) setContacts(JSON.parse(savedContacts));
    };

    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, [user.phone, contactsKey]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeContactPhone, messages]);

  const handleMessageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedMimeType(file.type);
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        setAttachedImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUserDpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const newUser = { ...user, avatarUrl: reader.result as string };
        onUpdateUser(newUser);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPhone.length < 10 || !newName.trim()) return;
    
    if (contacts.find(c => c.phone === newPhone)) {
      alert("Contact already exists!");
      return;
    }

    const newContact: Contact = {
      phone: newPhone,
      name: newName,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
    };

    const updatedContacts = [newContact, ...contacts];
    setContacts(updatedContacts);
    localStorage.setItem(contactsKey, JSON.stringify(updatedContacts));
    
    setNewPhone('');
    setNewName('');
    setShowAddContact(false);
    setActiveContactPhone(newContact.phone);
  };

  const handleSend = () => {
    if ((!input.trim() && !attachedImage) || !activeContactPhone) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderPhone: user.phone,
      senderAvatarUrl: user.avatarUrl,
      receiverPhone: activeContactPhone,
      content: input,
      timestamp: Date.now(),
      imageUrl: attachedImage ? `data:${attachedMimeType};base64,${attachedImage}` : undefined
    };

    const currentGlobalData = localStorage.getItem(GLOBAL_MESSAGES_KEY);
    const allMsgs = currentGlobalData ? JSON.parse(currentGlobalData) : [];
    const updatedMessages = [...allMsgs, newMessage];
    
    localStorage.setItem(GLOBAL_MESSAGES_KEY, JSON.stringify(updatedMessages));
    setMessages(updatedMessages);
    
    setInput('');
    setAttachedImage(null);
    setAttachedMimeType(null);
    setShowEmojis(false);
  };

  const addEmoji = (emoji: string) => {
    setInput(prev => prev + emoji);
  };

  const filteredMessages = messages.filter(m => 
    (m.senderPhone === user.phone && m.receiverPhone === activeContactPhone) ||
    (m.senderPhone === activeContactPhone && m.receiverPhone === user.phone)
  );

  const activeContact = contacts.find(c => c.phone === activeContactPhone);

  const Avatar = ({ contact, size = "w-12 h-12", textVisible = true, overrideUrl }: { contact?: Contact | User, size?: string, textVisible?: boolean, overrideUrl?: string }) => {
    if (!contact && !overrideUrl) return null;
    const name = (contact as Contact)?.name || (contact as User)?.name || "U";
    const avatarUrl = overrideUrl || contact?.avatarUrl;
    const color = (contact as Contact)?.avatarColor || 'bg-indigo-600';

    return (
      <div className={`${size} rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center text-white font-bold shadow-sm ${avatarUrl ? 'bg-slate-200' : color}`}>
        {avatarUrl ? (
          <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          textVisible ? name.charAt(0).toUpperCase() : null
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-140px)] bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xl animate-in fade-in duration-300">
      {/* Contacts List */}
      <div className={`w-full md:w-80 border-r border-slate-200 flex flex-col bg-white ${activeContactPhone ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => setShowProfileSettings(true)} className="relative group">
               <Avatar contact={user} size="w-10 h-10" />
               <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-full transition-opacity">
                  <span className="text-[10px] text-white">⚙️</span>
               </div>
            </button>
            <div className="flex flex-col">
              <h3 className="font-bold text-slate-800 text-sm">Chats</h3>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-tighter">Connected</span>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setShowAddContact(true)}
            className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-md hover:bg-indigo-700 transition-all"
          >
            <span className="text-xl">+</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts.length === 0 ? (
            <div className="p-10 text-center">
              <span className="text-4xl block mb-4 opacity-20">💬</span>
              <p className="text-sm text-slate-400">Click + to add a friend's phone number and start chatting.</p>
            </div>
          ) : (
            contacts.map(contact => (
              <button
                key={contact.phone}
                onClick={() => setActiveContactPhone(contact.phone)}
                className={`w-full p-4 flex items-center gap-3 border-b border-slate-50 transition-colors ${activeContactPhone === contact.phone ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
              >
                <Avatar contact={contact} />
                <div className="text-left flex-1 min-w-0">
                  <p className="font-bold text-slate-800 truncate">{contact.name}</p>
                  <p className="text-xs text-slate-400 truncate">{contact.phone}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={`flex-1 flex flex-col bg-[#e5ddd5] ${!activeContactPhone ? 'hidden md:flex' : 'flex'}`}>
        {activeContactPhone && activeContact ? (
          <>
            {/* Header */}
            <div className="bg-[#075e54] text-white p-2.5 flex items-center gap-3 shadow-md z-10">
              <button onClick={() => setActiveContactPhone(null)} className="md:hidden p-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <Avatar contact={activeContact} size="w-10 h-10" />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-sm truncate">{activeContact.name}</h3>
                <p className="text-[10px] text-emerald-300">Online • End-to-end Encrypted</p>
              </div>
            </div>

            {/* Messages Content */}
            <div 
              className="flex-1 overflow-y-auto p-4 space-y-4"
              style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: 'contain', backgroundColor: '#e5ddd5' }}
            >
              {filteredMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full opacity-40 italic text-slate-700">
                   <p className="text-sm bg-white/90 px-6 py-2 rounded-full shadow-sm">Start the conversation</p>
                </div>
              ) : (
                filteredMessages.map((msg, index) => {
                  const isMe = msg.senderPhone === user.phone;
                  const showAvatar = index === 0 || filteredMessages[index-1].senderPhone !== msg.senderPhone;
                  
                  return (
                    <div key={msg.id} className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className="w-8 h-8 flex-shrink-0">
                        {showAvatar && (
                          <Avatar 
                            contact={isMe ? user : activeContact} 
                            overrideUrl={msg.senderAvatarUrl}
                            size="w-8 h-8" 
                            textVisible={false} 
                          />
                        )}
                      </div>

                      <div className={`relative p-2.5 shadow-sm max-w-[80%] ${
                        isMe 
                          ? 'bg-[#dcf8c6] text-slate-800 rounded-2xl rounded-tr-none' 
                          : 'bg-white text-slate-800 rounded-2xl rounded-tl-none'
                      }`}>
                        {msg.imageUrl && (
                          <div className="mb-2 rounded-xl overflow-hidden border border-black/5 bg-black/5">
                            <img src={msg.imageUrl} alt="Shared attachment" className="w-full max-h-64 object-cover" />
                          </div>
                        )}
                        {msg.content && <p className="text-sm px-1 leading-relaxed whitespace-pre-wrap">{msg.content}</p>}
                        <div className="flex justify-end mt-1 px-1">
                          <span className="text-[8px] text-slate-400 font-medium">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        {showAvatar && (
                           <div className={`absolute top-0 w-3 h-3 ${
                            isMe ? 'right-[-6px] bg-[#dcf8c6]' : 'left-[-6px] bg-white'
                          }`} style={{ clipPath: isMe ? 'polygon(0 0, 0 100%, 100% 0)' : 'polygon(100% 0, 100% 100%, 0 0)' }}></div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Bar */}
            <div className="bg-[#f0f2f5] p-2 flex flex-col gap-2 relative">
              {attachedImage && (
                <div className="px-2 pt-2 animate-in slide-in-from-bottom-2">
                  <div className="relative inline-block">
                    <img src={`data:${attachedMimeType};base64,${attachedImage}`} className="h-20 w-20 object-cover rounded-xl border-2 border-white shadow-md" alt="Preview" />
                    <button onClick={() => setAttachedImage(null)} className="absolute -top-2 -right-2 bg-rose-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] shadow-sm border-2 border-[#f0f2f5]">✕</button>
                  </div>
                </div>
              )}

              {showEmojis && (
                <div className="bg-white p-3 rounded-2xl shadow-lg border border-slate-200 flex flex-wrap gap-2 animate-in zoom-in duration-200 mb-1">
                  {QUICK_EMOJIS.map(emoji => (
                    <button key={emoji} onClick={() => addEmoji(emoji)} className="text-2xl hover:scale-125 transition-transform p-1">{emoji}</button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 px-1">
                <button onClick={() => setShowEmojis(!showEmojis)} className={`w-10 h-10 flex items-center justify-center text-xl rounded-full transition-colors ${showEmojis ? 'bg-indigo-100 text-indigo-600' : 'text-slate-500 hover:bg-slate-200'}`}>😊</button>
                <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 flex items-center justify-center text-xl text-slate-500 rounded-full hover:bg-slate-200 transition-colors">📎</button>
                <input type="file" ref={fileInputRef} onChange={handleMessageFileChange} className="hidden" accept="image/*" />
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type a message"
                  className="flex-1 bg-white border-none rounded-full py-2.5 px-5 focus:outline-none focus:ring-0 text-sm shadow-sm"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() && !attachedImage}
                  className="w-11 h-11 bg-[#00a884] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#06cf9c] transition-all disabled:opacity-50 shrink-0"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-slate-400 bg-[#f8fafc]">
             <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-5xl mb-6 shadow-sm">📲</div>
             <h3 className="text-xl font-bold text-slate-800 mb-2">EduVerse Community</h3>
             <p className="max-w-xs text-sm leading-relaxed mb-6">
               Connect with other students instantly. Set your custom profile picture and start sharing!
             </p>
             <button onClick={() => setShowProfileSettings(true)} className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl hover:shadow-md transition-shadow group">
                <Avatar contact={user} size="w-12 h-12" />
                <div className="text-left pr-4">
                   <p className="text-[10px] text-slate-400 uppercase font-black">My Profile</p>
                   <p className="text-sm font-bold text-indigo-600">Change Display Picture</p>
                </div>
             </button>
          </div>
        )}
      </div>

      {/* Profile Settings Modal */}
      {showProfileSettings && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl animate-in zoom-in duration-300">
            <h3 className="text-2xl font-bold text-slate-800 mb-6 text-center">My DP Settings</h3>
            <div className="flex flex-col items-center mb-8">
               <div className="relative group">
                  <Avatar contact={user} size="w-32 h-32" />
                  <button 
                    onClick={() => userDpRef.current?.click()}
                    className="absolute bottom-1 right-1 bg-indigo-600 text-white w-10 h-10 rounded-full border-4 border-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform"
                  >
                    📸
                  </button>
               </div>
               <input type="file" ref={userDpRef} onChange={handleUserDpChange} className="hidden" accept="image/*" />
               <h4 className="mt-4 font-bold text-lg text-slate-800">{user.name}</h4>
               <p className="text-sm text-slate-400">{user.phone}</p>
            </div>
            <button 
              onClick={() => setShowProfileSettings(false)}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Add Contact Modal - System "to put there dp" removed as requested */}
      {showAddContact && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl animate-in zoom-in duration-300 overflow-hidden">
            <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
              <span className="text-indigo-600">👤</span> Add Contact
            </h3>
            <form onSubmit={handleAddContact} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2 ml-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="Receiver's 10 digits"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2 ml-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Study Partner"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddContact(false)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  Back
                </button>
                <button 
                  type="submit"
                  disabled={newPhone.length < 10 || !newName.trim()}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatCommunity;
