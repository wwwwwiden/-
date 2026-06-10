import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useTheme } from '@/hooks/useTheme';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, MapPin, Navigation, Bike, Bus, Car, Train,
  Trash2, AlertTriangle, Palette
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { ThemeName } from '@/types/theme';
import type { Taste, TrafficMode, PriceRange } from '@/types';

const TASTES: Taste[] = ['辣', '酸', '甜', '咸', '鲜', '麻', '清淡', '重口', '酸甜', '酸辣'];
const TRAFFIC_MODES: { mode: TrafficMode; icon: typeof Navigation }[] = [
  { mode: '步行', icon: Navigation },
  { mode: '骑行', icon: Bike },
  { mode: '公交', icon: Bus },
  { mode: '地铁', icon: Train },
  { mode: '驾车', icon: Car },
  { mode: '打车', icon: Navigation },
];

const THEME_COLORS: Record<ThemeName, { bg: string; dot: string; label: string }> = {
  gray:    { bg: 'bg-slate-200', dot: 'bg-slate-500', label: '淡雾灰' },
  green:   { bg: 'bg-emerald-200', dot: 'bg-emerald-500', label: '淡薄荷' },
  pink:    { bg: 'bg-rose-200', dot: 'bg-rose-500', label: '淡桃粉' },
  blue:    { bg: 'bg-sky-200', dot: 'bg-sky-500', label: '淡天蓝' },
  purple:  { bg: 'bg-violet-200', dot: 'bg-violet-500', label: '淡薰衣草' },
};

export default function Settings() {
  const { state, dispatch } = useApp();
  const { currentTheme, setTheme, allThemes } = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState(state.user.name);
  const [address, setAddress] = useState(state.user.location?.address || '');
  const [favoriteTastes, setFavoriteTastes] = useState<Taste[]>(state.user.favoriteTastes);
  const [budget, setBudget] = useState<PriceRange>(state.user.budgetPreference);
  const [traffic, setTraffic] = useState<TrafficMode>(state.user.favoriteTraffic);
  const [hungerLevel, setHungerLevel] = useState(state.user.hungerLevel);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleTaste = (t: Taste) => {
    setFavoriteTastes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  };

  const handleSave = () => {
    dispatch({ type: 'UPDATE_USER', payload: {
      name,
      favoriteTastes,
      budgetPreference: budget,
      favoriteTraffic: traffic,
      hungerLevel,
      location: address ? { ...state.user.location, lat: state.user.location?.lat || 39.9042, lng: state.user.location?.lng || 116.4074, address } : state.user.location,
    }});
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearAll = () => {
    dispatch({ type: 'SET_RESTAURANTS', payload: [] });
    dispatch({ type: 'SET_TAKEOUTS', payload: [] });
    dispatch({ type: 'SET_FOOTPRINTS', payload: [] });
    dispatch({ type: 'SET_BILLS', payload: [] });
    dispatch({ type: 'SET_SCHEDULES', payload: [] });
    setShowClearConfirm(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-theme-background">
      {/* 顶部栏 - 使用主题色 */}
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition">
          <ArrowLeft size={22} className="text-theme-foreground" />
        </button>
        <h1 className="text-lg font-bold text-theme-foreground">个人设置</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* 主题选择 - 核心新功能 */}
        <div className="animate-scale-in">
          <div className="flex items-center gap-2 mb-3">
            <Palette size={18} className="text-theme-primary" />
            <h2 className="font-bold text-theme-foreground">主题颜色</h2>
          </div>
          <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme">
            <p className="text-sm text-theme-muted mb-3">选择你喜欢的页面色调</p>
            <div className="grid grid-cols-5 gap-2">
              {(Object.keys(allThemes) as ThemeName[]).map(themeKey => {
                const tc = THEME_COLORS[themeKey];
                const isActive = currentTheme === themeKey;
                return (
                  <button
                    key={themeKey}
                    onClick={() => setTheme(themeKey)}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all duration-200 ${
                      isActive 
                        ? 'bg-theme-primary-light ring-2 ring-theme-primary scale-105' 
                        : 'bg-theme-background-warm hover:scale-102'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full ${tc.bg} flex items-center justify-center shadow-sm`}>
                      <div className={`w-4 h-4 rounded-full ${tc.dot}`} />
                    </div>
                    <span className={`text-[10px] font-medium ${isActive ? 'text-theme-primary' : 'text-theme-muted'}`}>
                      {tc.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 个人资料 */}
        <div className="animate-scale-in" style={{ animationDelay: '0.05s' }}>
          <h2 className="font-bold text-theme-foreground mb-3">个人资料</h2>
          <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme space-y-3">
            <div>
              <Label className="text-sm text-theme-muted">昵称</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="输入昵称"
                className="mt-1 bg-theme-background-warm border-theme"
              />
            </div>
            <div>
              <Label className="text-sm text-theme-muted">我的位置</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="输入您的常用地址"
                  className="flex-1 bg-theme-background-warm border-theme"
                />
                <Button variant="outline" size="icon" className="border-theme">
                  <MapPin size={16} className="text-theme-muted" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* 口味偏好 */}
        <div className="animate-scale-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-bold text-theme-foreground mb-3">口味偏好</h2>
          <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme">
            <div className="flex flex-wrap gap-2">
              {TASTES.map(t => (
                <button
                  key={t}
                  onClick={() => toggleTaste(t)}
                  className={`px-3.5 py-1.5 rounded-full text-sm transition-all duration-200 ${
                    favoriteTastes.includes(t)
                      ? 'selected-theme-outline font-medium'
                      : 'bg-theme-background-warm text-theme-muted border border-theme hover:text-theme-foreground'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 预算偏好 */}
        <div className="animate-scale-in" style={{ animationDelay: '0.15s' }}>
          <h2 className="font-bold text-theme-foreground mb-3">预算偏好</h2>
          <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme">
            <div className="grid grid-cols-4 gap-2">
              {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => (
                <button
                  key={p}
                  onClick={() => setBudget(p)}
                  className={`p-2.5 rounded-xl text-xs transition-all duration-200 ${
                    budget === p
                      ? 'selected-theme font-medium'
                      : 'bg-theme-background-warm text-theme-muted border border-theme hover:text-theme-foreground'
                  }`}
                >
                  {p === 'budget' ? '30以下' : p === 'moderate' ? '30-80' : p === 'expensive' ? '80-150' : '150+'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 交通偏好 */}
        <div className="animate-scale-in" style={{ animationDelay: '0.2s' }}>
          <h2 className="font-bold text-theme-foreground mb-3">交通偏好</h2>
          <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme">
            <div className="grid grid-cols-6 gap-2">
              {TRAFFIC_MODES.map(({ mode, icon: Icon }) => (
                <button
                  key={mode}
                  onClick={() => setTraffic(mode)}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-all duration-200 ${
                    traffic === mode
                      ? 'selected-theme'
                      : 'bg-theme-background-warm text-theme-muted border border-theme hover:text-theme-foreground'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-[10px]">{mode}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 饥饿程度 */}
        <div className="animate-scale-in" style={{ animationDelay: '0.25s' }}>
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-theme-foreground">当前饥饿程度</h2>
            <span className="text-sm text-theme-primary font-semibold">{hungerLevel}/10</span>
          </div>
          <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme">
            <div className="flex items-center gap-3">
              <span className="text-xs text-theme-muted">不饿</span>
              <Slider
                value={[hungerLevel]}
                onValueChange={v => setHungerLevel(v[0])}
                max={10}
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-theme-muted">很饿</span>
            </div>
            {hungerLevel >= 8 && (
              <p className="text-xs text-theme-danger mt-3 bg-theme-danger/10 p-2.5 rounded-lg">
                饥饿度较高，系统将优先推荐附近餐厅和快餐选项
              </p>
            )}
          </div>
        </div>

        {/* 数据概览 */}
        <div className="animate-scale-in" style={{ animationDelay: '0.3s' }}>
          <h2 className="font-bold text-theme-foreground mb-3">数据概览</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme text-center">
              <p className="text-2xl font-bold text-theme-primary">{state.restaurants.length}</p>
              <p className="text-xs text-theme-muted">餐厅</p>
            </div>
            <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme text-center">
              <p className="text-2xl font-bold stat-card-2 text-white rounded-lg py-1">{state.takeouts.length}</p>
              <p className="text-xs text-theme-muted mt-1">外卖</p>
            </div>
            <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme text-center">
              <p className="text-2xl font-bold stat-card-1 text-white rounded-lg py-1">{state.footprints.length}</p>
              <p className="text-xs text-theme-muted mt-1">足迹</p>
            </div>
            <div className="bg-theme-card rounded-2xl p-4 shadow-soft-sm border border-theme text-center">
              <p className="text-2xl font-bold stat-card-3 text-white rounded-lg py-1">{state.bills.length}</p>
              <p className="text-xs text-theme-muted mt-1">账单</p>
            </div>
          </div>
        </div>

        {/* 保存按钮 */}
        <Button
          onClick={handleSave}
          className={`w-full h-12 text-base font-medium rounded-xl transition-all duration-200 ${
            saved 
              ? 'bg-theme-success hover:bg-theme-success' 
              : 'btn-primary-glow'
          }`}
        >
          {saved ? '已保存!' : '保存设置'}
        </Button>

        {/* 清除数据 */}
        <div className="pt-6 pb-8">
          <Button
            variant="outline"
            className="w-full text-theme-danger border-theme-danger/30 hover:bg-theme-danger/10 rounded-xl"
            onClick={() => setShowClearConfirm(true)}
          >
            <Trash2 size={16} className="mr-2" />清除所有数据
          </Button>
        </div>
      </div>

      {/* 确认弹窗 */}
      <Dialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <DialogContent className="max-w-sm bg-theme-card border-theme">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-theme-danger">
              <AlertTriangle size={20} />确认清除
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-theme-muted">此操作将删除所有餐厅、外卖、足迹和账单数据，且无法恢复。确定要继续吗？</p>
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1 border-theme" onClick={() => setShowClearConfirm(false)}>
              取消
            </Button>
            <Button className="flex-1 bg-theme-danger hover:bg-theme-danger/90 text-white" onClick={handleClearAll}>
              确认清除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
