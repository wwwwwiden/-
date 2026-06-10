import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Plus, Search, Star, Clock, Bike, Heart,
  ExternalLink, SlidersHorizontal, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import type { TakeoutShop, FoodCategory, PriceRange, Taste } from '@/types';
import { getPriceLabel, generateId, getDistance } from '@/utils/storage';

const CUISINES: FoodCategory[] = ['中餐', '西餐', '日料', '韩料', '东南亚', '火锅', '烧烤', '快餐', '甜品', '饮品', '小吃', '自助餐', '其他'];

export default function Takeout() {
  const { state, dispatch } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedShop, setSelectedShop] = useState<TakeoutShop | null>(null);
  const [showSpin, setShowSpin] = useState(false);
  const [spinResult, setSpinResult] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);

  const [filterCuisine, setFilterCuisine] = useState<FoodCategory | ''>('');
  const [filterPrice, setFilterPrice] = useState<PriceRange | ''>('');
  const [maxDeliveryTime, setMaxDeliveryTime] = useState(60);

  const [formName, setFormName] = useState('');
  const [formPlatform, setFormPlatform] = useState<'美团' | '饿了么' | '抖音' | '其他'>('美团');
  const [formLink, setFormLink] = useState('');
  const [formDeliveryTime, setFormDeliveryTime] = useState('30');
  const [formMinPrice, setFormMinPrice] = useState('');
  const [formDeliveryFee, setFormDeliveryFee] = useState('');
  const [formPriceRange, setFormPriceRange] = useState<PriceRange>('moderate');
  const [formAvgPrice, setFormAvgPrice] = useState('');
  const [formCuisine, setFormCuisine] = useState<FoodCategory>('中餐');
  const [formTastes, setFormTastes] = useState<Taste[]>([]);
  const [formDishes, setFormDishes] = useState<string[]>([]);
  const [formNewDish, setFormNewDish] = useState('');
  const [formRating, setFormRating] = useState(4);
  const [formUserLocation, setFormUserLocation] = useState('');
  const [formShopLocation, setFormShopLocation] = useState('');
  const [formDeliveryRange, setFormDeliveryRange] = useState('5');

  const userLoc = state.user.location;

  const filteredShops = useMemo(() => {
    let list = [...state.takeouts];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.cuisineType.includes(q) || s.tastes.some(t => t.includes(q)) || s.signatureDishes.some(d => d.toLowerCase().includes(q)));
    }
    if (filterCuisine) list = list.filter(s => s.cuisineType === filterCuisine);
    if (filterPrice) list = list.filter(s => s.priceRange === filterPrice);
    list = list.filter(s => s.deliveryTime <= maxDeliveryTime);
    if (userLoc) {
      list.forEach(s => { if (s.location) s.distance = getDistance(userLoc.lat, userLoc.lng, s.location.lat, s.location.lng); });
    }
    list.sort((a, b) => a.deliveryTime - b.deliveryTime);
    return list;
  }, [state.takeouts, searchQuery, filterCuisine, filterPrice, maxDeliveryTime, userLoc]);

  const isOutOfRange = (shop: TakeoutShop): boolean => {
    if (!userLoc || !shop.location || !shop.deliveryRange) return false;
    return getDistance(userLoc.lat, userLoc.lng, shop.location.lat, shop.location.lng) > shop.deliveryRange;
  };

  const toggleFavorite = (s: TakeoutShop) => dispatch({ type: 'UPDATE_TAKEOUT', payload: { ...s, isFavorite: !s.isFavorite } });

  const handleAddTakeout = () => {
    if (!formName.trim()) { alert('请输入店铺名称'); return; }
    dispatch({ type: 'ADD_TAKEOUT', payload: {
      id: generateId(), name: formName.trim(), platform: formPlatform, platformLink: formLink || undefined,
      deliveryTime: Number(formDeliveryTime) || 30, minDeliveryPrice: Number(formMinPrice) || 0,
      deliveryFee: Number(formDeliveryFee) || 0, rating: formRating, priceRange: formPriceRange,
      avgPrice: Number(formAvgPrice) || 0, cuisineType: formCuisine, tastes: formTastes,
      signatureDishes: formDishes, photos: [], isFavorite: false, tags: [], orderCount: 0,
      location: formShopLocation ? { lat: 0, lng: 0, address: formShopLocation } : undefined,
      userLocation: formUserLocation ? { lat: 0, lng: 0, address: formUserLocation } : undefined,
      deliveryRange: Number(formDeliveryRange) || 5, reviews: [], createdAt: new Date().toISOString(),
    }});
    setShowAdd(false); resetForm();
  };

  const resetForm = () => {
    setFormName(''); setFormPlatform('美团'); setFormLink(''); setFormDeliveryTime('30');
    setFormMinPrice(''); setFormDeliveryFee(''); setFormPriceRange('moderate');
    setFormAvgPrice(''); setFormCuisine('中餐'); setFormTastes([]); setFormDishes([]);
    setFormNewDish(''); setFormRating(4); setFormUserLocation(''); setFormShopLocation(''); setFormDeliveryRange('5');
  };

  const handleSpin = () => {
    const candidates = filteredShops.filter(s => !isOutOfRange(s));
    if (candidates.length === 0) { setSpinResult('没有可选的外卖店铺'); return; }
    setIsSpinning(true);
    const spins = 5 + Math.floor(Math.random() * 3);
    const segmentAngle = 360 / candidates.length;
    const randomIndex = Math.floor(Math.random() * candidates.length);
    setSpinAngle(spins * 360 + randomIndex * segmentAngle);
    setTimeout(() => { setIsSpinning(false); setSpinResult(candidates[randomIndex].name); }, 3000);
  };

  const toggleTaste = (t: Taste) => setFormTastes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  const addDish = () => { if (formNewDish.trim() && !formDishes.includes(formNewDish.trim())) { setFormDishes([...formDishes, formNewDish.trim()]); setFormNewDish(''); } };

  return (
    <div className="min-h-screen bg-theme-background pb-20">
      {/* 顶部栏 */}
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-theme-foreground">外卖管理</h1>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="h-8 px-3 border-theme text-theme-primary rounded-lg" onClick={() => setShowSpin(true)}>抽签</Button>
            <Button size="sm" className="btn-primary-glow h-8 px-3 rounded-lg" onClick={() => setShowAdd(true)}><Plus size={16} className="mr-1" />添加</Button>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-muted" size={16} />
            <Input placeholder="搜索外卖店铺..." className="pl-9 h-9 text-sm bg-theme-background-warm border-theme" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className={`p-2 rounded-lg border transition ${showFilters ? 'bg-theme-primary-light border-theme-primary text-theme-primary' : 'border-theme text-theme-muted'}`}>
            <SlidersHorizontal size={18} />
          </button>
        </div>
        {showFilters && (
          <div className="mt-3 p-3 bg-theme-background-warm rounded-xl space-y-3 border border-theme">
            <div><p className="text-xs text-theme-muted mb-1">菜系</p>
              <div className="flex flex-wrap gap-1">
                <button onClick={() => setFilterCuisine('')} className={`px-2 py-1 rounded-full text-xs border ${!filterCuisine ? 'selected-theme' : 'border-theme text-theme-muted'}`}>全部</button>
                {CUISINES.map(c => <button key={c} onClick={() => setFilterCuisine(c)} className={`px-2 py-1 rounded-full text-xs border ${filterCuisine === c ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{c}</button>)}
              </div>
            </div>
            <div><p className="text-xs text-theme-muted mb-1">预算</p>
              <div className="flex gap-1">
                {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => <button key={p} onClick={() => setFilterPrice(filterPrice === p ? '' : p)} className={`px-2 py-1 rounded-full text-xs border ${filterPrice === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{getPriceLabel(p)}</button>)}
              </div>
            </div>
            <div>
              <p className="text-xs text-theme-muted mb-1">最大配送时间: {maxDeliveryTime}分钟</p>
              <Slider value={[maxDeliveryTime]} onValueChange={v => setMaxDeliveryTime(v[0])} max={120} step={5} />
            </div>
          </div>
        )}
      </div>

      {/* 统计 */}
      <div className="px-4 mt-3">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-theme-card rounded-xl p-3 text-center shadow-soft-sm border border-theme">
            <p className="text-2xl font-bold text-theme-primary">{state.takeouts.length}</p>
            <p className="text-xs text-theme-muted">外卖店铺</p>
          </div>
          <div className="bg-theme-card rounded-xl p-3 text-center shadow-soft-sm border border-theme">
            <p className="text-2xl font-bold stat-card-2 text-white rounded-lg inline-block px-2">{state.takeouts.filter(s => !isOutOfRange(s)).length}</p>
            <p className="text-xs text-theme-muted mt-1">可配送</p>
          </div>
          <div className="bg-theme-card rounded-xl p-3 text-center shadow-soft-sm border border-theme">
            <p className="text-2xl font-bold stat-card-3 text-white rounded-lg inline-block px-2">{state.takeouts.reduce((s, t) => s + t.orderCount, 0)}</p>
            <p className="text-xs text-theme-muted mt-1">累计下单</p>
          </div>
        </div>
      </div>

      {/* 外卖列表 */}
      <div className="px-4 mt-4 space-y-3">
        {filteredShops.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-3"><Bike size={28} className="text-theme-primary" /></div>
            <p className="text-theme-muted">暂无外卖店铺</p>
            <Button className="mt-3 btn-primary-glow rounded-xl" onClick={() => setShowAdd(true)}>添加第一家</Button>
          </div>
        ) : (
          filteredShops.map(s => {
            const outOfRange = isOutOfRange(s);
            return (
              <Card key={s.id} className={`transition bg-theme-card border-theme shadow-soft-sm ${outOfRange ? 'opacity-40 grayscale' : 'hover:shadow-soft'}`}
                onClick={() => { setSelectedShop(s); setShowDetail(true); }}>
                <CardContent className="p-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm text-theme-foreground truncate">{s.name}</h3>
                        <Badge variant="outline" className="text-xs flex-shrink-0 border-theme text-theme-muted">{s.platform}</Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-theme-muted">
                        <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400 fill-yellow-400" />{s.rating}</span>
                        <span className="flex items-center gap-1"><Clock size={12} />{s.deliveryTime}分钟</span>
                        <span>{getPriceLabel(s.priceRange)}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-theme-muted">
                        <span>起送￥{s.minDeliveryPrice}</span>
                        {s.deliveryFee > 0 && <span>配送￥{s.deliveryFee}</span>}
                        <span>{s.cuisineType}</span>
                      </div>
                      {outOfRange && <p className="text-xs text-theme-danger mt-1">超出配送范围</p>}
                    </div>
                    <button onClick={e => { e.stopPropagation(); toggleFavorite(s); }} className="flex-shrink-0">
                      <Heart size={18} className={s.isFavorite ? 'text-theme-danger fill-theme-danger' : 'text-theme-muted'} />
                    </button>
                  </div>
                  {s.platformLink && !outOfRange && (
                    <Button variant="outline" size="sm" className="mt-2 w-full text-xs h-8 border-theme text-theme-primary"
                      onClick={e => { e.stopPropagation(); window.open(s.platformLink, '_blank'); }}>
                      <ExternalLink size={12} className="mr-1" />去{s.platform}下单
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* 添加外卖弹窗 */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">添加外卖店铺</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-sm text-theme-muted">店铺名称 *</Label><Input placeholder="店铺名称" value={formName} onChange={e => setFormName(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">所属平台</Label>
              <div className="grid grid-cols-4 gap-2 mt-1">
                {(['美团', '饿了么', '抖音', '其他'] as const).map(p => <button key={p} onClick={() => setFormPlatform(p)} className={`p-2 rounded-lg text-xs border ${formPlatform === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{p}</button>)}
              </div>
            </div>
            <div><Label className="text-sm text-theme-muted">平台链接</Label><Input placeholder="链接地址" value={formLink} onChange={e => setFormLink(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-sm text-theme-muted">预计送达(分钟)</Label><Input type="number" value={formDeliveryTime} onChange={e => setFormDeliveryTime(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
              <div><Label className="text-sm text-theme-muted">起送价(元)</Label><Input type="number" placeholder="0" value={formMinPrice} onChange={e => setFormMinPrice(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-sm text-theme-muted">配送费(元)</Label><Input type="number" placeholder="0" value={formDeliveryFee} onChange={e => setFormDeliveryFee(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
              <div><Label className="text-sm text-theme-muted">人均(元)</Label><Input type="number" placeholder="0" value={formAvgPrice} onChange={e => setFormAvgPrice(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            </div>
            <div><Label className="text-sm text-theme-muted">评分</Label><div className="flex gap-1 mt-1">
              {[1, 2, 3, 4, 5].map(s => <button key={s} onClick={() => setFormRating(s)}><Star size={28} className={s <= formRating ? 'text-yellow-400 fill-yellow-400' : 'text-theme-muted'} /></button>)}
            </div></div>
            <div><Label className="text-sm text-theme-muted">预算范围</Label>
              <div className="grid grid-cols-4 gap-2 mt-1">
                {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => <button key={p} onClick={() => setFormPriceRange(p)} className={`p-2 rounded-lg text-xs border ${formPriceRange === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{getPriceLabel(p)}</button>)}
              </div>
            </div>
            <div><Label className="text-sm text-theme-muted">菜系</Label>
              <select className="w-full mt-1 p-2.5 rounded-lg border border-theme bg-theme-background-warm text-sm text-theme-foreground" value={formCuisine} onChange={e => setFormCuisine(e.target.value as FoodCategory)}>
                {CUISINES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div><Label className="text-sm text-theme-muted">口味</Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {(['辣', '酸', '甜', '咸', '鲜', '麻', '清淡', '重口'] as const).map(t => <button key={t} onClick={() => toggleTaste(t)} className={`px-3 py-1 rounded-full text-sm border ${formTastes.includes(t) ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{t}</button>)}
              </div>
            </div>
            <div><Label className="text-sm text-theme-muted">特色菜</Label>
              <div className="flex gap-2 mt-1">
                <Input placeholder="输入菜品" value={formNewDish} onChange={e => setFormNewDish(e.target.value)} onKeyDown={e => e.key === 'Enter' && addDish()} className="flex-1 bg-theme-background-warm border-theme" />
                <Button onClick={addDish} variant="outline" size="icon" className="border-theme"><Plus size={18} /></Button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {formDishes.map(d => <span key={d} className="flex items-center gap-1 px-2 py-1 chip-primary rounded-full text-sm">{d}<button onClick={() => setFormDishes(formDishes.filter(x => x !== d))}><X size={14} /></button></span>)}
              </div>
            </div>
            <div><Label className="text-sm text-theme-muted">用户地址</Label><Input placeholder="您的收货地址" value={formUserLocation} onChange={e => setFormUserLocation(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">店铺地址</Label><Input placeholder="店铺所在地址" value={formShopLocation} onChange={e => setFormShopLocation(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">配送范围(km)</Label><Input type="number" value={formDeliveryRange} onChange={e => setFormDeliveryRange(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <Button onClick={handleAddTakeout} className="w-full btn-primary-glow rounded-xl">保存</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-theme-card border-theme">
          {selectedShop && (
            <>
              <DialogHeader><DialogTitle className="text-theme-foreground flex items-center gap-2">{selectedShop.name}<button onClick={() => toggleFavorite(selectedShop)}><Heart size={20} className={selectedShop.isFavorite ? 'text-theme-danger fill-theme-danger' : 'text-theme-muted'} /></button></DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-theme-background-warm rounded-lg p-2"><p className="text-lg font-bold text-theme-primary">{selectedShop.rating}</p><p className="text-xs text-theme-muted">评分</p></div>
                  <div className="bg-theme-background-warm rounded-lg p-2"><p className="text-lg font-bold text-theme-primary">{selectedShop.deliveryTime}分</p><p className="text-xs text-theme-muted">配送</p></div>
                  <div className="bg-theme-background-warm rounded-lg p-2"><p className="text-lg font-bold text-theme-primary">{selectedShop.orderCount}</p><p className="text-xs text-theme-muted">下单</p></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="bg-theme-primary text-white">{selectedShop.cuisineType}</Badge>
                  <Badge variant="outline" className="border-theme text-theme-muted">{getPriceLabel(selectedShop.priceRange)}</Badge>
                  <Badge variant="outline" className="border-theme text-theme-muted">{selectedShop.platform}</Badge>
                </div>
                {selectedShop.signatureDishes.length > 0 && <div><p className="text-sm font-medium text-theme-foreground mb-1">特色菜</p><div className="flex flex-wrap gap-1">{selectedShop.signatureDishes.map(d => <span key={d} className="px-2 py-1 chip-primary rounded-full text-xs">{d}</span>)}</div></div>}
                {selectedShop.platformLink && <Button className="w-full btn-primary-glow rounded-xl" onClick={() => window.open(selectedShop.platformLink, '_blank')}><ExternalLink size={16} className="mr-2" />去{selectedShop.platform}下单</Button>}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* 转盘弹窗 */}
      <Dialog open={showSpin} onOpenChange={setShowSpin}>
        <DialogContent className="max-w-md bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">外卖抽什么？</DialogTitle></DialogHeader>
          <div className="flex flex-col items-center py-4">
            <div className="relative w-64 h-64 mb-6">
              <svg viewBox="0 0 200 200" className="w-full h-full"
                style={{ transform: `rotate(${spinAngle}deg)`, transition: isSpinning ? 'transform 3s cubic-bezier(0.2, 0.8, 0.3, 1)' : 'none' }}>
                {(() => {
                  const candidates = filteredShops.filter(s => !isOutOfRange(s));
                  if (candidates.length === 0) return <text x="100" y="100" textAnchor="middle" className="text-xs fill-theme-muted">暂无店铺</text>;
                  const segmentAngle = 360 / candidates.length;
                  const colors = ['#f4a6b5', '#a8d8c8', '#9ecbf0', '#c9b8e0', '#f0d4a8', '#b8d4e0', '#e8b8c8', '#a0d0d0'];
                  return candidates.map((s, i) => {
                    const sa = i * segmentAngle, ea = (i + 1) * segmentAngle;
                    const sr = (sa - 90) * Math.PI / 180, er = (ea - 90) * Math.PI / 180;
                    const x1 = 100 + 90 * Math.cos(sr), y1 = 100 + 90 * Math.sin(sr);
                    const x2 = 100 + 90 * Math.cos(er), y2 = 100 + 90 * Math.sin(er);
                    return (
                      <g key={s.id}>
                        <path d={`M 100 100 L ${x1} ${y1} A 90 90 0 0 1 ${x2} ${y2} Z`} fill={colors[i % colors.length]} stroke="white" strokeWidth="2" />
                        <text x={100 + 60 * Math.cos((sr + er) / 2)} y={100 + 60 * Math.sin((sr + er) / 2)} textAnchor="middle" dominantBaseline="middle" className="text-xs fill-white font-medium" style={{ fontSize: candidates.length > 8 ? '8px' : '11px' }}>{s.name.length > 4 ? s.name.substring(0, 4) + '..' : s.name}</text>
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
            <Button onClick={handleSpin} disabled={isSpinning || filteredShops.filter(s => !isOutOfRange(s)).length === 0} className="btn-primary-glow rounded-xl w-32">
              {isSpinning ? '转呀转...' : '开始转盘'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
