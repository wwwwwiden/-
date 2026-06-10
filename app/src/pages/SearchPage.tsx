import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Search, Star, MapPin, UtensilsCrossed,
  X, Clock, Navigation
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { getPriceLabel } from '@/utils/storage';
import type { Restaurant, TakeoutShop } from '@/types';

const DISH_MAP: Record<string, string[]> = {
  '鸡': ['白切鸡', '黄焖鸡', '宫保鸡丁', '口水鸡', '炸鸡', '烤鸡', '鸡汤', '鸡公煲', '大盘鸡', '三杯鸡'],
  '鱼': ['酸菜鱼', '水煮鱼', '烤鱼', '红烧鱼', '清蒸鱼', '水煮鱼片', '剁椒鱼头'],
  '牛': ['牛肉面', '牛排', '牛腩', '肥牛', '牛肉火锅', '水煮牛肉', '干炒牛河'],
  '猪': ['红烧肉', '回锅肉', '糖醋排骨', '叉烧', '猪脚饭', '梅菜扣肉'],
  '虾': ['白灼虾', '油焖大虾', '蒜蓉虾', '虾仁', '虾饺', '皮皮虾'],
  '面': ['拉面', '刀削面', '重庆小面', '热干面', '炸酱面', '牛肉面', '拌面'],
  '米': ['炒饭', '煲仔饭', '盖浇饭', '蛋炒饭', '卤肉饭', '猪脚饭', '海南鸡饭'],
  '粉': ['螺蛳粉', '酸辣粉', '炒粉', '汤粉', '米粉', '河粉', '粉丝'],
  '汤': ['酸辣汤', '鸡汤', '排骨汤', '海带汤', '番茄蛋汤', '紫菜蛋花汤'],
  '蛋': ['番茄炒蛋', '蛋炒饭', '煎蛋', '茶叶蛋', '蛋糕', '蛋挞'],
  '豆': ['麻婆豆腐', '豆腐脑', '豆浆', '毛豆', '土豆', '豆瓣酱'],
  '菜': ['炒菜', '蔬菜沙拉', '酸菜', '泡菜', '干锅花菜'],
  '鸭': ['北京烤鸭', '盐水鸭', '鸭血粉丝汤', '酱鸭', '板鸭'],
  '羊': ['羊肉串', '羊肉汤', '烤全羊', '羊蝎子', '涮羊肉'],
  '海': ['海鲜', '海带', '海参', '海蛎', '海胆', '海螺'],
  '烧': ['烧烤', '烧鹅', '烧腊', '烧饼', '红烧肉', '烧麦'],
  '烤': ['烧烤', '烤肉', '烤鸭', '烤鸡', '烤鱼', '烤串', '烤冷面'],
  '火': ['火锅', '冒菜', '串串香', '麻辣烫', '水煮'],
  '甜': ['甜品', '蛋糕', '奶茶', '糖水', '甜筒', '甜甜圈'],
  '酸': ['酸菜鱼', '酸辣粉', '酸汤肥牛', '酸辣汤', '酸菜'],
  '辣': ['麻辣烫', '辣子鸡', '麻辣香锅', '火锅', '串串香', '川菜'],
  '麻': ['麻辣烫', '麻辣香锅', '麻婆豆腐', '麻辣小龙虾', '口水鸡'],
  '蒸': ['蒸饺', '蒸蛋', '蒸鱼', '蒸排骨', '小笼包', '叉烧包'],
  '煎': ['煎饺', '煎饼', '煎蛋', '煎牛排', '生煎包'],
  '炸': ['炸鸡', '炸酱面', '炸串', '油条', '炸薯条', '炸丸子'],
  '炒': ['炒饭', '炒面', '炒菜', '炒粉', '干炒牛河', '炒时蔬'],
};

export default function SearchPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState(state.searchQuery);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Restaurant | TakeoutShop | null>(null);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { restaurants: [], takeouts: [], dishSuggestions: [], relatedDishes: [] };
    let relatedDishes: string[] = [];
    for (const [key, dishes] of Object.entries(DISH_MAP)) if (q.includes(key)) relatedDishes = [...relatedDishes, ...dishes];
    const allDishes = Object.values(DISH_MAP).flat();
    if (allDishes.some(d => d.includes(q))) relatedDishes = [...relatedDishes, ...allDishes.filter(d => d.includes(q))];
    relatedDishes = [...new Set(relatedDishes)];
    const restaurants = state.restaurants.filter(r => r.name.toLowerCase().includes(q) || r.cuisineType.includes(q) || r.tastes.some(t => t.includes(q)) || r.signatureDishes.some(d => d.toLowerCase().includes(q)) || r.tags.some(t => t.toLowerCase().includes(q)) || r.restaurantType.includes(q) || r.location?.address?.toLowerCase().includes(q) || (relatedDishes.length > 0 && r.signatureDishes.some(d => relatedDishes.some(rd => d.includes(rd)))));
    const takeouts = state.takeouts.filter(t => t.name.toLowerCase().includes(q) || t.cuisineType.includes(q) || t.tastes.some(taste => taste.includes(q)) || t.signatureDishes.some(d => d.toLowerCase().includes(q)) || (relatedDishes.length > 0 && t.signatureDishes.some(d => relatedDishes.some(rd => d.includes(rd)))));
    const dishSuggestions = relatedDishes.filter(d => d.includes(q) || q.length >= 1);
    return { restaurants, takeouts, dishSuggestions, relatedDishes };
  }, [query, state.restaurants, state.takeouts]);

  return (
    <div className="min-h-screen bg-theme-background">
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition"><ArrowLeft size={22} className="text-theme-foreground" /></button>
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-theme-muted" size={16} />
            <Input placeholder="搜索菜品、餐厅、口味..." className="pl-11 pr-9 bg-theme-background-warm border-theme" value={query} onChange={e => setQuery(e.target.value)} autoFocus />
            {query && <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X size={16} className="text-theme-muted" /></button>}
          </div>
        </div>
      </div>
      {query.trim() ? (
        <div className="px-4 py-4 space-y-4">
          {searchResults.dishSuggestions.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-theme-foreground mb-2">相关菜品推荐</h3>
              <div className="flex flex-wrap gap-2">
                {searchResults.dishSuggestions.slice(0, 10).map(dish => <button key={dish} onClick={() => setQuery(dish)} className="px-3 py-1.5 chip-primary rounded-full text-sm font-medium">{dish}</button>)}
              </div>
            </div>
          )}
          {searchResults.restaurants.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-theme-foreground mb-2">相关餐厅 ({searchResults.restaurants.length})</h3>
              <div className="space-y-2">
                {searchResults.restaurants.map(r => (
                  <Card key={r.id} className="cursor-pointer bg-theme-card border-theme shadow-soft-sm" onClick={() => { setSelectedItem(r); setShowDetail(true); }}>
                    <CardContent className="p-3">
                      <div className="flex gap-3">
                        <div className="w-16 h-16 bg-theme-primary-muted rounded-xl flex-shrink-0 overflow-hidden">
                          {r.photos[0] ? <img src={r.photos[0]} alt={r.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-theme-muted"><UtensilsCrossed size={18} /></div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-theme-foreground truncate">{r.name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.cuisineType}</Badge>
                            <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.restaurantType}</Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-theme-muted">
                            <Star size={12} className="text-yellow-400 fill-yellow-400" />{r.rating}
                            <span>{getPriceLabel(r.priceRange)}</span>
                            {r.signatureDishes.some(d => searchResults.relatedDishes.some(rd => d.includes(rd) || rd.includes(d))) && <span className="text-theme-primary">有{searchResults.relatedDishes.find(rd => r.signatureDishes.some(d => d.includes(rd) || rd.includes(d)))}</span>}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          {searchResults.takeouts.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-theme-foreground mb-2">相关外卖 ({searchResults.takeouts.length})</h3>
              <div className="space-y-2">
                {searchResults.takeouts.map(t => (
                  <Card key={t.id} className="cursor-pointer bg-theme-card border-theme shadow-soft-sm" onClick={() => { setSelectedItem(t); setShowDetail(true); }}>
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2"><h4 className="font-semibold text-sm text-theme-foreground">{t.name}</h4><Badge variant="outline" className="text-xs border-theme text-theme-muted">{t.platform}</Badge></div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-theme-muted">
                            <Star size={12} className="text-yellow-400 fill-yellow-400" />{t.rating}
                            <Clock size={12} />{t.deliveryTime}分钟
                            <span>{getPriceLabel(t.priceRange)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
          {searchResults.restaurants.length === 0 && searchResults.takeouts.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-3"><Search size={28} className="text-theme-primary" /></div>
              <p className="text-theme-muted">未找到相关结果</p>
              <p className="text-sm text-theme-muted mt-1">试试搜索"鸡"、"火锅"、"日料"等</p>
            </div>
          )}
        </div>
      ) : (
        <div className="px-4 py-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-theme-foreground mb-3">热门搜索</h3>
            <div className="flex flex-wrap gap-2">
              {['火锅', '烧烤', '日料', '奶茶', '川菜', '粤菜', '甜品', '早餐'].map(tag => <button key={tag} onClick={() => setQuery(tag)} className="px-3 py-2 bg-theme-card rounded-lg text-sm text-theme-foreground shadow-soft-sm border border-theme">{tag}</button>)}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-theme-foreground mb-3">按菜品</h3>
            <div className="flex flex-wrap gap-2">
              {['白切鸡', '黄焖鸡', '酸菜鱼', '红烧肉', '小笼包', '寿司', '披萨', '牛排'].map(tag => <button key={tag} onClick={() => setQuery(tag)} className="px-3 py-2 chip-primary rounded-lg text-sm font-medium">{tag}</button>)}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-theme-foreground mb-3">按场景</h3>
            <div className="flex flex-wrap gap-2">
              {['快餐', '聚餐', '约会', '一人食', '夜宵', '早餐', '下午茶'].map(tag => <button key={tag} onClick={() => setQuery(tag)} className="px-3 py-2 bg-theme-card rounded-lg text-sm text-theme-foreground shadow-soft-sm border border-theme">{tag}</button>)}
            </div>
          </div>
        </div>
      )}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto bg-theme-card border-theme">
          {selectedItem && (
            <>
              <DialogHeader><DialogTitle className="text-theme-foreground">{selectedItem.name}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                {'restaurantType' in selectedItem ? (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-theme-primary text-white">{selectedItem.cuisineType}</Badge>
                      <Badge variant="outline" className="border-theme text-theme-muted">{selectedItem.restaurantType}</Badge>
                    </div>
                    <p className="text-sm text-theme-muted flex items-center gap-1"><MapPin size={14} /> {selectedItem.location?.address || '未设置地址'}</p>
                    <div className="flex items-center gap-2"><Star size={16} className="text-yellow-400 fill-yellow-400" /><span className="text-sm text-theme-foreground">{selectedItem.rating}</span></div>
                    <Button className="w-full btn-primary-glow rounded-xl" onClick={() => { dispatch({ type: 'ADD_FEEDBACK_QUEUE', payload: selectedItem.id }); setShowDetail(false); }}><Navigation size={16} className="mr-2" />去这里吃</Button>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-theme-primary text-white">{selectedItem.cuisineType}</Badge>
                      <Badge variant="outline" className="border-theme text-theme-muted">{selectedItem.platform}</Badge>
                    </div>
                    <p className="text-sm text-theme-muted">配送: {selectedItem.deliveryTime}分钟</p>
                    <p className="text-sm text-theme-muted">起送: ￥{selectedItem.minDeliveryPrice}</p>
                    {selectedItem.platformLink && <Button className="w-full btn-primary-glow rounded-xl" onClick={() => window.open(selectedItem.platformLink, '_blank')}>去{selectedItem.platform}下单</Button>}
                  </>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
