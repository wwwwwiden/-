import { useState, useCallback, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  Search, MapPin, UtensilsCrossed,
  Star, Heart, Plus, Sparkles, Calendar, Route,
  ChevronRight, Flame, DollarSign, Navigation, Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import type { Restaurant, RecommendationFilters, Taste, TrafficMode, PriceRange, FoodCategory } from '@/types';
import { getDistance, getTrafficTime, getTrafficCost, getPriceLabel } from '@/utils/storage';

const ALL_TASTES: Taste[] = ['辣', '酸', '甜', '咸', '鲜', '麻', '清淡', '重口', '酸甜', '酸辣'];
const TRAFFIC_MODES: TrafficMode[] = ['步行', '骑行', '公交', '地铁', '驾车', '打车'];

export default function Home() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [showRecommend, setShowRecommend] = useState(false);
  const [showTodaySpin, setShowTodaySpin] = useState(false);
  const [spinResult, setSpinResult] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [recommendResults, setRecommendResults] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const [filters, setFilters] = useState<RecommendationFilters>({
    priceRange: 'moderate',
    tastes: [],
    cuisineType: undefined,
    restaurantType: undefined,
    maxDistance: 5,
    trafficMode: '步行',
    hungerLevel: 5,
    useLocation: false,
    isMultiPerson: false,
  });

  const userLocation = state.user.location;

  const quickActions = [
    { icon: Search, label: '智能搜索', action: () => setShowSearch(true) },
    { icon: Sparkles, label: '智能推荐', action: () => setShowRecommend(true) },
    { icon: Sparkles, label: '今日转盘', action: () => setShowTodaySpin(true) },
    { icon: Route, label: '顺路推荐', action: () => navigate('/route-plan') },
    { icon: Calendar, label: '日程规划', action: () => navigate('/schedule') },
    { icon: Plus, label: '快速录入', action: () => navigate('/add-restaurant') },
  ];

  const handleSearch = useCallback((query: string) => {
    dispatch({ type: 'SET_SEARCH', payload: query });
    if (query.trim()) navigate('/search');
  }, [dispatch, navigate]);

  const handleRecommend = useCallback(() => {
    let results = [...state.restaurants];
    if (filters.priceRange) results = results.filter(r => r.priceRange === filters.priceRange);
    if (filters.tastes && filters.tastes.length > 0) {
      results = results.filter(r => filters.tastes!.some(t => r.tastes.includes(t)));
    }
    if (filters.cuisineType) results = results.filter(r => r.cuisineType === filters.cuisineType);
    if (filters.restaurantType) results = results.filter(r => r.restaurantType === filters.restaurantType);
    if (filters.useLocation && userLocation) {
      results = results.filter(r => {
        if (!r.location) return false;
        const dist = getDistance(userLocation.lat, userLocation.lng, r.location.lat, r.location.lng);
        r.distance = dist;
        return dist <= (filters.maxDistance || 5);
      });
      results.sort((a, b) => (a.distance || 999) - (b.distance || 999));
    }
    if ((filters.hungerLevel || 5) >= 8) {
      results.sort((a, b) => {
        const aIsFast = a.restaurantType === '快餐' ? 1 : 0;
        const bIsFast = b.restaurantType === '快餐' ? 1 : 0;
        return bIsFast - aIsFast || (a.distance || 999) - (b.distance || 999);
      });
    }
    setRecommendResults(results.slice(0, 10));
  }, [state.restaurants, filters, userLocation]);

  const handleSpin = useCallback(() => {
    const collected = state.restaurants.filter(r => r.isCollected && !r.isFavorite);
    const candidates = collected.length > 0 ? collected : state.restaurants;
    if (candidates.length === 0) { setSpinResult('暂无餐厅'); return; }
    setIsSpinning(true);
    const spins = 5 + Math.floor(Math.random() * 3);
    const segmentAngle = 360 / candidates.length;
    const randomIndex = Math.floor(Math.random() * candidates.length);
    setSpinAngle(spins * 360 + randomIndex * segmentAngle);
    setTimeout(() => { setIsSpinning(false); setSpinResult(candidates[randomIndex].name); }, 3000);
  }, [state.restaurants]);

  const recentRestaurants = useMemo(() => state.restaurants.slice(0, 5), [state.restaurants]);
  const favoriteRestaurants = useMemo(() => state.restaurants.filter(r => r.isFavorite).slice(0, 5), [state.restaurants]);

  return (
    <div className="min-h-screen bg-theme-background pb-20">
      {/* 顶部 Hero - 使用主题渐变 */}
      <div className="hero-gradient px-4 pt-12 pb-8 relative overflow-hidden">
        {/* 装饰圆 */}
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10" />
        <div className="absolute top-20 -left-5 w-20 h-20 rounded-full bg-white/8" />
        <div className="absolute bottom-2 right-10 w-16 h-16 rounded-full bg-white/5" />

        <div className="flex items-center justify-between mb-4 relative z-10">
          <div>
            <h1 className="text-2xl font-bold text-white">美食探索助手</h1>
            <p className="text-white/70 text-sm mt-1">发现身边的美味</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/settings')} className="p-2.5 bg-white/20 rounded-full backdrop-blur hover:bg-white/30 transition">
              <Settings size={18} className="text-white" />
            </button>
          </div>
        </div>

        {/* 搜索栏 */}
        <div className="relative z-10">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-muted" size={18} />
          <Input
            placeholder="搜索菜品、餐厅、口味..."
            className="pl-11 bg-white/95 border-0 h-11 text-sm rounded-xl shadow-lg backdrop-blur"
            onClick={() => setShowSearch(true)}
            readOnly
          />
        </div>
      </div>

      {/* 快捷功能 */}
      <div className="px-4 -mt-4 relative z-10">
        <div className="bg-theme-card rounded-2xl shadow-soft p-4 grid grid-cols-6 gap-2 border border-theme">
          {quickActions.map((action, i) => (
            <button key={i} onClick={action.action} className="flex flex-col items-center gap-1.5 group">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white btn-primary-glow group-hover:scale-105 transition-transform">
                <action.icon size={18} />
              </div>
              <span className="text-[10px] text-theme-muted font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 最近添加 */}
      {recentRestaurants.length > 0 && (
        <div className="px-4 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-theme-foreground">最近添加</h2>
            <button onClick={() => navigate('/restaurants')} className="text-sm text-theme-primary flex items-center gap-0.5">
              查看全部 <ChevronRight size={14} />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 snap-x scrollbar-hide">
            {recentRestaurants.map(r => (
              <button key={r.id} onClick={() => { setSelectedRestaurant(r); setShowDetail(true); }}
                className="flex-shrink-0 w-40 bg-theme-card rounded-2xl shadow-soft-sm overflow-hidden snap-start text-left border border-theme">
                <div className="h-24 bg-theme-primary-muted relative">
                  {r.photos[0] ? (
                    <img src={r.photos[0]} alt={r.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-theme-muted">
                      <UtensilsCrossed size={24} />
                    </div>
                  )}
                  {r.isFavorite && <div className="absolute top-2 right-2"><Heart size={16} className="text-theme-danger fill-theme-danger" /></div>}
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm text-theme-foreground truncate">{r.name}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-xs text-theme-muted">{r.rating}</span>
                    <span className="text-xs text-theme-muted">{getPriceLabel(r.priceRange)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 收藏餐厅 */}
      {favoriteRestaurants.length > 0 && (
        <div className="px-4 mt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-theme-foreground">我的收藏</h2>
            <button onClick={() => navigate('/restaurants')} className="text-sm text-theme-primary flex items-center gap-0.5">
              查看全部 <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-3">
            {favoriteRestaurants.map(r => (
              <button key={r.id} onClick={() => { setSelectedRestaurant(r); setShowDetail(true); }}
                className="w-full bg-theme-card rounded-2xl p-3 shadow-soft-sm flex gap-3 text-left border border-theme hover:shadow-soft transition-shadow">
                <div className="w-20 h-20 bg-theme-primary-muted rounded-xl flex-shrink-0 overflow-hidden">
                  {r.photos[0] ? <img src={r.photos[0]} alt={r.name} className="w-full h-full object-cover" /> : (
                    <div className="w-full h-full flex items-center justify-center text-theme-muted"><UtensilsCrossed size={20} /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-theme-foreground">{r.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.cuisineType}</Badge>
                    <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.restaurantType}</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-theme-muted">
                    <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400 fill-yellow-400" />{r.rating}</span>
                    <span>{getPriceLabel(r.priceRange)}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} />{r.distance ? `${r.distance.toFixed(1)}km` : '未知'}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 空状态 */}
      {state.restaurants.length === 0 && (
        <div className="px-4 mt-8 text-center">
          <div className="bg-theme-card rounded-2xl p-8 shadow-soft-sm border border-theme">
            <div className="w-16 h-16 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-3">
              <UtensilsCrossed size={28} className="text-theme-primary" />
            </div>
            <h3 className="font-bold text-theme-foreground mb-1">还没有餐厅</h3>
            <p className="text-sm text-theme-muted mb-4">开始记录你的美食之旅吧</p>
            <Button onClick={() => navigate('/add-restaurant')} className="btn-primary-glow rounded-xl">
              <Plus size={16} className="mr-1" />添加第一家餐厅
            </Button>
          </div>
        </div>
      )}

      {/* ===== 弹窗部分 ===== */}

      {/* 搜索弹窗 */}
      <Dialog open={showSearch} onOpenChange={setShowSearch}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">智能搜索</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-muted" size={18} />
              <Input placeholder="搜索菜品、餐厅、口味..." className="pl-11 bg-theme-background-warm border-theme"
                value={state.searchQuery} onChange={e => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleSearch(state.searchQuery)} autoFocus />
            </div>
            <div>
              <p className="text-sm text-theme-muted mb-2">热门搜索</p>
              <div className="flex flex-wrap gap-2">
                {['鸡', '火锅', '日料', '甜品', '烧烤', '奶茶', '川菜', '附近'].map(tag => (
                  <button key={tag} onClick={() => { dispatch({ type: 'SET_SEARCH', payload: tag }); handleSearch(tag); }}
                    className="px-3 py-1.5 bg-theme-primary-light rounded-full text-sm text-theme-primary font-medium">{tag}</button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 智能推荐弹窗 */}
      <Dialog open={showRecommend} onOpenChange={setShowRecommend}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">智能推荐</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm text-theme-muted">预算范围</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => (
                  <button key={p} onClick={() => setFilters(f => ({ ...f, priceRange: p }))}
                    className={`p-2.5 rounded-xl text-sm transition-all ${filters.priceRange === p ? 'selected-theme' : 'bg-theme-background-warm text-theme-muted border border-theme'}`}>
                    {getPriceLabel(p)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm text-theme-muted">口味偏好</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {ALL_TASTES.map(t => (
                  <button key={t} onClick={() => setFilters(f => ({ ...f, tastes: f.tastes?.includes(t) ? f.tastes.filter(x => x !== t) : [...(f.tastes || []), t] }))}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${filters.tastes?.includes(t) ? 'selected-theme' : 'bg-theme-background-warm text-theme-muted border border-theme'}`}>{t}</button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm text-theme-muted">菜系</Label>
              <select className="w-full mt-2 p-2.5 rounded-xl border border-theme bg-theme-background-warm text-sm text-theme-foreground"
                value={filters.cuisineType || ''} onChange={e => setFilters(f => ({ ...f, cuisineType: e.target.value as FoodCategory || undefined }))}>
                <option value="">不限</option>
                {['中餐', '西餐', '日料', '韩料', '东南亚', '火锅', '烧烤', '快餐', '甜品', '饮品', '小吃', '自助餐'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-sm text-theme-muted">交通方式</Label>
              <div className="flex gap-2 mt-2 overflow-x-auto scrollbar-hide">
                {TRAFFIC_MODES.map(m => (
                  <button key={m} onClick={() => setFilters(f => ({ ...f, trafficMode: m }))}
                    className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-all ${filters.trafficMode === m ? 'selected-theme' : 'bg-theme-background-warm text-theme-muted border border-theme'}`}>{m}</button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm text-theme-muted">最大距离: {filters.maxDistance}km</Label>
              <Slider value={[filters.maxDistance || 5]} onValueChange={v => setFilters(f => ({ ...f, maxDistance: v[0] }))} max={20} step={0.5} className="mt-2" />
            </div>
            <div>
              <Label className="text-sm text-theme-muted">饥饿程度: {filters.hungerLevel}/10</Label>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-theme-muted">不饿</span>
                <Slider value={[filters.hungerLevel || 5]} onValueChange={v => setFilters(f => ({ ...f, hungerLevel: v[0] }))} max={10} step={1} className="flex-1" />
                <span className="text-xs text-theme-muted">很饿</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm text-theme-foreground">使用我的位置</Label>
              <Switch checked={filters.useLocation} onCheckedChange={v => setFilters(f => ({ ...f, useLocation: v }))} />
            </div>
            <Button onClick={handleRecommend} className="w-full btn-primary-glow rounded-xl">
              <Sparkles size={16} className="mr-2" />开始推荐
            </Button>
            {recommendResults.length > 0 && (
              <div className="mt-4 space-y-3">
                <p className="font-medium text-sm text-theme-foreground">推荐结果 ({recommendResults.length})</p>
                {recommendResults.map(r => {
                  const dist = r.distance || 0;
                  const trafficTime = filters.trafficMode ? getTrafficTime(dist, filters.trafficMode) : 0;
                  const trafficCost = filters.trafficMode ? getTrafficCost(dist, filters.trafficMode) : 0;
                  const isHungryWarning = (filters.hungerLevel || 5) >= 8 && trafficTime > 20;
                  return (
                    <Card key={r.id} className="cursor-pointer bg-theme-background-warm border-theme" onClick={() => { setSelectedRestaurant(r); setShowDetail(true); }}>
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-sm text-theme-foreground">{r.name}</h4>
                            <div className="flex items-center gap-2 mt-1 text-xs text-theme-muted">
                              <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400 fill-yellow-400" />{r.rating}</span>
                              <span>{getPriceLabel(r.priceRange)}</span>
                              <span>{r.cuisineType}</span>
                            </div>
                          </div>
                          <span className="flex items-center gap-1 text-xs text-theme-muted"><MapPin size={12} />{dist.toFixed(1)}km</span>
                        </div>
                        {isHungryWarning && (
                          <div className="mt-2 p-2 bg-theme-danger/10 rounded-lg flex items-center gap-2 text-xs text-theme-danger">
                            <Flame size={14} />注意：通勤较长({trafficTime}分钟)，建议就近选择
                          </div>
                        )}
                        <div className="mt-2 flex items-center gap-3 text-xs text-theme-muted">
                          <span className="flex items-center gap-1"><Navigation size={12} />{filters.trafficMode} {trafficTime}分钟</span>
                          {trafficCost > 0 && <span className="flex items-center gap-1"><DollarSign size={12} />约{trafficCost}元</span>}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 今日转盘弹窗 */}
      <Dialog open={showTodaySpin} onOpenChange={setShowTodaySpin}>
        <DialogContent className="max-w-md bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">今天吃什么？</DialogTitle></DialogHeader>
          <div className="flex flex-col items-center py-4">
            <div className="relative w-64 h-64 mb-6">
              <svg viewBox="0 0 200 200" className="w-full h-full"
                style={{ transform: `rotate(${spinAngle}deg)`, transition: isSpinning ? 'transform 3s cubic-bezier(0.2, 0.8, 0.3, 1)' : 'none' }}>
                {(() => {
                  const collected = state.restaurants.filter(r => r.isCollected && !r.isFavorite);
                  const candidates = collected.length > 0 ? collected : state.restaurants;
                  if (candidates.length === 0) return <text x="100" y="100" textAnchor="middle" className="text-xs fill-theme-muted">暂无餐厅</text>;
                  const segmentAngle = 360 / candidates.length;
                  return candidates.map((r, i) => {
                    const startAngle = i * segmentAngle, endAngle = (i + 1) * segmentAngle;
                    const startRad = (startAngle - 90) * Math.PI / 180, endRad = (endAngle - 90) * Math.PI / 180;
                    const colors = ['#f4a6b5', '#a8d8c8', '#9ecbf0', '#c9b8e0', '#f0d4a8', '#b8d4e0', '#e8b8c8', '#a0d0d0'];
                    const x1 = 100 + 90 * Math.cos(startRad), y1 = 100 + 90 * Math.sin(startRad);
                    const x2 = 100 + 90 * Math.cos(endRad), y2 = 100 + 90 * Math.sin(endRad);
                    return (
                      <g key={r.id}>
                        <path d={`M 100 100 L ${x1} ${y1} A 90 90 0 0 1 ${x2} ${y2} Z`} fill={colors[i % colors.length]} stroke="white" strokeWidth="2" />
                        <text x={100 + 60 * Math.cos((startRad + endRad) / 2)} y={100 + 60 * Math.sin((startRad + endRad) / 2)}
                          textAnchor="middle" dominantBaseline="middle" className="text-xs fill-white font-medium" style={{ fontSize: candidates.length > 8 ? '8px' : '11px' }}>
                          {r.name.length > 4 ? r.name.substring(0, 4) + '..' : r.name}
                        </text>
                      </g>
                    );
                  });
                })()}
              </svg>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
                <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[20px] border-l-transparent border-r-transparent border-t-theme-danger" />
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center">
                <Star size={16} className="text-theme-primary" />
              </div>
            </div>
            {spinResult && !isSpinning && <div className="text-center mb-4"><p className="text-lg font-bold text-theme-primary">{spinResult}</p></div>}
            <Button onClick={handleSpin} disabled={isSpinning || state.restaurants.length === 0} className="btn-primary-glow rounded-xl w-32">
              {isSpinning ? '转呀转...' : '开始转盘'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 餐厅详情 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto bg-theme-card border-theme">
          {selectedRestaurant && (
            <>
              <DialogHeader><DialogTitle className="text-theme-foreground">{selectedRestaurant.name}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="h-40 bg-theme-primary-muted rounded-xl overflow-hidden">
                  {selectedRestaurant.photos[0] ? <img src={selectedRestaurant.photos[0]} alt={selectedRestaurant.name} className="w-full h-full object-cover" /> : (
                    <div className="w-full h-full flex items-center justify-center text-theme-muted"><UtensilsCrossed size={40} /></div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-theme-primary text-white">{selectedRestaurant.cuisineType}</Badge>
                  <Badge variant="outline" className="border-theme text-theme-muted">{selectedRestaurant.restaurantType}</Badge>
                </div>
                <p className="text-sm text-theme-muted flex items-center gap-1"><MapPin size={14} />{selectedRestaurant.location?.address || '未设置'}</p>
                {selectedRestaurant.groupBuyLink && <Button variant="outline" className="w-full border-theme text-theme-primary" onClick={() => window.open(selectedRestaurant.groupBuyLink, '_blank')}>查看团购</Button>}
                <Button className="w-full btn-primary-glow rounded-xl" onClick={() => { dispatch({ type: 'ADD_FEEDBACK_QUEUE', payload: selectedRestaurant.id }); setShowDetail(false); setShowRecommend(false); }}>
                  <Navigation size={16} className="mr-2" />去这里吃
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
