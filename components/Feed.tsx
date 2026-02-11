
import React, { useState } from 'react';
import { Post, Language, User } from '../types';
import { STRINGS } from '../constants';
import { geminiAssistant } from '../services/geminiService';

interface FeedProps {
  lang: Language;
  user: User;
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
}

const Feed: React.FC<FeedProps> = ({ lang, user, posts, setPosts }) => {
  const t = STRINGS[lang];
  const [newPost, setNewPost] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [summaries, setSummaries] = useState<Record<string, string>>({});

  const handlePost = () => {
    if (!newPost.trim()) return;
    setIsPosting(true);
    setTimeout(() => {
        const post: Post = {
            id: Date.now().toString(),
            authorId: user.id,
            authorName: user.name,
            authorAvatar: user.avatar,
            content: newPost,
            timestamp: 'Just now',
            likes: 0,
            comments: [],
            type: 'general'
        };
        setPosts([post, ...posts]);
        setNewPost('');
        setIsPosting(false);
    }, 600);
  };

  const handleSummarize = async (id: string, content: string) => {
    if (summaries[id]) return;
    setSummaries(prev => ({ ...prev, [id]: 'Thinking...' }));
    const summary = await geminiAssistant.summarizePost(content);
    setSummaries(prev => ({ ...prev, [id]: summary }));
  };

  return (
    <div className="space-y-8">
      {/* Create Post */}
      <div className="glass p-8 rounded-[3rem] border border-orange-500/10">
        <div className="flex gap-6 items-start">
          <img src={user.avatar} className="w-14 h-14 rounded-2xl border-2 border-orange-500/20" alt="avatar" />
          <div className="flex-1">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder={t.postSomething}
              className="w-full bg-white/5 rounded-2xl p-6 focus:outline-none focus:ring-4 focus:ring-orange-500/10 transition-all resize-none min-h-[140px] text-white text-lg font-medium placeholder:text-slate-600 border border-white/5"
            />
            <div className="flex items-center justify-between mt-6">
               <div className="flex gap-2">
                  <button className="p-3 rounded-xl hover:bg-white/5 text-xl transition-all tap-scale">🖼️</button>
                  <button className="p-3 rounded-xl hover:bg-white/5 text-xl transition-all tap-scale">🎥</button>
               </div>
               <button 
                onClick={handlePost}
                disabled={isPosting || !newPost.trim()}
                className="premium-gradient px-10 py-4 rounded-2xl font-black text-white shadow-xl active:scale-95 disabled:opacity-30 active-glow transition-all"
              >
                {isPosting ? 'Sending...' : t.post}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Posts List */}
      <div className="space-y-6">
        {posts.map((post) => (
          <div key={post.id} className="glass p-8 rounded-[3.5rem] border border-white/5 hover:border-orange-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 -mr-16 -mt-16 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <img src={post.authorAvatar} className="w-14 h-14 rounded-2xl border-2 border-orange-500/20 shadow-lg" alt="avatar" />
                <div>
                  <h4 className="font-black text-white text-lg">{post.authorName}</h4>
                  <p className="text-[10px] font-black uppercase text-orange-400 tracking-widest">{post.timestamp}</p>
                </div>
              </div>
              <button 
                onClick={() => handleSummarize(post.id, post.content)}
                className="glass px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-orange-400 border-orange-500/20 hover:bg-orange-500 hover:text-white transition-all tap-scale"
              >
                Summarize
              </button>
            </div>
            
            <p className="text-slate-300 text-lg leading-relaxed mb-8">
              {post.content}
            </p>

            {summaries[post.id] && (
              <div className="mb-8 p-6 bg-orange-500/5 border-l-4 border-orange-500 rounded-2xl animate-in zoom-in-95">
                <p className="text-sm font-bold text-orange-200">
                  <span className="text-[9px] uppercase tracking-[0.2em] block mb-2 opacity-60">AI Snapshot</span>
                  {summaries[post.id]}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-6 border-t border-white/5">
              <div className="flex gap-4">
                <button className="flex items-center gap-2 group/btn px-4 py-2 rounded-xl hover:bg-white/5 transition-all">
                  <span className="text-2xl group-hover/btn:scale-125 transition-transform">❤️</span>
                  <span className="text-xs font-black text-slate-400">{post.likes}</span>
                </button>
                <button className="flex items-center gap-2 group/btn px-4 py-2 rounded-xl hover:bg-white/5 transition-all">
                  <span className="text-2xl group-hover/btn:scale-125 transition-transform">💬</span>
                  <span className="text-xs font-black text-slate-400">{post.comments.length}</span>
                </button>
              </div>
              <button className="p-3 text-slate-700 hover:text-red-500 transition-colors">🚩</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Feed;
