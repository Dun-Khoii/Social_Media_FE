import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Post {
  id: number;
  user: {
    name: string;
    avatar?: string;
    time: string;
    isVerified?: boolean;
  };
  content: string;
  images?: string[];
  reactions?: string[];
  likes: number;
  comments: number;
  shares: number;
  isAd?: boolean;
}

interface AppContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
  currentUser: any;
  setCurrentUser: (user: any) => void;
  showPostPopup: boolean;
  setShowPostPopup: (value: boolean) => void;
  showMessagingPopup: boolean;
  setShowMessagingPopup: (value: boolean) => void;
  showSettingsPopup: boolean;
  setShowSettingsPopup: (value: boolean) => void;
  showCommentPopup: boolean;
  setShowCommentPopup: (value: boolean) => void;
  showPremiumPopup: boolean;
  setShowPremiumPopup: (value: boolean) => void;
  selectedPost: Post | null;
  showSharePopup: boolean;
  setShowSharePopup: (value: boolean) => void;
  setSelectedPost: (post: Post | null) => void;
  posts: Post[];
  setPosts: (posts: Post[]) => void;
  addPost: (post: Omit<Post, 'id'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showPostPopup, setShowPostPopup] = useState(false);
  const [showMessagingPopup, setShowMessagingPopup] = useState(false);
  const [showSettingsPopup, setShowSettingsPopup] = useState(false);
  const [showCommentPopup, setShowCommentPopup] = useState(false);
  const [showPremiumPopup, setShowPremiumPopup] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [posts, setPosts] = useState<Post[]>([
    {
      id: 1,
      user: {
        name: 'George Lobko',
        avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        time: '2 giờ trước',
        isVerified: true
      },
      content: "📢 QUẢNG CÁO: Khám phá những điểm đến núi đẹp nhất thế giới! Tham gia cộng đồng du lịch của chúng tôi để có nội dung độc quyền và truy cập sớm vào các hướng dẫn du lịch. Ưu đãi có thời hạn - giảm 50% thành viên!",
      images: [
        'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=400',
        'https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=400',
        'https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=400'
      ],
      reactions: ['👍', '❤️', '😍', '😮', '😢'],
      likes: 8355,
      comments: 67,
      shares: 24,
      isAd: true
    },
    {
      id: 2,
      user: {
        name: 'Vitaliy Boyko',
        avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        time: '5 giờ trước',
        isVerified: false
      },
      content: "Hôm nay tôi đã chọn một loại cà phê tuyệt vời, tôi muốn kể cho các bạn nghe về sản phẩm họ có trong kho - đó là latte với sữa dừa 🥥... ngon tuyệt... thực sự ngon không thể tả!!! 😋",
      images: [],
      reactions: ['👍', '❤️', '😋'],
      likes: 6355,
      comments: 28,
      shares: 8,
      isAd: false
    },
    {
      id: 3,
      user: {
        name: 'Tech Solutions Co.',
        avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        time: '6 giờ trước',
        isVerified: true
      },
      content: "📢 QUẢNG CÁO: Tìm hiểu về khóa học lập trình mới nhất của chúng tôi! Học từ các chuyên gia hàng đầu trong ngành. Đăng ký ngay để nhận ưu đãi đặc biệt 30% cho khóa học đầu tiên. Chỉ còn 3 ngày!",
      images: [
        'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400'
      ],
      reactions: ['👍', '💻', '🎓'],
      likes: 1234,
      comments: 45,
      shares: 89,
      isAd: true
    },
    {
      id: 4,
      user: {
        name: 'Minh Nguyen',
        avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        time: '3 giờ trước',
        isVerified: false
      },
      content: "Chào buổi sáng mọi người! Hôm nay là một ngày đẹp trời để bắt đầu những dự án mới. Ai cũng đang làm gì thú vị vậy? 🌅",
      images: [],
      reactions: ['👍', '☀️'],
      likes: 234,
      comments: 15,
      shares: 3,
      isAd: false
    },
    {
      id: 5,
      user: {
        name: 'Linh Tran',
        avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        time: '6 giờ trước',
        isVerified: false
      },
      content: "Vừa hoàn thành khóa học lập trình React! Cảm ơn tất cả mọi người đã hỗ trợ và động viên. Giờ là lúc áp dụng kiến thức vào thực tế 💻✨",
      images: [
        'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400'
      ],
      reactions: ['👍', '🎉', '💪'],
      likes: 567,
      comments: 32,
      shares: 12,
      isAd: false
    },
    {
      id: 6,
      user: {
        name: 'Duc Pham',
        avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        time: '8 giờ trước',
        isVerified: false
      },
      content: "Cuối tuần này có ai muốn đi hiking không? Tôi đang lên kế hoạch cho một chuyến đi ngắn đến núi Ba Vì. Thời tiết dự báo rất đẹp! 🏔️",
      images: [],
      reactions: ['👍', '🏔️', '🚶‍♂️'],
      likes: 189,
      comments: 24,
      shares: 6,
      isAd: false
    },
    {
      id: 7,
      user: {
        name: 'Mai Hoang',
        avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
        time: '12 giờ trước',
        isVerified: false
      },
      content: "Chia sẻ công thức bánh mì sandwich yêu thích của mình! Đơn giản nhưng cực kỳ ngon. Ai muốn thử không? 🥪👩‍🍳",
      images: [
        'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400'
      ],
      reactions: ['👍', '😋', '🥪'],
      likes: 445,
      comments: 38,
      shares: 19,
      isAd: false
    }
  ]);

  const addPost = (newPost: Omit<Post, 'id'>) => {
    const post: Post = {
      ...newPost,
      id: Date.now()
    };
    setPosts(prev => [post, ...prev]);
  };

  return (
    <AppContext.Provider value={{
      isAuthenticated,
      setIsAuthenticated,
      currentUser,
      setCurrentUser,
      showPostPopup,
      setShowPostPopup,
      showMessagingPopup,
      setShowMessagingPopup,
      showSettingsPopup,
      setShowSettingsPopup,
      showCommentPopup,
      setShowCommentPopup,
      showPremiumPopup,
      setShowPremiumPopup,
      selectedPost,
      showSharePopup,
      setShowSharePopup,
      setSelectedPost,
      posts,
      setPosts,
      addPost
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};