import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Calendar, Star, DollarSign, ChevronRight,
  UtensilsCrossed
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatDate, getCurrentMonth } from '@/utils/storage';

type ViewMode = 'list' | 'stats' | 'bills';

export default function Footprint() {
  const { state } = useApp();
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [showMonthDetail, setShowMonthDetail] = useState(false);

  const groupedFootprints = useMemo(() => {
    const groups: Record<string, typeof state.footprints> = {};
    [...state.footprints].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).forEach(f => {
      const month = f.date.substring(0, 7);
      if (!groups[month]) groups[month] = [];
      groups[month].push(f);
    });
    return groups;
  }, [state.footprints]);

  const months = useMemo(() => Object.keys(groupedFootprints).sort().reverse(), [groupedFootprints]);

  const monthStats = useMemo(() => {
    const entries = groupedFootprints[selectedMonth] || [];
    const totalSpent = entries.reduce((s, e) => s + e.price, 0);
    const restaurantCount = new Set(entries.map(e => e.restaurantName)).size;
    const avgRating = entries.length > 0 ? entries.reduce((s, e) => s + e.rating, 0) / entries.length : 0;
    const dishCount: Record<string, number> = {};
    entries.forEach(e => e.dishes.forEach(d => { dishCount[d] = (dishCount[d] || 0) + 1; }));
    const topDishes = Object.entries(dishCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const areaCount: Record<string, number> = {};
    entries.forEach(e => { if (e.location?.address) { const area = e.location.address.split(/[区市县]/)[0]; areaCount[area] = (areaCount[area] || 0) + 1; } });
    const topAreas = Object.entries(areaCount).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return { totalSpent, restaurantCount, avgRating, topDishes, topAreas, entries };
  }, [groupedFootprints, selectedMonth]);

  const yearStats = useMemo(() => {
    const year = selectedMonth.substring(0, 4);
    const yearEntries = state.footprints.filter(f => f.date.startsWith(year));
    const totalSpent = yearEntries.reduce((s, e) => s + e.price, 0);
    const totalRestaurants = new Set(yearEntries.map(e => e.restaurantName)).size;
    const dineInCount = yearEntries.filter(e => e.type === 'dine-in').length;
    const takeoutCount = yearEntries.filter(e => e.type === 'takeout').length;
    const monthlySpending: Record<string, number> = {};
    yearEntries.forEach(e => { const m = e.date.substring(0, 7); monthlySpending[m] = (monthlySpending[m] || 0) + e.price; });
    return { totalSpent, totalRestaurants, dineInCount, takeoutCount, monthlySpending };
  }, [state.footprints, selectedMonth]);

  const billStats = useMemo(() => {
    const totalBills = state.bills.reduce((s, b) => s + b.amount, 0);
    const thisMonthBills = state.bills.filter(b => b.date.startsWith(selectedMonth));
    const thisMonthTotal = thisMonthBills.reduce((s, b) => s + b.amount, 0);
    const categoryTotal: Record<string, number> = {};
    state.bills.forEach(b => { categoryTotal[b.category] = (categoryTotal[b.category] || 0) + b.amount; });
    return { totalBills, thisMonthTotal, categoryTotal };
  }, [state.bills, selectedMonth]);

  return (
    <div className="min-h-screen bg-theme-background pb-20">
      {/* 顶部栏 */}
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 pt-4 pb-3">
        <h1 className="text-lg font-bold text-theme-foreground mb-3">美食足迹</h1>
        <div className="flex gap-1 bg-theme-background-warm rounded-xl p-1 border border-theme">
          {[
            { key: 'list' as ViewMode, label: '记录', icon: Calendar },
            { key: 'stats' as ViewMode, label: '统计', icon: Star },
            { key: 'bills' as ViewMode, label: '记账', icon: DollarSign },
          ].map(v => (
            <button key={v.key} onClick={() => setViewMode(v.key)}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-sm transition-all ${viewMode === v.key ? 'selected-theme' : 'text-theme-muted'}`}>
              <v.icon size={14} />{v.label}
            </button>
          ))}
        </div>
      </div>

      {/* 记录视图 */}
      {viewMode === 'list' && (
        <div className="px-4 mt-4">
          {months.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-3"><UtensilsCrossed size={28} className="text-theme-primary" /></div>
              <p className="text-theme-muted">暂无用餐记录</p>
              <p className="text-sm text-theme-muted mt-1">去餐厅列表选择"去这里吃"开始记录</p>
            </div>
          ) : (
            months.map(month => (
              <div key={month} className="mb-6">
                <button onClick={() => { setSelectedMonth(month); setShowMonthDetail(true); }} className="flex items-center justify-between w-full mb-3">
                  <h2 className="font-bold text-theme-foreground">{month}月</h2>
                  <div className="flex items-center gap-1 text-sm text-theme-muted"><span>{groupedFootprints[month].length}次用餐</span><ChevronRight size={16} /></div>
                </button>
                <div className="space-y-3">
                  {groupedFootprints[month].slice(0, 5).map(f => (
                    <Card key={f.id} className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-sm text-theme-foreground">{f.restaurantName}</h3>
                          <p className="text-xs text-theme-muted mt-1">{formatDate(f.date)}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs border-theme text-theme-muted">{f.type === 'dine-in' ? '堂食' : f.type === 'takeout' ? '外卖' : '其他'}</Badge>
                            {f.dishes.length > 0 && <span className="text-xs text-theme-muted">{f.dishes.slice(0, 3).join(', ')}</span>}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-sm text-theme-primary">￥{f.price}</p>
                          <div className="flex items-center gap-1 text-xs text-theme-muted"><Star size={12} className="text-yellow-400 fill-yellow-400" />{f.rating}</div>
                        </div>
                      </div>
                      {f.comment && <p className="text-xs text-theme-muted mt-2 bg-theme-background-warm p-2 rounded-lg">{f.comment}</p>}
                    </CardContent></Card>
                  ))}
                  {groupedFootprints[month].length > 5 && (
                    <button onClick={() => { setSelectedMonth(month); setShowMonthDetail(true); }} className="w-full text-center text-sm text-theme-primary py-2">查看全部 {groupedFootprints[month].length} 条记录</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 统计视图 */}
      {viewMode === 'stats' && (
        <div className="px-4 mt-4 space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {months.map(m => (
              <button key={m} onClick={() => setSelectedMonth(m)} className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-all ${selectedMonth === m ? 'selected-theme' : 'bg-theme-background-warm text-theme-muted border border-theme'}`}>{m}</button>
            ))}
          </div>
          <Card className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-4">
            <h3 className="font-bold text-sm text-theme-foreground mb-3">{selectedMonth} 美食月报</h3>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div><p className="text-xl font-bold text-theme-primary">￥{monthStats.totalSpent.toFixed(0)}</p><p className="text-xs text-theme-muted">总消费</p></div>
              <div><p className="text-xl font-bold stat-card-2 text-white rounded-lg inline-block px-2">{monthStats.restaurantCount}</p><p className="text-xs text-theme-muted mt-1">探店数</p></div>
              <div><p className="text-xl font-bold stat-card-3 text-white rounded-lg inline-block px-2">{monthStats.avgRating.toFixed(1)}</p><p className="text-xs text-theme-muted mt-1">平均评分</p></div>
            </div>
          </CardContent></Card>
          {monthStats.topDishes.length > 0 && (
            <Card className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-4">
              <h3 className="font-bold text-sm text-theme-foreground mb-3">本月最爱菜品</h3>
              <div className="space-y-2">
                {monthStats.topDishes.map(([dish, count], i) => (
                  <div key={dish} className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-theme-primary text-white text-xs flex items-center justify-center">{i + 1}</span>
                    <span className="flex-1 text-sm text-theme-foreground">{dish}</span>
                    <span className="text-sm text-theme-muted">{count}次</span>
                    <div className="w-20 h-2 bg-theme-primary-muted rounded-full overflow-hidden"><div className="h-full bg-theme-primary rounded-full" style={{ width: `${(count / monthStats.topDishes[0][1]) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </CardContent></Card>
          )}
          {monthStats.topAreas.length > 0 && (
            <Card className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-4">
              <h3 className="font-bold text-sm text-theme-foreground mb-3">常去区域</h3>
              <div className="flex flex-wrap gap-2">{monthStats.topAreas.map(([area, count]) => <Badge key={area} variant="outline" className="text-sm border-theme text-theme-muted">{area} ({count}次)</Badge>)}</div>
            </CardContent></Card>
          )}
          <Card className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-4">
            <h3 className="font-bold text-sm text-theme-foreground mb-3">{selectedMonth.substring(0, 4)} 年度概览</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-theme-background-warm rounded-lg p-3 text-center"><p className="text-lg font-bold text-theme-primary">￥{yearStats.totalSpent.toFixed(0)}</p><p className="text-xs text-theme-muted">年度总消费</p></div>
              <div className="bg-theme-background-warm rounded-lg p-3 text-center"><p className="text-lg font-bold stat-card-1 text-white rounded-lg inline-block px-2">{yearStats.totalRestaurants}</p><p className="text-xs text-theme-muted mt-1">探店总数</p></div>
              <div className="bg-theme-background-warm rounded-lg p-3 text-center"><p className="text-lg font-bold text-theme-success">{yearStats.dineInCount}</p><p className="text-xs text-theme-muted">堂食次数</p></div>
              <div className="bg-theme-background-warm rounded-lg p-3 text-center"><p className="text-lg font-bold text-theme-primary">{yearStats.takeoutCount}</p><p className="text-xs text-theme-muted">外卖次数</p></div>
            </div>
            {Object.keys(yearStats.monthlySpending).length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-theme-foreground mb-2">月度消费趋势</h4>
                <div className="flex items-end gap-1 h-24">
                  {Object.entries(yearStats.monthlySpending).sort().map(([m, amount]) => {
                    const maxAmount = Math.max(...Object.values(yearStats.monthlySpending));
                    return <div key={m} className="flex-1 flex flex-col items-center gap-1"><div className="w-full bg-theme-primary/40 rounded-t" style={{ height: `${maxAmount > 0 ? (amount / maxAmount) * 100 : 0}%` }} /><span className="text-[10px] text-theme-muted">{m.substring(5)}</span></div>;
                  })}
                </div>
              </div>
            )}
          </CardContent></Card>
        </div>
      )}

      {/* 记账视图 */}
      {viewMode === 'bills' && (
        <div className="px-4 mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-3 text-center">
              <p className="text-xl font-bold text-theme-primary">￥{billStats.totalBills.toFixed(0)}</p><p className="text-xs text-theme-muted">总支出</p>
            </CardContent></Card>
            <Card className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-3 text-center">
              <p className="text-xl font-bold stat-card-2 text-white rounded-lg inline-block px-2">￥{billStats.thisMonthTotal.toFixed(0)}</p><p className="text-xs text-theme-muted mt-1">本月支出</p>
            </CardContent></Card>
          </div>
          {Object.keys(billStats.categoryTotal).length > 0 && (
            <Card className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-4">
              <h3 className="font-bold text-sm text-theme-foreground mb-3">分类支出</h3>
              <div className="space-y-2">
                {Object.entries(billStats.categoryTotal).sort((a, b) => b[1] - a[1]).map(([cat, amount]) => {
                  const labels: Record<string, string> = { 'dine-in': '堂食', 'takeout': '外卖', 'snack': '小吃', 'drink': '饮品', 'other': '其他' };
                  return (
                    <div key={cat} className="flex items-center gap-3">
                      <span className="flex-1 text-sm text-theme-foreground">{labels[cat] || cat}</span>
                      <span className="text-sm text-theme-muted">￥{amount.toFixed(0)}</span>
                      <div className="w-20 h-2 bg-theme-primary-muted rounded-full overflow-hidden"><div className="h-full bg-theme-primary rounded-full" style={{ width: `${(amount / billStats.totalBills) * 100}%` }} /></div>
                    </div>
                  );
                })}
              </div>
            </CardContent></Card>
          )}
          <div className="space-y-2">
            {state.bills.length === 0 ? (
              <div className="text-center py-8"><div className="w-16 h-16 bg-theme-primary-light rounded-2xl flex items-center justify-center mx-auto mb-3"><DollarSign size={28} className="text-theme-primary" /></div><p className="text-theme-muted">暂无记账记录</p></div>
            ) : (
              state.bills.slice(0, 30).map(b => (
                <Card key={b.id} className="bg-theme-card border-theme shadow-soft-sm"><CardContent className="p-3 flex justify-between items-center">
                  <div><p className="font-medium text-sm text-theme-foreground">{b.restaurantName}</p><p className="text-xs text-theme-muted">{formatDate(b.date)} · {b.dishes.join(', ')}</p></div>
                  <p className="font-semibold text-theme-primary">￥{b.amount.toFixed(1)}</p>
                </CardContent></Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* 月度详情弹窗 */}
      <Dialog open={showMonthDetail} onOpenChange={setShowMonthDetail}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto bg-theme-card border-theme">
          <DialogHeader><DialogTitle className="text-theme-foreground">{selectedMonth} 用餐详情</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {monthStats.entries.map(f => (
              <div key={f.id} className="bg-theme-background-warm rounded-xl p-3">
                <div className="flex justify-between items-start">
                  <div><p className="font-medium text-sm text-theme-foreground">{f.restaurantName}</p><p className="text-xs text-theme-muted">{formatDate(f.date)}</p></div>
                  <div className="text-right"><p className="text-sm font-semibold text-theme-primary">￥{f.price}</p><div className="flex items-center gap-1 text-xs text-theme-muted"><Star size={12} className="text-yellow-400 fill-yellow-400" />{f.rating}</div></div>
                </div>
                {f.dishes.length > 0 && <div className="flex flex-wrap gap-1 mt-1">{f.dishes.map(d => <span key={d} className="text-xs bg-theme-card px-1.5 py-0.5 rounded text-theme-muted">{d}</span>)}</div>}
                {f.comment && <p className="text-xs text-theme-muted mt-1">{f.comment}</p>}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
