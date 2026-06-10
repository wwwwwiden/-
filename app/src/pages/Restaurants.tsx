import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  Plus, Search, Star, MapPin, Heart, UtensilsCrossed,
  SlidersHorizontal
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import type { Restaurant, FoodCategory, RestaurantType, PriceRange } from '@/types';
import { getPriceLabel } from '@/utils/storage';

const CUISINES: FoodCategory[] = ['中餐', '西餐', '日料', '韩料', '东南亚', '火锅', '烧烤', '快餐', '甜品', '饮品', '小吃', '自助餐', '其他'];
const REST_TYPES: RestaurantType[] = ['快餐', '漂亮饭', '美食饭'];
const PRICE_RANGES: PriceRange[] = ['budget', 'moderate', 'expensive', 'luxury'];

export default function Restaurants() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const [filterCuisine, setFilterCuisine] = useState<FoodCategory | ''>('');
  const [filterType, setFilterType] = useState<RestaurantType | ''>('');
  const [filterPrice, setFilterPrice] = useState<PriceRange | ''>('');
  const [filterFavorite, setFilterFavorite] = useState(false);
  const [filterCollected, setFilterCollected] = useState(false);

  const filteredRestaurants = useMemo(() => {
    let list = [...state.restaurants];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(r => r.name.toLowerCase().includes(q) || r.cuisineType.includes(q) || r.tastes.some(t => t.includes(q)) || r.signatureDishes.some(d => d.toLowerCase().includes(q)) || r.tags.some(t => t.toLowerCase().includes(q)) || r.location?.address?.toLowerCase().includes(q));
    }
    if (filterCuisine) list = list.filter(r => r.cuisineType === filterCuisine);
    if (filterType) list = list.filter(r => r.restaurantType === filterType);
    if (filterPrice) list = list.filter(r => r.priceRange === filterPrice);
    if (filterFavorite) list = list.filter(r => r.isFavorite);
    if (filterCollected) list = list.filter(r => r.isCollected);
    list.sort((a, b) => b.rating - a.rating || (b.visitCount || 0) - (a.visitCount || 0));
    return list;
  }, [state.restaurants, searchQuery, filterCuisine, filterType, filterPrice, filterFavorite, filterCollected]);

  const toggleFavorite = (r: Restaurant) => {
    dispatch({ type: 'UPDATE_RESTAURANT', payload: { ...r, isFavorite: !r.isFavorite } });
  };

  return (
    <div className="min-h-screen bg-theme-background pb-20">
      {/* 顶部栏 */}
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-theme-foreground">餐厅管理</h1>
          <Button size="sm" className="btn-primary-glow h-8 px-3 rounded-lg" onClick={() => navigate('/add-restaurant')}>
            <Plus size={16} className="mr-1" />添加
          </Button>
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" size={16} />
            <Input placeholder="搜索餐厅、菜品、口味..." className="pl-9 h-9 text-sm bg-theme-background-warm border-theme"
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <button onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-lg border transition ${showFilters ? 'bg-theme-primary-light border-theme-primary text-theme-primary' : 'border-theme text-theme-muted'}`}>
            <SlidersHorizontal size={18} />
          </button>
        </div>
        {showFilters && (
          <div className="mt-3 p-3 bg-theme-background-warm rounded-xl space-y-3 border border-theme">
            <div>
              <p className="text-xs text-theme-muted mb-1">菜系</p>
              <div className="flex flex-wrap gap-1">
                <button onClick={() => setFilterCuisine('')} className={`px-2 py-1 rounded-full text-xs border ${!filterCuisine ? 'selected-theme' : 'border-theme text-theme-muted'}`}>全部</button>
                {CUISINES.map(c => <button key={c} onClick={() => setFilterCuisine(c)} className={`px-2 py-1 rounded-full text-xs border ${filterCuisine === c ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{c}</button>)}
              </div>
            </div>
            <div>
              <p className="text-xs text-theme-muted mb-1">类型</p>
              <div className="flex gap-1">
                <button onClick={() => setFilterType('')} className={`px-2 py-1 rounded-full text-xs border ${!filterType ? 'selected-theme' : 'border-theme text-theme-muted'}`}>全部</button>
                {REST_TYPES.map(t => <button key={t} onClick={() => setFilterType(t)} className={`px-2 py-1 rounded-full text-xs border ${filterType === t ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{t}</button>)}
              </div>
            </div>
            <div>
              <p className="text-xs text-theme-muted mb-1">预算</p>
              <div className="flex gap-1">
                <button onClick={() => setFilterPrice('')} className={`px-2 py-1 rounded-full text-xs border ${!filterPrice ? 'selected-theme' : 'border-theme text-theme-muted'}`}>全部</button>
                {PRICE_RANGES.map(p => <button key={p} onClick={() => setFilterPrice(p)} className={`px-2 py-1 rounded-full text-xs border ${filterPrice === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{getPriceLabel(p)}</button>)}
              </div>
            </div>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 text-sm text-theme-foreground"><input type="checkbox" checked={filterFavorite} onChange={e => setFilterFavorite(e.target.checked)} className="rounded accent-theme-primary" />仅看收藏</label>
              <label className="flex items-center gap-2 text-sm text-theme-foreground"><input type="checkbox" checked={filterCollected} onChange={e => setFilterCollected(e.target.checked)} className="rounded accent-theme-primary" />未去过</label>
            </div>
          </div>
        )}
      </div>

      {/* 统计 */}
      <div className="px-4 mt-3">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-theme-card rounded-xl p-3 text-center shadow-soft-sm border border-theme">
            <p className="text-2xl font-bold text-theme-primary">{state.restaurants.length}</p>
            <p className="text-xs text-theme-muted">餐厅总数</p>
          </div>
          <div className="bg-theme-card rounded-xl p-3 text-center shadow-soft-sm border border-theme">
            <p className="text-2xl font-bold stat-card-1 text-white rounded-lg inline-block px-2">{state.restaurants.filter(r => r.isFavorite).length}</p>
            <p className="text-xs text-theme-muted mt-1">我的收藏</p>
          </div>
          <div className="bg-theme-card rounded-xl p-3 text-center shadow-soft-sm border border-theme">
            <p className="text-2xl font-bold stat-card-3 text-white rounded-lg inline-block px-2">{state.restaurants.reduce((s, r) => s + r.visitCount, 0)}</p>
            <p className="text-xs text-theme-muted mt-1">累计打卡</p>
          </div>
        </div>
      </div>

      {/* 餐厅列表 */}
      <div className="px-4 mt-4 space-y-3">
        {filteredRestaurants.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-3">
              <UtensilsCrossed size={28} className="text-theme-primary" />
            </div>
            <p className="text-theme-muted">暂无餐厅</p>
            <Button className="mt-3 btn-primary-glow rounded-xl" onClick={() => navigate('/add-restaurant')}>添加第一家</Button>
          </div>
        ) : (
          filteredRestaurants.map(r => (
            <Card key={r.id} className="cursor-pointer bg-theme-card border-theme shadow-soft-sm hover:shadow-soft transition-all"
              onClick={() => { setSelectedRestaurant(r); setShowDetail(true); }}>
              <CardContent className="p-3">
                <div className="flex gap-3">
                  <div className="w-20 h-20 bg-theme-primary-muted rounded-xl flex-shrink-0 overflow-hidden">
                    {r.photos[0] ? <img src={r.photos[0]} alt={r.name} className="w-full h-full object-cover" /> : (
                      <div className="w-full h-full flex items-center justify-center text-theme-muted"><UtensilsCrossed size={20} /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold text-sm text-theme-foreground truncate">{r.name}</h3>
                      <button onClick={e => { e.stopPropagation(); toggleFavorite(r); }} className="flex-shrink-0">
                        <Heart size={18} className={r.isFavorite ? 'text-theme-danger fill-theme-danger' : 'text-theme-muted'} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.cuisineType}</Badge>
                      <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.restaurantType}</Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-theme-muted">
                      <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400 fill-yellow-400" />{r.rating}</span>
                      <span>{getPriceLabel(r.priceRange)}</span>
                      {r.visitCount > 0 && <span>已去{r.visitCount}次</span>}
                    </div>
                    {r.signatureDishes.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {r.signatureDishes.slice(0, 3).map(d => <span key={d} className="text-xs chip-primary px-1.5 py-0.5 rounded-full">{d}</span>)}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-theme-card border-theme">
          {selectedRestaurant && (
            <>
              <DialogHeader>
                <DialogTitle className="text-theme-foreground flex items-center gap-2">
                  {selectedRestaurant.name}
                  <button onClick={() => toggleFavorite(selectedRestaurant)}>
                    <Heart size={20} className={selectedRestaurant.isFavorite ? 'text-theme-danger fill-theme-danger' : 'text-theme-muted'} />
                  </button>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="h-48 bg-theme-primary-muted rounded-xl overflow-hidden">
                  {selectedRestaurant.photos[0] ? <img src={selectedRestaurant.photos[0]} alt={selectedRestaurant.name} className="w-full h-full object-cover" /> : (
                    <div className="w-full h-full flex items-center justify-center text-theme-muted"><UtensilsCrossed size={48} /></div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-theme-primary text-white">{selectedRestaurant.cuisineType}</Badge>
                  <Badge variant="outline" className="border-theme text-theme-muted">{selectedRestaurant.restaurantType}</Badge>
                  <Badge variant="outline" className="border-theme text-theme-muted">{getPriceLabel(selectedRestaurant.priceRange)}</Badge>
                  {selectedRestaurant.isCollected && <Badge className="bg-theme-primary">未去过</Badge>}
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-theme-background-warm rounded-lg p-2">
                    <p className="text-lg font-bold text-theme-primary">{selectedRestaurant.rating}</p>
                    <p className="text-xs text-theme-muted">评分</p>
                  </div>
                  <div className="bg-theme-background-warm rounded-lg p-2">
                    <p className="text-lg font-bold text-theme-primary">{selectedRestaurant.visitCount}</p>
                    <p className="text-xs text-theme-muted">打卡次数</p>
                  </div>
                  <div className="bg-theme-background-warm rounded-lg p-2">
                    <p className="text-lg font-bold text-theme-primary">{selectedRestaurant.avgPrice || '-'}</p>
                    <p className="text-xs text-theme-muted">人均(元)</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-theme-muted">
                  <MapPin size={16} />{selectedRestaurant.location?.address || '未设置地址'}
                </div>
                {selectedRestaurant.signatureDishes.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-theme-foreground mb-1">特色菜</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedRestaurant.signatureDishes.map(d => <span key={d} className="px-2 py-1 chip-primary rounded-full text-xs">{d}</span>)}
                    </div>
                  </div>
                )}
                {selectedRestaurant.tastes.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-theme-foreground mb-1">口味</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedRestaurant.tastes.map(t => <span key={t} className="px-2 py-1 bg-theme-accent rounded-full text-xs text-theme-accent-foreground">{t}</span>)}
                    </div>
                  </div>
                )}
                {selectedRestaurant.groupBuyLink && (
                  <Button variant="outline" className="w-full border-theme text-theme-primary" onClick={() => window.open(selectedRestaurant.groupBuyLink, '_blank')}>查看团购</Button>
                )}
                <div className="flex gap-2">
                  <Button className="flex-1 btn-primary-glow rounded-xl" onClick={() => { dispatch({ type: 'ADD_FEEDBACK_QUEUE', payload: selectedRestaurant.id }); setShowDetail(false); }}>
                    去这里吃
                  </Button>
                  <Button variant="outline" className="flex-1 border-theme text-theme-foreground" onClick={() => navigate(`/edit-restaurant/${selectedRestaurant.id}`)}>编辑</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
