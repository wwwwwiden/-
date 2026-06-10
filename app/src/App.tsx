import { useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router';
import { AppProvider, useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/useTheme';
import { Home, UtensilsCrossed, Bike, Map, Footprints } from 'lucide-react';
import HomePage from '@/pages/Home';
import Restaurants from '@/pages/Restaurants';
import Takeout from '@/pages/Takeout';
import MapPage from '@/pages/MapPage';
import Footprint from '@/pages/Footprint';
import AddRestaurant from '@/pages/AddRestaurant';
import SearchPage from '@/pages/SearchPage';
import Settings from '@/pages/Settings';
import MultiRecommend from '@/pages/MultiRecommend';
import RoutePlan from '@/pages/RoutePlan';
import Schedule from '@/pages/Schedule';
import ExtractPage from '@/pages/ExtractPage';
import FeedbackModal from '@/components/FeedbackModal';
import './App.css';

// 底部导航
function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { key: '/', label: '首页', icon: Home },
    { key: '/restaurants', label: '餐厅', icon: UtensilsCrossed },
    { key: '/takeout', label: '外卖', icon: Bike },
    { key: '/map', label: '地图', icon: Map },
    { key: '/footprint', label: '足迹', icon: Footprints },
  ];

  const hideNavPaths = ['/add-restaurant', '/search', '/settings', '/multi-recommend', '/route-plan', '/schedule', '/extract'];
  if (hideNavPaths.some(p => location.pathname.startsWith(p))) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-theme-card/90 backdrop-blur-md border-t border-theme safe-area-bottom">
      <div className="max-w-md mx-auto flex items-center justify-around h-16">
        {tabs.map(tab => {
          const isActive = location.pathname === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => navigate(tab.key)}
              className={`flex flex-col items-center justify-center gap-0.5 w-16 h-full transition-all duration-200 ${
                isActive 
                  ? 'text-theme-primary scale-105' 
                  : 'text-theme-muted hover:text-theme-foreground'
              }`}
            >
              <div className={`relative ${isActive ? 'after:absolute after:-bottom-0.5 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:rounded-full after:bg-theme-primary' : ''}`}>
                <tab.icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
              </div>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// 反馈队列管理
function FeedbackManager() {
  const { state, dispatch, saveFeedbackQueue } = useApp();

  useEffect(() => {
    if (!state.showFeedback && state.feedbackQueue.length > 0) {
      const nextId = state.feedbackQueue[0];
      dispatch({ type: 'SHOW_FEEDBACK', payload: nextId });
    }
  }, [state.showFeedback, state.feedbackQueue, dispatch]);

  useEffect(() => {
    saveFeedbackQueue(state.feedbackQueue);
  }, [state.feedbackQueue, saveFeedbackQueue]);

  return <FeedbackModal />;
}

function AppRoutes() {
  const { currentTheme } = useTheme();

  useEffect(() => {
    // Theme is applied by useTheme hook, this ensures re-render on theme change
  }, [currentTheme]);

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/restaurants" element={<Restaurants />} />
        <Route path="/takeout" element={<Takeout />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/footprint" element={<Footprint />} />
        <Route path="/add-restaurant" element={<AddRestaurant />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/multi-recommend" element={<MultiRecommend />} />
        <Route path="/route-plan" element={<RoutePlan />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/extract" element={<ExtractPage />} />
        <Route path="/edit-restaurant/:id" element={<AddRestaurant />} />
      </Routes>
      <BottomNav />
      <FeedbackManager />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-theme-background max-w-md mx-auto relative shadow-soft">
        <AppRoutes />
      </div>
    </AppProvider>
  );
}
