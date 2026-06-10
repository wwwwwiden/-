import { useState, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Camera, MapPin, Plus, X, Star, Tag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Restaurant, FoodCategory, RestaurantType, PriceRange, Taste, GeoLocation } from '@/types';
import { generateId } from '@/utils/storage';

const CUISINES: FoodCategory[] = ['中餐', '西餐', '日料', '韩料', '东南亚', '火锅', '烧烤', '快餐', '甜品', '饮品', '小吃', '自助餐', '其他'];
const REST_TYPES: RestaurantType[] = ['快餐', '漂亮饭', '美食饭'];
const TASTES: Taste[] = ['辣', '酸', '甜', '咸', '鲜', '麻', '清淡', '重口', '酸甜', '酸辣'];

export default function AddRestaurant() {
  const { dispatch } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRange>('moderate');
  const [avgPrice, setAvgPrice] = useState('');
  const [cuisineType, setCuisineType] = useState<FoodCategory>('中餐');
  const [restaurantType, setRestaurantType] = useState<RestaurantType>('美食饭');
  const [selectedTastes, setSelectedTastes] = useState<Taste[]>([]);
  const [signatureDishes, setSignatureDishes] = useState<string[]>([]);
  const [newDish, setNewDish] = useState('');
  const [checkInGift, setCheckInGift] = useState('');
  const [groupBuyLink, setGroupBuyLink] = useState('');
  const [platform, setPlatform] = useState<'美团' | '大众点评' | '抖音' | '饿了么' | '其他'>('美团');
  const [rating, setRating] = useState(4);
  const [isCollected, setIsCollected] = useState(false);
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => { const reader = new FileReader(); reader.onload = () => setPhotos(prev => [...prev, reader.result as string]); reader.readAsDataURL(file); });
  };
  const removePhoto = (index: number) => setPhotos(prev => prev.filter((_, i) => i !== index));
  const addDish = () => { if (newDish.trim() && !signatureDishes.includes(newDish.trim())) { setSignatureDishes([...signatureDishes, newDish.trim()]); setNewDish(''); } };
  const addTag = () => { if (newTag.trim() && !tags.includes(newTag.trim())) { setTags([...tags, newTag.trim()]); setNewTag(''); } };
  const toggleTaste = (t: Taste) => setSelectedTastes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const getCurrentPosition = (): Promise<GeoLocation> => new Promise(resolve => {
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, address: address || `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}` }), () => resolve({ lat: 39.9042, lng: 116.4074, address: address || '北京市' }));
    else resolve({ lat: 39.9042, lng: 116.4074, address: address || '北京市' });
  });

  const handleSubmit = async () => {
    if (!name.trim()) { alert('请输入餐厅名称'); return; }
    setIsSubmitting(true);
    const location = await getCurrentPosition();
    if (address.trim()) location.address = address.trim();
    const restaurant: Restaurant = { id: generateId(), name: name.trim(), location, photos, priceRange, avgPrice: Number(avgPrice) || 0, cuisineType, restaurantType, tastes: selectedTastes, signatureDishes, checkInGift: checkInGift || undefined, groupBuyLink: groupBuyLink || undefined, platform, rating, visitCount: 0, isFavorite: false, isCollected, description: description || undefined, phone: phone || undefined, businessHours: businessHours || undefined, notes: notes || undefined, tags, reviews: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    dispatch({ type: 'ADD_RESTAURANT', payload: restaurant });
    dispatch({ type: 'ADD_FOOTPRINT', payload: { id: generateId(), restaurantId: restaurant.id, type: 'dine-in', restaurantName: restaurant.name, date: new Date().toISOString(), price: Number(avgPrice) || 0, rating, comment: '', photos, location, dishes: signatureDishes, companions: 1, mood: '开心', createdAt: new Date().toISOString() } });
    setIsSubmitting(false); navigate(-1);
  };

  return (
    <div className="min-h-screen bg-theme-background">
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition"><ArrowLeft size={22} className="text-theme-foreground" /></button>
        <h1 className="text-lg font-bold text-theme-foreground">{isSubmitting ? '保存中...' : '添加餐厅'}</h1>
      </div>
      <div className="p-4 space-y-5">
        <div className="space-y-3">
          <h2 className="font-bold text-theme-foreground">基本信息</h2>
          <div><Label className="text-sm text-theme-muted">餐厅名称 *</Label><Input placeholder="请输入餐厅名称" value={name} onChange={e => setName(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
          <div><Label className="text-sm text-theme-muted">地址</Label>
            <div className="flex gap-2 mt-1">
              <Input placeholder="输入详细地址" value={address} onChange={e => setAddress(e.target.value)} className="flex-1 bg-theme-background-warm border-theme" />
              <Button variant="outline" size="icon" className="border-theme"><MapPin size={16} /></Button>
            </div>
          </div>
          <div><Label className="text-sm text-theme-muted">照片</Label>
            <div className="flex gap-2 mt-1 flex-wrap">
              {photos.map((p, i) => <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden"><img src={p} alt="" className="w-full h-full object-cover" /><button onClick={() => removePhoto(i)} className="absolute top-0 right-0 p-1 bg-black/50 rounded-bl-lg"><X size={12} className="text-white" /></button></div>)}
              <button onClick={() => fileRef.current?.click()} className="w-20 h-20 border-2 border-dashed border-theme rounded-xl flex items-center justify-center text-theme-muted bg-theme-background-warm"><Camera size={24} /></button>
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoUpload} />
            </div>
          </div>
          <div><Label className="text-sm text-theme-muted">评分: {rating}/5</Label>
            <div className="flex gap-1 mt-1">
              {[1, 2, 3, 4, 5].map(s => <button key={s} onClick={() => setRating(s)}><Star size={28} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-theme-muted'} /></button>)}
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold text-theme-foreground">价格信息</h2>
          <div><Label className="text-sm text-theme-muted">预算范围</Label>
            <div className="grid grid-cols-4 gap-2 mt-1">
              {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => <button key={p} onClick={() => setPriceRange(p)} className={`p-2 rounded-lg text-xs border transition-all ${priceRange === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{p === 'budget' ? '30以下' : p === 'moderate' ? '30-80' : p === 'expensive' ? '80-150' : '150+'}</button>)}
            </div>
          </div>
          <div><Label className="text-sm text-theme-muted">人均消费（元）</Label><Input type="number" placeholder="输入人均消费" value={avgPrice} onChange={e => setAvgPrice(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold text-theme-foreground">分类信息</h2>
          <div><Label className="text-sm text-theme-muted">菜系</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {CUISINES.map(c => <button key={c} onClick={() => setCuisineType(c)} className={`px-3 py-1 rounded-full text-sm border transition-all ${cuisineType === c ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{c}</button>)}
            </div>
          </div>
          <div><Label className="text-sm text-theme-muted">餐厅类型</Label>
            <div className="flex gap-2 mt-1">
              {REST_TYPES.map(t => <button key={t} onClick={() => setRestaurantType(t)} className={`flex-1 p-2 rounded-lg text-sm border transition-all ${restaurantType === t ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{t}</button>)}
            </div>
          </div>
          <div><Label className="text-sm text-theme-muted">口味标签</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {TASTES.map(t => <button key={t} onClick={() => toggleTaste(t)} className={`px-3 py-1 rounded-full text-sm border transition-all ${selectedTastes.includes(t) ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{t}</button>)}
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold text-theme-foreground">特色菜</h2>
          <div className="flex gap-2">
            <Input placeholder="输入特色菜品名称" value={newDish} onChange={e => setNewDish(e.target.value)} onKeyDown={e => e.key === 'Enter' && addDish()} className="flex-1 bg-theme-background-warm border-theme" />
            <Button onClick={addDish} variant="outline" size="icon" className="border-theme"><Plus size={18} /></Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {signatureDishes.map(d => <span key={d} className="flex items-center gap-1 px-2 py-1 chip-primary rounded-full text-sm">{d}<button onClick={() => setSignatureDishes(signatureDishes.filter(x => x !== d))}><X size={14} /></button></span>)}
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold text-theme-foreground">团购与链接</h2>
          <div><Label className="text-sm text-theme-muted">团购链接</Label><Input placeholder="抖音/大众点评/美团团购链接" value={groupBuyLink} onChange={e => setGroupBuyLink(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
          <div><Label className="text-sm text-theme-muted">所属平台</Label>
            <div className="grid grid-cols-5 gap-2 mt-1">
              {(['美团', '大众点评', '抖音', '饿了么', '其他'] as const).map(p => <button key={p} onClick={() => setPlatform(p)} className={`p-2 rounded-lg text-xs border transition-all ${platform === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{p}</button>)}
            </div>
          </div>
        </div>
        <div><Label className="text-sm text-theme-muted">打卡赠品</Label><Input placeholder="如有打卡赠品请输入" value={checkInGift} onChange={e => setCheckInGift(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
        <div className="space-y-3">
          <h2 className="font-bold text-theme-foreground">更多信息</h2>
          <div><Label className="text-sm text-theme-muted">描述</Label><Textarea placeholder="简单描述这家餐厅" value={description} onChange={e => setDescription(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
          <div><Label className="text-sm text-theme-muted">电话</Label><Input placeholder="餐厅联系电话" value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
          <div><Label className="text-sm text-theme-muted">营业时间</Label><Input placeholder="如: 10:00-22:00" value={businessHours} onChange={e => setBusinessHours(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
          <div><Label className="text-sm text-theme-muted">备注</Label><Textarea placeholder="其他备注信息" value={notes} onChange={e => setNotes(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold text-theme-foreground">标签</h2>
          <div className="flex gap-2">
            <Input placeholder="添加标签" value={newTag} onChange={e => setNewTag(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTag()} className="flex-1 bg-theme-background-warm border-theme" />
            <Button onClick={addTag} variant="outline" size="icon" className="border-theme"><Tag size={18} /></Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map(t => <span key={t} className="flex items-center gap-1 px-2 py-1 bg-theme-accent rounded-full text-sm text-theme-accent-foreground">{t}<button onClick={() => setTags(tags.filter(x => x !== t))}><X size={14} /></button></span>)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="collected" checked={isCollected} onChange={e => setIsCollected(e.target.checked)} className="rounded accent-theme-primary" />
          <Label htmlFor="collected" className="text-sm text-theme-foreground">标记为收藏但未去过</Label>
        </div>
        <div className="pt-4 pb-8">
          <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full btn-primary-glow h-12 text-base rounded-xl">
            {isSubmitting ? '保存中...' : '保存餐厅'}
          </Button>
        </div>
      </div>
    </div>
  );
}
