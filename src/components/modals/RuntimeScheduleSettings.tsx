import { useState } from 'react';
import { RuntimeSchedule } from '../../utils/runtimeSchedule';
interface Props {
  enabled: boolean; onEnabled: (value: boolean) => void;
  schedules: RuntimeSchedule[]; onSchedules: (value: RuntimeSchedule[]) => void;
  selected: string; onSelected: (value: string) => void;
  batchEnabled: boolean; onBatchEnabled: (value: boolean) => void;
  batchSize: number; onBatchSize: (value: number) => void;
  restSeconds: number; onRestSeconds: (value: number) => void;
}
export function RuntimeScheduleSettings(p: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<RuntimeSchedule[]>([]);
  const [active, setActive] = useState('');
  const [error, setError] = useState('');
  const current = draft.find(s => s.id === active);
  const update = (changes: Partial<RuntimeSchedule>) => setDraft(draft.map(s => s.id === active ? {...s, ...changes} : s));
  const field = 'border border-slate-300 dark:border-slate-600 rounded-md p-2 bg-white dark:bg-slate-900 text-xs w-full';
  const add = () => { const s: RuntimeSchedule = {id: crypto.randomUUID(), name: `Lịch ${draft.length + 1}`, type:'interval', intervalSeconds:3600, times:['09:00']}; setDraft([...draft,s]); setActive(s.id); };
  return <div className="space-y-4 text-slate-700 dark:text-slate-200 text-xs [&_button]:cursor-pointer [&_button]:transition-colors [&_select]:cursor-pointer">
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-blue-600">Giữ ứng dụng mở để lịch hoạt động. Lịch chạy lại toàn bộ profile đã chọn, không chạy chồng phiên.</div>
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
      <h3 className="font-semibold">📅 Lịch chạy</h3>
      <label className="flex gap-2 cursor-pointer"><input className="cursor-pointer" type="checkbox" checked={p.enabled} onChange={e=>p.onEnabled(e.target.checked)}/>Bật lịch chạy</label>
      {p.enabled && <div className="flex gap-2"><select className={field} value={p.selected} onChange={e=>p.onSelected(e.target.value)}><option value="">Chọn lịch chạy</option>{p.schedules.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><button className="border rounded-md px-3 shrink-0 text-blue-600" onClick={()=>{setDraft(p.schedules.map(s=>({...s,times:[...s.times]})));setActive(p.selected || p.schedules[0]?.id || '');setError('');setEditing(true);}}>Quản lý lịch</button></div>}
    </div>
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
      <h3 className="font-semibold">⏸ Chạy theo đợt</h3>
      <label className="flex gap-2 cursor-pointer"><input className="cursor-pointer" type="checkbox" checked={p.batchEnabled} onChange={e=>p.onBatchEnabled(e.target.checked)}/>Nghỉ giữa các đợt chạy</label>
      {p.batchEnabled && <><div className="grid grid-cols-4 items-end gap-2"><label>Số profile / đợt<input aria-label="Số profile mỗi đợt" className={field} type="number" min="1" value={p.batchSize} onChange={e=>p.onBatchSize(Math.max(1,Math.floor(Number(e.target.value)||1)))}/></label><fieldset className="col-span-3"><legend className="mb-1">Thời gian nghỉ</legend><div className="grid grid-cols-3 gap-2">{['Giờ', 'Phút', 'Giây'].map((label, index) => {
        const units = [3600, 60, 1];
        const values = [Math.floor(p.restSeconds / 3600), Math.floor(p.restSeconds / 60) % 60, p.restSeconds % 60];
        return <label key={label} className="text-slate-500">{label}<input aria-label={`Thời gian nghỉ - ${label}`} className={field} type="number" min="0" max={index === 0 ? undefined : 59} value={values[index]} onChange={e => {
          const value = Math.max(0, Math.min(index === 0 ? Number.MAX_SAFE_INTEGER : 59, Math.floor(Number(e.target.value) || 0)));
          p.onRestSeconds(p.restSeconds - values[index] * units[index] + value * units[index]);
        }}/></label>;
      })}</div></fieldset></div><p>Ví dụ: chạy xong 10 profile → nghỉ → chạy 10 profile tiếp. Số chạy đồng thời theo Worker ở Session Configuration.</p></>}
    </div>
    {editing && <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center"><div role="dialog" aria-label="Quản lý lịch chạy" className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-[720px] max-w-[95vw] p-5 space-y-4"><h2 className="font-bold text-base">Quản lý lịch chạy</h2><div className="flex gap-4 min-h-[280px]"><div className="w-44 border rounded-lg p-2 space-y-2">{draft.map(s=><div key={s.id} className="flex gap-1"><button className={`flex-1 rounded p-2 text-left ${active===s.id?'bg-blue-100 text-blue-700':''}`} onClick={()=>setActive(s.id)}>{s.name}</button><button aria-label={`Xóa ${s.name}`} className="text-red-500" onClick={()=>setDraft(draft.filter(x=>x.id!==s.id))}>×</button></div>)}<button className="text-blue-600 p-2" onClick={add}>＋ Thêm lịch</button></div><div className="flex-1 space-y-4">{current ? <><label>Tên lịch<input className={field} value={current.name} onChange={e=>update({name:e.target.value})}/></label><div className="flex gap-4"><label className="cursor-pointer"><input className="cursor-pointer" type="radio" checked={current.type==='interval'} onChange={()=>update({type:'interval'})}/> Lặp lại sau</label><label className="cursor-pointer"><input className="cursor-pointer" type="radio" checked={current.type==='times'} onChange={()=>update({type:'times'})}/> Các giờ trong ngày</label></div>{current.type==='interval'?<div className="grid grid-cols-3 gap-2">{['Giờ','Phút','Giây'].map((label,i)=>{const units=[3600,60,1];const values=[Math.floor(current.intervalSeconds/3600),Math.floor(current.intervalSeconds/60)%60,current.intervalSeconds%60];return <label key={label}>{label}<input className={field} type="number" min="0" max={i?59:8760} value={values[i]} onChange={e=>update({intervalSeconds:current.intervalSeconds-values[i]*units[i]+Math.max(0,Math.floor(Number(e.target.value)||0))*units[i]})}/></label>;})}</div>:<div className="space-y-2">{current.times.map((t,i)=><div key={i} className="flex gap-2"><input className={field} type="time" value={t} onChange={e=>update({times:current.times.map((x,j)=>j===i?e.target.value:x)})}/><button onClick={()=>update({times:current.times.filter((_,j)=>j!==i)})}>×</button></div>)}<button className="text-blue-600" onClick={()=>update({times:[...current.times,'09:00']})}>＋ Thêm giờ</button></div>}</>:<p>Chọn hoặc thêm lịch mới.</p>}</div></div>{error&&<p className="text-red-500">{error}</p>}<div className="flex justify-end gap-3"><button onClick={()=>setEditing(false)}>Hủy</button><button className="bg-blue-600 text-white rounded px-5 py-2" onClick={()=>{if(draft.some(s=>!s.name.trim()||(s.type==='interval'?s.intervalSeconds<1:!s.times.length||s.times.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))))){setError('Nhập tên lịch và thời gian hợp lệ (ít nhất 1 giây hoặc một giờ chạy).');return;}p.onSchedules(draft);p.onSelected(draft.some(s=>s.id===active)?active:'');setEditing(false);}}>Lưu</button></div></div></div>}
  </div>;
}
