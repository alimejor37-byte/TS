
import React, { useState, useEffect } from 'react';
import { Language, Theme, User, CallType, FriendRequest, Post } from './types';
import Layout from './components/Layout';
import Feed from './components/Feed';
import Library from './components/Library';
import Opportunities from './components/Opportunities';
import Profile from './components/Profile';
import RandomConnect from './components/RandomConnect';
import Announcements from './components/Announcements';
import Activities from './components/Activities';
import Messages from './components/Messages';
import Groups from './components/Groups';
import LiveEvents from './components/LiveEvents';
import AIStudyAssistant from './components/AIStudyAssistant';
import LanguageRoom from './components/LanguageRoom';
import CallOverlay from './components/CallOverlay';
import PremiumModal from './components/PremiumModal';
import Logo from './components/Logo';
import Friends from './components/Friends';
import { STRINGS, MOCK_POSTS, MOCK_CHATS } from './constants';
import { StorageService } from './services/StorageService';

const INITIAL_USER: User = {
  id: 'u1',
  name: 'Amine El Fassi',
  specialty: 'Digital',
  year: 1,
  bio: 'Passionné par le développement Web et l\'IA. 🚀 Let\'s build the future of CMC together.',
  avatar: 'https://i.pravatar.cc/150?u=amine',
  skills: ['React', 'TypeScript', 'Node.js', 'UI Design'],
  points: 1250,
  level: 'Contributor',
  badges: ['Early Adopter', 'Mentor', 'Coder'],
  friends: ['u10', 'u11'],
  friendRequests: [
    { id: 'req1', fromId: 'u5', fromName: 'Sara Bennani', fromAvatar: 'https://i.pravatar.cc/150?u=sara', timestamp: '10m ago' },
    { id: 'req2', fromId: 'u9', fromName: 'Anas Lahlou', fromAvatar: 'https://i.pravatar.cc/150?u=anas', timestamp: '1h ago' },
  ],
  languageXP: { 'en': 450, 'fr': 200 },
  isPremium: false
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [lang, setLang] = useState<Language>(Language.AR);
  const [theme, setTheme] = useState<Theme>(Theme.DARK);
  const [activeTab, setActiveTab] = useState('feed');
  const [isLoading, setIsLoading] = useState(true);
  const [callType, setCallType] = useState<CallType>('none');
  const [activePartner, setActivePartner] = useState<{name: string, avatar: string} | undefined>();
  
  // Persisted state
  const [user, setUser] = useState<User>(() => StorageService.getUser(INITIAL_USER));
  const [posts, setPosts] = useState<Post[]>(() => StorageService.getPosts(MOCK_POSTS as any));
  
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    StorageService.saveUser(user);
  }, [user]);

  useEffect(() => {
    StorageService.savePosts(posts);
  }, [posts]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const awardXP = (amount: number) => {
    const actualAmount = user.isPremium ? Math.floor(amount * 1.5) : amount;
    setUser(prev => ({
      ...prev,
      points: prev.points + actualAmount
    }));
    showNotification(`+${actualAmount} XP! ✨`);
  };

  const toggleLang = () => {
    setLang(prev => (prev === Language.AR ? Language.EN : prev === Language.EN ? Language.FR : Language.AR));
  };

  const handleStartCall = (type: CallType, partner?: {name: string, avatar: string}) => {
    setActivePartner(partner);
    setCallType(type);
  };

  const handleSubscribe = () => {
    setUser(prev => ({ ...prev, isPremium: true }));
    setShowPremiumModal(false);
    showNotification("TalibSpace Premium Active! 🚀");
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#050505]">
        <div className="relative animate-pulse">
          <div className="absolute -inset-10 premium-gradient rounded-full blur-3xl opacity-20"></div>
          <Logo size={100} showText={false} className="relative z-10" />
        </div>
        <div className="mt-12 text-center">
           <h2 className="text-3xl font-black text-white tracking-tighter">TALIBSPACE</h2>
           <p className="text-orange-500 font-black text-[10px] tracking-[0.4em] uppercase mt-2">Loading Student Data...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    const t = STRINGS[lang];
    const isRtl = lang === Language.AR;
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 ${isRtl ? 'rtl' : 'ltr'} bg-[#050505]`}>
        <div className="max-w-md w-full relative">
          <div className="absolute -inset-10 premium-gradient rounded-full blur-[100px] opacity-10"></div>
          <div className="relative glass rounded-[3.5rem] overflow-hidden">
            <div className="p-12 text-center premium-gradient text-white">
              <Logo size={60} showText={false} className="mx-auto mb-6" />
              <h1 className="text-3xl font-black tracking-tighter">TALIBSPACE</h1>
              <p className="text-sm opacity-80 font-bold mt-1">{t.welcome}</p>
            </div>
            
            <div className="p-10 space-y-8">
              <div className="space-y-4">
                <input 
                  type="email" 
                  placeholder="Student Email" 
                  className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 focus:border-orange-500 outline-none text-white font-medium"
                />
                <input 
                  type="password" 
                  placeholder="Password" 
                  className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 focus:border-orange-500 outline-none text-white font-medium"
                />
                <button 
                  onClick={() => setIsLoggedIn(true)}
                  className="w-full premium-gradient text-white font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-all active-glow text-lg"
                >
                  {t.login}
                </button>
              </div>
              
              <div className="text-center">
                <button onClick={toggleLang} className="text-orange-500 font-black text-[10px] uppercase tracking-widest">
                   {lang === Language.AR ? 'English Version' : lang === Language.EN ? 'Version Française' : 'النسخة العربية'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      lang={lang} 
      theme={theme} 
      onToggleTheme={() => {}} 
      onToggleLang={toggleLang} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      user={user}
      onOpenPremium={() => setShowPremiumModal(true)}
    >
      <div className="page-enter">
        {notification && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] premium-gradient text-white px-8 py-4 rounded-2xl font-black text-sm shadow-2xl animate-in slide-in-from-top-4 active-glow">
            {notification}
          </div>
        )}
        
        {activeTab === 'feed' && <Feed lang={lang} user={user} posts={posts} setPosts={setPosts} />}
        {activeTab === 'random' && <RandomConnect lang={lang} onStartCall={handleStartCall} user={user} />}
        {activeTab === 'languageRoom' && <LanguageRoom lang={lang} onStartCall={handleStartCall} onAwardXP={awardXP} user={user} onOpenPremium={() => setShowPremiumModal(true)} />}
        {activeTab === 'messages' && <Messages lang={lang} onStartCall={handleStartCall} user={user} />}
        {activeTab === 'groups' && <Groups lang={lang} onStartCall={handleStartCall} user={user} />}
        {activeTab === 'profile' && <Profile user={user} lang={lang} />}
        {activeTab === 'announcements' && <Announcements lang={lang} />}
        {activeTab === 'activities' && <Activities lang={lang} />}
        {activeTab === 'resources' && <Library lang={lang} />}
        {activeTab === 'aiAssistant' && <AIStudyAssistant lang={lang} />}
      </div>

      {callType !== 'none' && (
        <CallOverlay 
          type={callType} 
          partnerName={activePartner?.name} 
          partnerAvatar={activePartner?.avatar} 
          lang={lang} 
          onEnd={() => setCallType('none')} 
        />
      )}

      {showPremiumModal && (
        <PremiumModal 
          lang={lang} 
          onClose={() => setShowPremiumModal(false)} 
          onSubscribe={handleSubscribe} 
        />
      )}
    </Layout>
  );
};

export default App;
