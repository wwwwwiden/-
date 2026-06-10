import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, MapPin, Navigation, Star, UtensilsCrossed
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { getPriceLabel, getDistance } from '@/utils/storage';
import type { Restaurant } from '@/types';

export default function RoutePlan() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [startPoint, setStartPoint] = useState('');
  const [endPoint, setEndPoint] = useState('');
  const [maxDetour, setMaxDetour] = useState(1);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<Restaurant[]>([]);
  const [selected, setSelected] = useState<Restaurant | null>(null);

  const handleSearch = () => {
    if (!startPoint.trim() || !endPoint.trim()) { alert('请输入起点和终点'); return; }
    let filtered = [...state.restaurants];
    if (state.user.location) {
      filtered.forEach(r => { if (r.location) r.distance = getDistance(state.user.location!.lat, state.user.location!.lng, r.location.lat, r.location.lng); });
      filtered.sort((a, b) => (a.distance || 999) - (b.distance || 999));
    }
    filtered = filtered.filter(r => (r.distance || 999) <= maxDetour * 2);
    setResults(filtered.slice(0, 10));
    setShowResults(true);
  };

  return (
    <div className="min-h-screen bg-theme-background">
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition"><ArrowLeft size={22} className="text-theme-foreground" /></button>
        <h1 className="text-lg font-bold text-theme-foreground">顺路美食</h1>
      </div>
      <div className="p-4 space-y-5">
        <div className="bg-theme-primary-light rounded-xl p-3 border border-theme-primary/20">
          <p className="text-sm text-theme-primary">输入起点和终点，发现沿途的美食餐厅。</p>
        </div>
        <div>
          <Label className="text-sm text-theme-muted">起点</Label>
          <div className="flex gap-2 mt-1">
            <Input placeholder="输入起点位置" value={startPoint} onChange={e => setStartPoint(e.target.value)} className="flex-1 bg-theme-background-warm border-theme" />
            <Button variant="outline" size="icon" className="border-theme"><MapPin size={16} className="text-theme-muted" /></Button>
          </div>
        </div>
        <div>
          <Label className="text-sm text-theme-muted">终点</Label>
          <div className="flex gap-2 mt-1">
            <Input placeholder="输入终点位置" value={endPoint} onChange={e => setEndPoint(e.target.value)} className="flex-1 bg-theme-background-warm border-theme" />
            <Button variant="outline" size="icon" className="border-theme"><MapPin size={16} className="text-theme-muted" /></Button>
          </div>
        </div>
        <div>
          <Label className="text-sm text-theme-muted">最大绕行距离: {maxDetour}km</Label>
          <Slider value={[maxDetour]} onValueChange={v => setMaxDetour(v[0])} max={5} step={0.5} className="mt-2" />
        </div>
        <Button onClick={handleSearch} className="w-full btn-primary-glow rounded-xl"><Navigation size={16} className="mr-2" />查找顺路餐厅</Button>
        {showResults && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-theme-foreground">顺路推荐 ({results.length})</h3>
            {results.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-3"><UtensilsCrossed size={28} className="text-theme-primary" /></div>
                <p className="text-theme-muted">附近没有餐厅</p>
              </div>
            ) : (
              results.map(r => (
                <Card key={r.id} className="cursor-pointer bg-theme-card border-theme shadow-soft-sm" onClick={() => setSelected(r)}>
                  <CardContent className="p-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm text-theme-foreground">{r.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 chip-primary rounded-full text-xs">{r.cuisineType}</span>
                          <span className="px-2 py-0.5 bg-theme-accent rounded-full text-xs text-theme-accent-foreground">{r.restaurantType}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-theme-muted">
                          <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400 fill-yellow-400" />{r.rating}</span>
                          <span>{getPriceLabel(r.priceRange)}</span>
                          {r.distance !== undefined && <span className="flex items-center gap-1"><MapPin size={12} />距路线{r.distance.toFixed(1)}km</span>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={() => setSelected(null)}>
          <div className="bg-theme-card w-full max-w-md rounded-t-2xl p-4 space-y-3 animate-slide-up border-t border-theme" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg text-theme-foreground">{selected.name}</h3>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-1 chip-primary rounded-full text-xs">{selected.cuisineType}</span>
              <span className="px-2 py-1 bg-theme-accent rounded-full text-xs text-theme-accent-foreground">{selected.restaurantType}</span>
            </div>
            <p className="text-sm text-theme-muted">{selected.location?.address}</p>
            <Button className="w-full btn-primary-glow rounded-xl" onClick={() => { dispatch({ type: 'ADD_FEEDBACK_QUEUE', payload: selected.id }); setSelected(null); }}>去这里吃</Button>
          </div>
        </div>
      )}
    </div>
  );
}
