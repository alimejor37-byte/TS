
import { User, Post, ChatThread } from '../types';

const KEYS = {
  USER: 'ts_user_v1',
  POSTS: 'ts_posts_v1',
  CHATS: 'ts_chats_v1',
  NOTIFS: 'ts_notifs_v1'
};

export const StorageService = {
  getUser: (defaultUser: User): User => {
    const saved = localStorage.getItem(KEYS.USER);
    return saved ? JSON.parse(saved) : defaultUser;
  },
  saveUser: (user: User) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },
  getPosts: (defaultPosts: Post[]): Post[] => {
    const saved = localStorage.getItem(KEYS.POSTS);
    return saved ? JSON.parse(saved) : defaultPosts;
  },
  savePosts: (posts: Post[]) => {
    localStorage.setItem(KEYS.POSTS, JSON.stringify(posts));
  },
  getChats: (defaultChats: ChatThread[]): ChatThread[] => {
    const saved = localStorage.getItem(KEYS.CHATS);
    return saved ? JSON.parse(saved) : defaultChats;
  },
  saveChats: (chats: ChatThread[]) => {
    localStorage.setItem(KEYS.CHATS, JSON.stringify(chats));
  }
};
