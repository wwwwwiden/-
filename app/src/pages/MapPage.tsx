import { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, MapPin, Navigation,
  Layers, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import type { Restaurant, TakeoutShop } from '@/types';

export default function MapPage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showTakeout, setShowTakeout] = useState(true);
  const [showRestaurants, setShowRestaurants] = useState(true);
  const [selectedItem, setSelectedItem] = useState<Restaurant | TakeoutShop | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (state.user.location) setUserPos({ lat: state.user.location.lat, lng: state.user.location.lng });
    else if (navigator.geolocation) navigator.geolocation.getCurrentPosition(pos => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }), () => setUserPos({ lat: 39.9042, lng: 116.4074 }));
  }, [state.user.location]);

  const latLngToXY = (lat: number, lng: number) => {
    if (!userPos) return { x: 0, y: 0 };
    const kmPerDeg = 111, pixelsPerKm = 15 * scale;
    const dLat = lat - userPos.lat, dLng = lng - userPos.lng;
    return { x: dLng * kmPerDeg * Math.cos(userPos.lat * Math.PI / 180) * pixelsPerKm + offset.x + 200, y: -dLat * kmPerDeg * pixelsPerKm + offset.y + 250 };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !userPos) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = 'hsl(var(--theme-background))';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'hsl(var(--theme-border))';
    ctx.lineWidth = 0.5;
    const gridSize = 50 * scale;
    for (let x = (offset.x % gridSize + gridSize) % gridSize; x < w; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = (offset.y % gridSize + gridSize) % gridSize; y < h; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    const center = latLngToXY(userPos.lat, userPos.lng);
    ctx.fillStyle = 'hsl(var(--theme-primary))';
    ctx.beginPath(); ctx.arc(center.x, center.y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'hsl(var(--theme-primary) / 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(center.x, center.y, 16, 0, Math.PI * 2); ctx.stroke();
    if (showRestaurants) {
      state.restaurants.forEach(r => {
        if (!r.location) return;
        const pos = latLngToXY(r.location.lat, r.location.lng);
        ctx.fillStyle = r.isFavorite ? 'hsl(var(--theme-danger))' : 'hsl(var(--theme-primary))';
        ctx.beginPath(); ctx.arc(pos.x, pos.y, r.isFavorite ? 7 : 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'hsl(var(--theme-foreground))';
        ctx.font = `${r.isFavorite ? 'bold' : 'normal'} ${Math.max(9, 10 * scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(r.name.substring(0, 6), pos.x, pos.y - 10);
      });
    }
    if (showTakeout) {
      state.takeouts.forEach(t => {
        if (!t.location) return;
        const pos = latLngToXY(t.location.lat, t.location.lng);
        ctx.fillStyle = 'hsl(var(--theme-stat-2))';
        ctx.beginPath(); ctx.arc(pos.x, pos.y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'hsl(var(--theme-muted-foreground))';
        ctx.font = `${Math.max(9, 10 * scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(t.name.substring(0, 6), pos.x, pos.y - 10);
      });
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(10, 10, 120, 100);
    ctx.strokeStyle = 'hsl(var(--theme-border))';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 120, 100);
    ctx.fillStyle = 'hsl(var(--theme-foreground))';
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('图例', 18, 26);
    ctx.font = '10px sans-serif';
    [{ c: 'hsl(var(--theme-primary))', t: '我的位置' }, { c: 'hsl(var(--theme-primary))', t: '餐厅' }, { c: 'hsl(var(--theme-danger))', t: '收藏餐厅' }, { c: 'hsl(var(--theme-stat-2))', t: '外卖店' }].forEach((item, i) => {
      const y = 40 + i * 18;
      ctx.fillStyle = item.c; ctx.beginPath(); ctx.arc(24, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'hsl(var(--theme-foreground))'; ctx.fillText(item.t, 34, y + 4);
    });
  }, [userPos, offset, scale, state.restaurants, state.takeouts, showRestaurants, showTakeout]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => { setIsDragging(true); dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y }; };
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => { if (!isDragging) return; setOffset({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y }); };
  const handleMouseUp = () => setIsDragging(false);
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => { e.preventDefault(); setScale(prev => Math.max(0.3, Math.min(5, prev + (e.deltaY > 0 ? -0.1 : 0.1)))); };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left, clickY = e.clientY - rect.top;
    let closest: (Restaurant | TakeoutShop) | null = null;
    let minDist = 20;
    if (showRestaurants) for (const r of state.restaurants) { if (!r.location) continue; const pos = latLngToXY(r.location.lat, r.location.lng); const dist = Math.sqrt((pos.x - clickX) ** 2 + (pos.y - clickY) ** 2); if (dist < minDist) { minDist = dist; closest = r; } }
    if (showTakeout) for (const t of state.takeouts) { if (!t.location) continue; const pos = latLngToXY(t.location.lat, t.location.lng); const dist = Math.sqrt((pos.x - clickX) ** 2 + (pos.y - clickY) ** 2); if (dist < minDist) { minDist = dist; closest = t; } }
    if (closest) { setSelectedItem(closest); setShowDetail(true); }
  };

  return (
    <div className="min-h-screen bg-theme-background">
      <div className="sticky top-0 z-40 bg-theme-card/90 backdrop-blur-md border-b border-theme px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-theme-accent transition"><ArrowLeft size={22} className="text-theme-foreground" /></button>
        <h1 className="text-lg font-bold text-theme-foreground">美食地图</h1>
        <Button variant="outline" size="sm" onClick={() => { setOffset({ x: 0, y: 0 }); setScale(1); }} className="ml-auto h-8 px-2 text-xs border-theme text-theme-primary rounded-lg">
          <Navigation size={14} className="mr-1" />定位
        </Button>
      </div>
      <div className="relative w-full" style={{ height: 'calc(100vh - 130px)' }}>
        <canvas ref={canvasRef} width={430} height={600} className="w-full h-full cursor-move" onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onWheel={handleWheel} onClick={handleCanvasClick} />
        <div className="absolute top-3 right-3 glass-card rounded-xl shadow-soft-sm p-3 space-y-2">
          <div className="flex items-center justify-between gap-3"><Label className="text-xs text-theme-foreground">显示餐厅</Label><Switch checked={showRestaurants} onCheckedChange={setShowRestaurants} /></div>
          <div className="flex items-center justify-between gap-3"><Label className="text-xs text-theme-foreground">显示外卖</Label><Switch checked={showTakeout} onCheckedChange={setShowTakeout} /></div>
        </div>
        <div className="absolute bottom-3 right-3 flex flex-col gap-1">
          <Button variant="outline" size="icon" className="h-9 w-9 bg-theme-card border-theme rounded-lg" onClick={() => setScale(s => Math.min(5, s + 0.3))}><Layers size={16} /></Button>
          <Button variant="outline" size="icon" className="h-9 w-9 bg-theme-card border-theme rounded-lg" onClick={() => setScale(s => Math.max(0.3, s - 0.3))}><span className="text-lg">-</span></Button>
        </div>
        <div className="absolute bottom-3 left-3 glass-card rounded-lg shadow-soft-sm px-3 py-2 text-xs text-theme-muted">
          <p>餐厅: {state.restaurants.length} | 外卖: {state.takeouts.length}</p>
          <p>缩放: {(scale * 100).toFixed(0)}%</p>
        </div>
      </div>
      {showDetail && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={() => setShowDetail(false)}>
          <div className="bg-theme-card w-full max-w-md rounded-t-2xl p-4 space-y-3 animate-slide-up border-t border-theme" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-theme-foreground">{selectedItem.name}</h3>
              <button onClick={() => setShowDetail(false)} className="p-1 text-theme-muted">✕</button>
            </div>
            {'restaurantType' in selectedItem ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 chip-primary rounded-full text-xs">{selectedItem.cuisineType}</span>
                  <span className="px-2 py-1 bg-theme-accent rounded-full text-xs text-theme-accent-foreground">{selectedItem.restaurantType}</span>
                </div>
                <p className="text-sm text-theme-muted flex items-center gap-1"><MapPin size={14} /> {selectedItem.location?.address || '未设置'}</p>
                <div className="flex items-center gap-3 text-sm text-theme-muted">
                  <span className="flex items-center gap-1"><Star size={14} className="text-yellow-400 fill-yellow-400" />{selectedItem.rating}</span>
                  <span>已去{selectedItem.visitCount}次</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 chip-primary rounded-full text-xs">{selectedItem.cuisineType}</span>
                  <span className="px-2 py-1 bg-theme-accent rounded-full text-xs text-theme-accent-foreground">{selectedItem.platform}</span>
                </div>
                <p className="text-sm text-theme-muted">配送: {selectedItem.deliveryTime}分钟 | 起送: ￥{selectedItem.minDeliveryPrice}</p>
              </div>
            )}
            <Button className="w-full btn-primary-glow rounded-xl" onClick={() => { if ('restaurantType' in selectedItem) dispatch({ type: 'ADD_FEEDBACK_QUEUE', payload: selectedItem.id }); setShowDetail(false); }}>
              {'restaurantType' in selectedItem ? '去这里吃' : '去下单'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
