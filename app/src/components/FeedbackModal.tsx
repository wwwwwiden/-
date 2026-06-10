import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Star, DollarSign, Camera, MessageSquare, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { generateId } from '@/utils/storage';
import type { Mood } from '@/types';

export default function FeedbackModal() {
  const { state, dispatch } = useApp();
  const [rating, setRating] = useState(4);
  const [price, setPrice] = useState('');
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [mood, setMood] = useState<Mood>('开心');
  const [actualFood, setActualFood] = useState('');
  const [showChanged, setShowChanged] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const restaurant = state.restaurants.find(r => r.id === state.currentFeedbackId);

  useEffect(() => {
    if (state.showFeedback) {
      setRating(4); setPrice(''); setComment(''); setPhotos([]); setMood('开心'); setActualFood(''); setShowChanged(false); setSubmitted(false);
    }
  }, [state.showFeedback]);

  if (!state.showFeedback || !restaurant) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach(file => { const reader = new FileReader(); reader.onload = () => setPhotos(prev => [...prev, reader.result as string]); reader.readAsDataURL(file); });
  };

  const handleSubmit = () => {
    if (!price.trim()) { alert('请填写消费金额'); return; }
    const priceNum = Number(price);
    dispatch({ type: 'UPDATE_RESTAURANT', payload: { ...restaurant, visitCount: restaurant.visitCount + 1, isCollected: false, reviews: [...restaurant.reviews, { id: generateId(), date: new Date().toISOString(), rating, comment, price: priceNum, photos, mood, actualFood: showChanged ? actualFood : undefined }] } });
    dispatch({ type: 'ADD_FOOTPRINT', payload: { id: generateId(), restaurantId: restaurant.id, type: showChanged ? 'changed' : 'dine-in', restaurantName: showChanged && actualFood ? `${restaurant.name}(实际吃了: ${actualFood})` : restaurant.name, date: new Date().toISOString(), price: priceNum, rating, comment, photos, location: restaurant.location, dishes: showChanged && actualFood ? [actualFood] : restaurant.signatureDishes, companions: 1, mood, actualFood: showChanged ? actualFood : undefined, createdAt: new Date().toISOString() } });
    dispatch({ type: 'ADD_BILL', payload: { id: generateId(), date: new Date().toISOString(), restaurantName: restaurant.name, amount: priceNum, category: 'dine-in', dishes: showChanged && actualFood ? [actualFood] : restaurant.signatureDishes, isTakeout: false, note: comment, createdAt: new Date().toISOString() } });
    setSubmitted(true);
    setTimeout(() => dispatch({ type: 'HIDE_FEEDBACK' }), 1500);
  };

  const moods: { value: Mood; label: string; emoji: string }[] = [{ value: '开心', label: '开心', emoji: '😊' }, { value: '一般', label: '一般', emoji: '😐' }, { value: '不满意', label: '不满意', emoji: '😞' }];

  return (
    <Dialog open={state.showFeedback} onOpenChange={() => dispatch({ type: 'HIDE_FEEDBACK' })}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-theme-card border-theme">
        <DialogHeader>
          <DialogTitle className="text-theme-foreground flex items-center gap-2">
            {submitted ? <Check size={20} className="text-theme-success" /> : <MessageSquare size={20} />}
            {submitted ? '反馈已保存!' : `用餐反馈 - ${restaurant.name}`}
          </DialogTitle>
        </DialogHeader>
        {!submitted ? (
          <div className="space-y-4">
            <div className="bg-theme-warning/10 rounded-lg p-3 border border-theme-warning/20">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={showChanged} onChange={e => setShowChanged(e.target.checked)} className="rounded accent-theme-primary" />
                <span className="text-sm text-theme-warning">我实际吃了其他东西</span>
              </label>
              {showChanged && <Input placeholder="请输入实际吃了什么" value={actualFood} onChange={e => setActualFood(e.target.value)} className="mt-2 bg-theme-background-warm border-theme" />}
            </div>
            <div><label className="text-sm font-medium text-theme-foreground">评分</label>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3, 4, 5].map(s => <button key={s} onClick={() => setRating(s)}><Star size={32} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-theme-muted'} /></button>)}
              </div>
            </div>
            <div><label className="text-sm font-medium text-theme-foreground flex items-center gap-1"><DollarSign size={14} />消费金额（元）*</label>
              <Input type="number" placeholder="请输入实际消费金额" value={price} onChange={e => setPrice(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" />
            </div>
            <div><label className="text-sm font-medium text-theme-foreground">用餐体验</label>
              <div className="flex gap-2 mt-1">
                {moods.map(m => <button key={m.value} onClick={() => setMood(m.value)} className={`flex-1 p-2 rounded-lg border text-center transition-all ${mood === m.value ? 'selected-theme' : 'border-theme text-theme-muted'}`}><span className="text-2xl">{m.emoji}</span><p className="text-xs mt-1">{m.label}</p></button>)}
              </div>
            </div>
            <div><label className="text-sm font-medium text-theme-foreground">感想/备注（选填）</label>
              <Textarea placeholder="记录你的用餐感受..." value={comment} onChange={e => setComment(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" />
            </div>
            <div><label className="text-sm font-medium text-theme-foreground">照片（选填）</label>
              <div className="flex gap-2 mt-1 flex-wrap">
                {photos.map((p, i) => <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden"><img src={p} alt="" className="w-full h-full object-cover" /></div>)}
                <label className="w-16 h-16 border-2 border-dashed border-theme rounded-lg flex items-center justify-center text-theme-muted cursor-pointer bg-theme-background-warm">
                  <Camera size={20} /><input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1 border-theme text-theme-muted" onClick={() => dispatch({ type: 'HIDE_FEEDBACK' })}>跳过</Button>
              <Button className="flex-1 btn-primary-glow rounded-xl" onClick={handleSubmit}>保存反馈</Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-theme-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check size={32} className="text-theme-success" />
            </div>
            <p className="text-lg font-bold text-theme-success">反馈已保存！</p>
            <p className="text-sm text-theme-muted mt-1">感谢你的记录</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
