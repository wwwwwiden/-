import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Calendar, Users, DollarSign,
  UtensilsCrossed, Plus, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import type { FoodCategory, PriceRange } from '@/types';
import { generateId, getPriceLabel } from '@/utils/storage';

const CUISINES: FoodCategory[] = ['中餐', '西餐', '日料', '韩料', '东南亚', '火锅', '烧烤', '快餐', '甜品', '饮品', '小吃', '自助餐'];

export default function Schedule() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [activity, setActivity] = useState('');
  const [location, setLocation] = useState('');
  const [people, setPeople] = useState(2);
  const [foodType, setFoodType] = useState<FoodCategory>('中餐');
  const [budget, setBudget] = useState<PriceRange>('moderate');

  const handleAdd = () => {
    if (!title.trim()) { alert('请输入活动名称'); return; }
    dispatch({ type: 'ADD_SCHEDULE', payload: { id: generateId(), title: title.trim(), date: new Date(date).toISOString(), activity: activity || '聚餐', location: location || '待定', people, foodType, budget, status: 'planned', createdAt: new Date().toISOString() } });
    setShowAdd(false); resetForm();
  };

  const resetForm = () => { setTitle(''); setDate(new Date().toISOString().split('T')[0]); setActivity(''); setLocation(''); setPeople(2); setFoodType('中餐'); setBudget('moderate'); };

  const plannedSchedules = state.schedules.filter(s => s.status === 'planned');
  const completedSchedules = state.schedules.filter(s => s.status === 'completed');

  return (
    <div className="min-h-screen bg-theme-background">
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition"><ArrowLeft size={22} className="text-theme-foreground" /></button>
          <h1 className="text-lg font-bold text-theme-foreground">日程规划</h1>
        </div>
        <Button size="sm" className="btn-primary-glow h-8 px-3 rounded-lg" onClick={() => setShowAdd(true)}><Plus size={16} className="mr-1" />新建</Button>
      </div>
      <div className="p-4 space-y-4">
        <div>
          <h2 className="font-bold text-theme-foreground mb-3">进行中 ({plannedSchedules.length})</h2>
          {plannedSchedules.length === 0 ? (
            <div className="text-center py-6">
              <div className="w-14 h-14 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-2"><Calendar size={24} className="text-theme-primary" /></div>
              <p className="text-sm text-theme-muted">暂无进行中的日程</p>
            </div>
          ) : (
            <div className="space-y-3">
              {plannedSchedules.map(s => (
                <Card key={s.id} className="bg-theme-card border-theme shadow-soft-sm">
                  <CardContent className="p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-sm text-theme-foreground">{s.title}</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-theme-muted">
                          <span className="flex items-center gap-1"><Calendar size={12} />{new Date(s.date).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Users size={12} />{s.people}人</span>
                          <span className="flex items-center gap-1"><DollarSign size={12} />{getPriceLabel(s.budget)}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs border-theme text-theme-muted">{s.foodType}</Badge>
                          <Badge variant="outline" className="text-xs border-theme text-theme-muted">{s.activity}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" variant="outline" className="flex-1 text-xs h-8 border-theme text-theme-primary"><UtensilsCrossed size={12} className="mr-1" />推荐餐厅</Button>
                      <Button size="sm" className="flex-1 text-xs h-8 bg-theme-success hover:bg-theme-success/90 text-white rounded-lg"><Check size={12} className="mr-1" />完成</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
        {completedSchedules.length > 0 && (
          <div>
            <h2 className="font-bold text-theme-foreground mb-3">已完成 ({completedSchedules.length})</h2>
            <div className="space-y-2">
              {completedSchedules.map(s => (
                <Card key={s.id} className="opacity-60 bg-theme-card border-theme">
                  <CardContent className="p-3 flex justify-between items-center">
                    <div><h3 className="font-semibold text-sm text-theme-foreground line-through">{s.title}</h3><p className="text-xs text-theme-muted">{new Date(s.date).toLocaleDateString()} · {s.people}人 · {s.foodType}</p></div>
                    <Badge className="bg-theme-success text-white">已完成</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">新建日程</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-sm text-theme-muted">活动名称 *</Label><Input placeholder="如：周末聚餐" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">日期</Label><Input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">活动类型</Label><Input placeholder="如：聚餐、约会、团建" value={activity} onChange={e => setActivity(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">地点</Label><Input placeholder="活动地点或区域" value={location} onChange={e => setLocation(e.target.value)} className="mt-1 bg-theme-background-warm border-theme" /></div>
            <div><Label className="text-sm text-theme-muted">人数: {people}</Label><Slider value={[people]} onValueChange={v => setPeople(v[0])} min={1} max={20} step={1} className="mt-2" /></div>
            <div><Label className="text-sm text-theme-muted">餐饮类型</Label>
              <div className="flex flex-wrap gap-2 mt-1">
                {CUISINES.map(c => <button key={c} onClick={() => setFoodType(c)} className={`px-3 py-1 rounded-full text-sm border transition-all ${foodType === c ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{c}</button>)}
              </div>
            </div>
            <div><Label className="text-sm text-theme-muted">预算</Label>
              <div className="grid grid-cols-4 gap-2 mt-1">
                {(['budget', 'moderate', 'expensive', 'luxury'] as PriceRange[]).map(p => <button key={p} onClick={() => setBudget(p)} className={`p-2 rounded-lg text-xs border transition-all ${budget === p ? 'selected-theme' : 'border-theme text-theme-muted'}`}>{getPriceLabel(p)}</button>)}
              </div>
            </div>
            <Button onClick={handleAdd} className="w-full btn-primary-glow rounded-xl">创建日程</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
