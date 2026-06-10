import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, MapPin, Star,
  Sparkles, X, Shuffle, List, Flame, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Restaurant, TrafficMode, PriceRange, Taste, FoodCategory } from '@/types';
import { getPriceLabel } from '@/utils/storage';

const ALL_TASTES: Taste[] = ['辣', '酸', '甜', '咸', '鲜', '麻', '清淡', '重口', '酸甜', '酸辣'];
const TRAFFIC_MODES: TrafficMode[] = ['步行', '骑行', '公交', '地铁', '驾车', '打车'];
type DecisionMode = 'choose' | 'spin' | 'list';

export default function MultiRecommend() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [personCount, setPersonCount] = useState(2);
  const [personLocations, setPersonLocations] = useState<string[]>(['', '']);
  const [personTastes, setPersonTastes] = useState<Taste[][]>([[], []]);
  const [priceRange, setPriceRange] = useState<PriceRange>('moderate');
  const [cuisineType, setCuisineType] = useState<FoodCategory | ''>('');
  const [trafficMode, setTrafficMode] = useState<TrafficMode>('步行');
  const [hungerLevel, setHungerLevel] = useState(5);
  const [showResults, setShowResults] = useState(false);
  const [candidates, setCandidates] = useState<Restaurant[]>([]);
  const [alternatives, setAlternatives] = useState<Restaurant[]>([]);
  const [selected, setSelected] = useState<Restaurant | null>(null);
  const [showSpin, setShowSpin] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<string | null>(null);

  const mergedTastes = useMemo(() => {
    if (personTastes.every(pt => pt.length === 0)) return [];
    const allTastes = personTastes.flat();
    const counts: Record<string, number> = {};
    allTastes.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
    return Object.entries(counts).filter(([, c]) => c >= personCount).map(([t]) => t as Taste);
  }, [personTastes, personCount]);

  const handlePersonCountChange = (n: number) => {
    setPersonCount(n);
    setPersonLocations(prev => { const next = [...prev]; while (next.length < n) next.push(''); return next.slice(0, n); });
    setPersonTastes(prev => { const next = [...prev]; while (next.length < n) next.push([]); return next.slice(0, n); });
  };

  const togglePersonTaste = (personIdx: number, taste: Taste) => {
    setPersonTastes(prev => { const next = [...prev]; next[personIdx] = next[personIdx].includes(taste) ? next[personIdx].filter(t => t !== taste) : [...next[personIdx], taste]; return next; });
  };

  const handleRecommend = () => {
    let results = [...state.restaurants].filter(r => r.priceRange === priceRange);
    if (cuisineType) results = results.filter(r => r.cuisineType === cuisineType);
    if (mergedTastes.length > 0) results = results.filter(r => mergedTastes.some(t => r.tastes.includes(t)));
    if (hungerLevel >= 8) results.sort((a, b) => (b.restaurantType === '快餐' ? 1 : 0) - (a.restaurantType === '快餐' ? 1 : 0));
    setCandidates(results);
    setShowResults(true);
  };

  const handleDecision = (mode: DecisionMode) => {
    if (mode === 'spin' && alternatives.length >= 2) { setShowSpin(true); handleSpin(alternatives); }
  };

  const handleSpin = (items: Restaurant[]) => {
    if (items.length === 0) return;
    setIsSpinning(true);
    const spins = 5 + Math.floor(Math.random() * 3);
    const segmentAngle = 360 / items.length;
    const randomIndex = Math.floor(Math.random() * items.length);
    setSpinAngle(spins * 360 + randomIndex * segmentAngle);
    setTimeout(() => { setIsSpinning(false); setSpinResult(items[randomIndex].name); setSelected(items[randomIndex]); }, 3000);
  };

  const handleAction = (r: Restaurant, action: 'select' | 'alternative') => {
    if (action === 'select') setSelected(r);
    else setAlternatives(prev => [...prev, r]);
    setCandidates(prev => prev.filter(c => c.id !== r.id));
  };

  return (
    <div className="min-h-screen bg-theme-background">
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition"><ArrowLeft size={22} className="text-theme-foreground" /></button>
        <h1 className="text-lg font-bold text-theme-foreground">多人聚餐推荐</h1>
      </div>
      <div className="p-4 space-y-5">
        <div>
          <Label className="text-sm text-theme-muted">聚餐人数: {personCount}人</Label>
          <div className="flex gap-2 mt-2">
            {[2, 3, 4, 5, 6].map(n => <button key={n} onClick={() => handlePersonCountChange(n)} className={`flex-1 p-2.5 rounded-xl text-sm border transition-all ${personCount === n ? 'selected-theme' : 'bg-theme-background-warm text-theme-muted border-theme'}`}>{n}人</button>)}
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-sm text-theme-muted">人员位置</Label>
          {Array.from({ length: personCount }).map((_, i) => (
            <div key={i} className="flex gap-2">
              <div className="w-8 h-8 rounded-full bg-theme-primary-light flex items-center justify-center text-xs text-theme-primary font-medium flex-shrink-0">{i + 1}</div>
              <Input placeholder={`第${i + 1}个人的位置`} value={personLocations[i]} onChange={e => { const next = [...personLocations]; next[i] = e.target.value; setPersonLocations(next); }} className="flex-1 bg-theme-background-warm border-theme" />
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <Label className="text-sm text-theme-muted">口味偏好</Label>
          {Array.from({ length: personCount }).map((_, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="w-8 h-8 rounded-full bg-theme-accent flex items-center justify-center text-xs text-theme-accent-foreground font-medium flex-shrink-0 mt-1">{i + 1}</div>
              <div className="flex flex-wrap gap-1 flex-1">
                {ALL_TASTES.map(t => <button key={t} onClick={() => togglePersonTaste(i, t)} className={`px-2 py-0.5 rounded-full text-xs border transition-all ${personTastes[i]?.includes(t) ? 'selected-theme-outline' : 'border-theme text-theme-muted'}`}>{t}</button>)}
              </div>
            </div>
          ))}
          {mergedTastes.length > 0 && <p className="text-xs text-theme-primary bg-theme-primary-light p-2 rounded-lg">共同口味: {mergedTastes.join(', ')}</p>}
        </div>
        <div className="space-y-4">
          <h2 className="font-bold text-theme-foreground">筛选条件</h2>
          <div>
            <Label className="text-sm text-theme-muted">预算范围</Label>
            <div className="grid grid-cols-4 gap-2 mt-1">
              {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => <button key={p} onClick={() => setPriceRange(p)} className={`p-2 rounded-lg text-xs border transition-all ${priceRange === p ? 'selected-theme' : 'bg-theme-background-warm text-theme-muted border-theme'}`}>{getPriceLabel(p)}</button>)}
            </div>
          </div>
          <div>
            <Label className="text-sm text-theme-muted">菜系（可选）</Label>
            <select className="w-full mt-1 p-2.5 rounded-xl border border-theme bg-theme-background-warm text-sm text-theme-foreground" value={cuisineType} onChange={e => setCuisineType(e.target.value as FoodCategory)}>
              <option value="">不限</option>
              {['中餐', '西餐', '日料', '韩料', '东南亚', '火锅', '烧烤', '快餐', '甜品', '饮品', '小吃', '自助餐'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <Label className="text-sm text-theme-muted">交通方式</Label>
            <div className="flex gap-2 mt-1 overflow-x-auto scrollbar-hide">
              {TRAFFIC_MODES.map(m => <button key={m} onClick={() => setTrafficMode(m)} className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-all ${trafficMode === m ? 'selected-theme' : 'bg-theme-background-warm text-theme-muted border border-theme'}`}>{m}</button>)}
            </div>
          </div>
          <div>
            <Label className="text-sm text-theme-muted">饥饿程度: {hungerLevel}/10</Label>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-theme-muted">不饿</span>
              <Slider value={[hungerLevel]} onValueChange={v => setHungerLevel(v[0])} max={10} step={1} className="flex-1" />
              <span className="text-xs text-theme-muted">很饿</span>
            </div>
          </div>
        </div>
        <Button onClick={handleRecommend} className="w-full btn-primary-glow rounded-xl"><Sparkles size={16} className="mr-2" />开始推荐</Button>
        {showResults && (
          <div className="space-y-4">
            {alternatives.length >= 2 && !selected && (
              <div className="bg-theme-primary-light rounded-xl p-3 border border-theme-primary/20">
                <p className="text-sm text-theme-primary mb-2">已有 {alternatives.length} 个备选，请选择决策方式：</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="border-theme text-theme-foreground" onClick={() => handleDecision('spin')}><Shuffle size={14} className="mr-1" />转盘抽签</Button>
                  <Button variant="outline" size="sm" className="border-theme text-theme-foreground" onClick={() => handleDecision('list')}><List size={14} className="mr-1" />列表对比</Button>
                </div>
              </div>
            )}
            {selected && (
              <Card className="border-theme-primary bg-theme-primary-light">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Check size={20} className="text-theme-success" />
                    <h3 className="font-bold text-theme-foreground">已选定: {selected.name}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge className="bg-theme-primary text-white">{selected.cuisineType}</Badge>
                    <Badge variant="outline" className="border-theme text-theme-muted">{selected.restaurantType}</Badge>
                    <Badge variant="outline" className="border-theme text-theme-muted">{getPriceLabel(selected.priceRange)}</Badge>
                  </div>
                  <p className="text-sm text-theme-muted flex items-center gap-1"><MapPin size={14} />{selected.location?.address}</p>
                  {selected.groupBuyLink && <Button variant="outline" size="sm" className="mt-2 border-theme text-theme-primary" onClick={() => window.open(selected.groupBuyLink, '_blank')}>查看团购</Button>}
                  <Button className="mt-2 w-full btn-primary-glow rounded-xl" onClick={() => { dispatch({ type: 'ADD_FEEDBACK_QUEUE', payload: selected.id }); navigate('/'); }}>去这里吃</Button>
                </CardContent>
              </Card>
            )}
            {!selected && candidates.length > 0 && (
              <div>
                <h3 className="font-bold text-sm text-theme-foreground mb-2">
                  推荐餐厅 ({candidates.length})
                  {hungerLevel >= 8 && <span className="text-xs text-theme-danger ml-2 flex items-center gap-1 inline-flex"><Flame size={12} />饥饿模式</span>}
                </h3>
                <div className="space-y-2">
                  {candidates.map(r => (
                    <Card key={r.id} className="bg-theme-card border-theme shadow-soft-sm">
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm text-theme-foreground">{r.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.cuisineType}</Badge>
                              <Badge variant="outline" className="text-xs border-theme text-theme-muted">{r.restaurantType}</Badge>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-theme-muted">
                              <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400 fill-yellow-400" />{r.rating}</span>
                              <span>{getPriceLabel(r.priceRange)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1 mt-2">
                          <Button size="sm" variant="outline" className="flex-1 text-xs h-8 border-theme text-theme-primary" onClick={() => handleAction(r, 'select')}><Check size={12} className="mr-1" />直接选择</Button>
                          <Button size="sm" variant="outline" className="flex-1 text-xs h-8 border-theme text-theme-foreground" onClick={() => handleAction(r, 'alternative')}>备选</Button>
                          <Button size="sm" variant="outline" className="text-xs h-8 px-2 border-theme text-theme-muted" onClick={() => setCandidates(prev => prev.filter(c => c.id !== r.id))}><X size={12} /></Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
            {candidates.length === 0 && !selected && <div className="text-center py-8"><p className="text-theme-muted">没有符合条件的餐厅</p></div>}
          </div>
        )}
      </div>
      <Dialog open={showSpin} onOpenChange={setShowSpin}>
        <DialogContent className="max-w-md bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">转盘抽签</DialogTitle></DialogHeader>
          <div className="flex flex-col items-center py-4">
            <div className="relative w-64 h-64 mb-6">
              <svg viewBox="0 0 200 200" className="w-full h-full" style={{ transform: `rotate(${spinAngle}deg)`, transition: isSpinning ? 'transform 3s cubic-bezier(0.2, 0.8, 0.3, 1)' : 'none' }}>
                {alternatives.map((a, i) => {
                  const sa = i * (360 / alternatives.length), ea = (i + 1) * (360 / alternatives.length);
                  const sr = (sa - 90) * Math.PI / 180, er = (ea - 90) * Math.PI / 180;
                  const colors = ['#f4a6b5', '#a8d8c8', '#9ecbf0', '#c9b8e0', '#f0d4a8', '#b8d4e0', '#e8b8c8', '#a0d0d0'];
                  return (
                    <g key={a.id}>
                      <path d={`M 100 100 L ${100 + 90 * Math.cos(sr)} ${100 + 90 * Math.sin(sr)} A 90 90 0 0 1 ${100 + 90 * Math.cos(er)} ${100 + 90 * Math.sin(er)} Z`} fill={colors[i % colors.length]} stroke="white" strokeWidth="2" />
                      <text x={100 + 60 * Math.cos((sr + er) / 2)} y={100 + 60 * Math.sin((sr + er) / 2)} textAnchor="middle" dominantBaseline="middle" className="text-xs fill-white font-medium">{a.name.length > 4 ? a.name.substring(0, 4) + '..' : a.name}</text>
                    </g>
                  );
                })}
              </svg>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2"><div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[20px] border-l-transparent border-r-transparent border-t-theme-danger" /></div>
            </div>
            {spinResult && !isSpinning && <div className="text-center mb-4"><p className="text-lg font-bold text-theme-primary">{spinResult}</p></div>}
            <Button onClick={() => handleSpin(alternatives)} disabled={isSpinning} className="btn-primary-glow rounded-xl w-32">{isSpinning ? '转呀转...' : '重新抽取'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
