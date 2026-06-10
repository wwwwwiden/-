import { useState, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Camera, Sparkles, Plus, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Restaurant, FoodCategory, RestaurantType, PriceRange, Taste } from '@/types';
import { generateId, getPriceLabel } from '@/utils/storage';

function parseRestaurantText(text: string): Partial<Restaurant> {
  const result: Partial<Restaurant> = {};
  const lines = text.split(/[\n,，.。;；]/).map(l => l.trim()).filter(Boolean);
  if (lines.length > 0) result.name = lines[0].substring(0, 30);
  const addressLine = lines.find(l => /[路街道号区楼层幢室]|(?:^|[^a-zA-Z])(?:省|市|县|镇|村)/.test(l));
  if (addressLine) result.location = { lat: 0, lng: 0, address: addressLine };
  const priceMatch = text.match(/(?:人均|价格|消费|价位)[^\d]*(\d+)/);
  if (priceMatch) {
    result.avgPrice = Number(priceMatch[1]);
    const avg = result.avgPrice;
    result.priceRange = avg < 30 ? 'budget' : avg < 80 ? 'moderate' : avg < 150 ? 'expensive' : 'luxury';
  }
  const cuisineKeywords: Record<string, FoodCategory> = { '中餐': '中餐', '川菜': '中餐', '湘菜': '中餐', '粤菜': '中餐', '西餐': '西餐', '日料': '日料', '寿司': '日料', '韩料': '韩料', '韩国': '韩料', '烤肉': '烧烤', '烧烤': '烧烤', '火锅': '火锅', '甜品': '甜品', '饮品': '饮品', '奶茶': '饮品', '小吃': '小吃', '快餐': '快餐', '自助餐': '自助餐', '泰国': '东南亚', '越南': '东南亚' };
  for (const [keyword, cuisine] of Object.entries(cuisineKeywords)) if (text.includes(keyword)) { result.cuisineType = cuisine; break; }
  const tasteKeywords: Record<string, Taste> = { '辣': '辣', '麻辣': '麻', '清淡': '清淡', '酸甜': '酸甜', '酸辣': '酸辣', '甜': '甜', '酸': '酸', '咸': '咸', '鲜': '鲜' };
  const tastes: Taste[] = [];
  for (const [keyword, taste] of Object.entries(tasteKeywords)) if (text.includes(keyword) && !tastes.includes(taste)) tastes.push(taste);
  if (tastes.length > 0) result.tastes = tastes;
  const ratingMatch = text.match(/(\d+)[\s.]?(?:分|星)/);
  if (ratingMatch) result.rating = Math.min(5, Number(ratingMatch[1]));
  const dishMatches = text.match(/(?:特色菜|招牌|推荐)[：:]*([^\n。]+)/);
  if (dishMatches) result.signatureDishes = dishMatches[1].split(/[,，、]/).map(d => d.trim()).filter(Boolean).slice(0, 10);
  return result;
}

export default function ExtractPage() {
  const { dispatch } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [cuisineType, setCuisineType] = useState<FoodCategory>('中餐');
  const [restaurantType, setRestaurantType] = useState<RestaurantType>('美食饭');
  const [priceRange, setPriceRange] = useState<PriceRange>('moderate');
  const [avgPrice, setAvgPrice] = useState('');
  const [rating, setRating] = useState(4);
  const [tastes, setTastes] = useState<Taste[]>([]);
  const [signatureDishes, setSignatureDishes] = useState<string[]>([]);
  const [phone, setPhone] = useState('');
  const [groupBuyLink, setGroupBuyLink] = useState('');

  const CUISINES: FoodCategory[] = ['中餐', '西餐', '日料', '韩料', '东南亚', '火锅', '烧烤', '快餐', '甜品', '饮品', '小吃', '自助餐', '其他'];
  const TASTES: Taste[] = ['辣', '酸', '甜', '咸', '鲜', '麻', '清淡', '重口', '酸甜', '酸辣'];

  const handleParse = () => {
    if (!text.trim()) return;
    const result = parseRestaurantText(text);
    if (result.name) setName(result.name);
    if (result.location?.address) setAddress(result.location.address);
    if (result.cuisineType) setCuisineType(result.cuisineType);
    if (result.priceRange) setPriceRange(result.priceRange);
    if (result.avgPrice) setAvgPrice(result.avgPrice.toString());
    if (result.rating) setRating(result.rating);
    if (result.tastes) setTastes(result.tastes);
    if (result.signatureDishes) setSignatureDishes(result.signatureDishes);
    setShowForm(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setText('老成都火锅\n地址：朝阳区建国路88号\n人均：120元\n川菜火锅\n口味：麻辣\n评分：4.5分\n特色菜：毛肚, 鸭肠, 嫩牛肉\n电话：010-12345678');
    };
    reader.readAsDataURL(file);
  };

  const toggleTaste = (t: Taste) => setTastes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const handleSave = () => {
    if (!name.trim()) { alert('请输入餐厅名称'); return; }
    dispatch({ type: 'ADD_RESTAURANT', payload: { id: generateId(), name: name.trim(), location: address ? { lat: 0, lng: 0, address } : { lat: 0, lng: 0, address: '未设置' }, photos: [], priceRange, avgPrice: Number(avgPrice) || 0, cuisineType, restaurantType, tastes, signatureDishes, groupBuyLink: groupBuyLink || undefined, platform: '其他', rating, visitCount: 0, isFavorite: false, isCollected: true, phone: phone || undefined, tags: [], reviews: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } });
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-theme-background">
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition"><ArrowLeft size={22} className="text-theme-foreground" /></button>
        <h1 className="text-lg font-bold text-theme-foreground">提取餐厅信息</h1>
      </div>
      <div className="p-4 space-y-5">
        <div className="bg-theme-primary-light rounded-xl p-3 border border-theme-primary/20">
          <p className="text-sm text-theme-primary">粘贴餐厅描述或上传图片，自动提取信息。</p>
        </div>
        <div>
          <Label className="text-sm text-theme-muted">粘贴文字描述</Label>
          <Textarea placeholder="如：老成都火锅，地址朝阳区建国路88号，人均120元..." value={text} onChange={e => setText(e.target.value)} className="mt-1 min-h-[120px] bg-theme-background-warm border-theme" />
        </div>
        <div>
          <Label className="text-sm text-theme-muted">或上传图片</Label>
          <button onClick={() => fileRef.current?.click()} className="w-full mt-1 p-4 border-2 border-dashed border-theme rounded-xl flex flex-col items-center justify-center text-theme-muted bg-theme-background-warm">
            <Camera size={28} /><span className="text-sm mt-1">点击上传图片</span><span className="text-xs text-theme-muted">(模拟OCR提取)</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
        </div>
        {!showForm && <Button onClick={handleParse} className="w-full btn-primary-glow rounded-xl" disabled={!text.trim()}><Sparkles size={16} className="mr-2" />解析信息</Button>}
        {showForm && (
          <div className="space-y-4">
            <div className="flex items-center gap-2"><Sparkles size={16} className="text-theme-primary" /><h2 className="font-bold text-theme-foreground">解析结果（可编辑）</h2></div>
            <div><Label className="text-sm text-theme-muted">餐厅名称 *</Label><Input value={name} onChange={e => setName(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">地址</Label><Input value={address} onChange={e => setAddress(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">菜系</Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {CUISINES.map(c => <button key={c} onClick={() => setCuisineType(c)} className={`px-3 py-1 rounded-full text-sm border transition-all ${cuisineType === c ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{c}</button>)}
              </div>
            </div>
            <div><Label className="text-sm text-theme-muted">餐厅类型</Label>
              <div className="flex gap-2 mt-1">
                {(['快餐', '漂亮饭', '美食饭'] as RestaurantType[]).map(t => <button key={t} onClick={() => setRestaurantType(t)} className={`flex-1 p-2 rounded-lg text-sm border transition-all ${restaurantType === t ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{t}</button>)}
              </div>
            </div>
            <div><Label className="text-sm text-theme-muted">口味</Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {TASTES.map(t => <button key={t} onClick={() => toggleTaste(t)} className={`px-3 py-1 rounded-full text-sm border transition-all ${tastes.includes(t) ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{t}</button>)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-sm text-theme-muted">预算</Label>
                <div className="grid grid-cols-2 gap-1 mt-1">
                  {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => <button key={p} onClick={() => setPriceRange(p)} className={`p-1.5 rounded-lg text-xs border transition-all ${priceRange === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{getPriceLabel(p)}</button>)}
                </div>
              </div>
              <div><Label className="text-sm text-theme-muted">人均(元)</Label><Input type="number" value={avgPrice} onChange={e => setAvgPrice(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            </div>
            <div><Label className="text-sm text-theme-muted">评分</Label>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map(s => <button key={s} onClick={() => setRating(s)}><Star size={28} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-theme-muted'} /></button>)}
              </div>
            </div>
            {signatureDishes.length > 0 && <div><Label className="text-sm text-theme-muted">特色菜</Label><div className="flex flex-wrap gap-1 mt-1">{signatureDishes.map(d => <span key={d} className="px-2 py-1 chip-primary rounded-full text-xs">{d}</span>)}</div></div>}
            <div><Label className="text-sm text-theme-muted">电话</Label><Input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" placeholder="餐厅电话" /></div>
            <div><Label className="text-sm text-theme-muted">团购链接</Label><Input value={groupBuyLink} onChange={e => setGroupBuyLink(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" placeholder="抖音/美团/大众点评链接" /></div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 border-theme text-theme-foreground" onClick={() => setShowForm(false)}>重新解析</Button>
              <Button className="flex-1 btn-primary-glow rounded-xl" onClick={handleSave}><Plus size={16} className="mr-1" />保存</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
