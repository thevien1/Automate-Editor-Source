import React, { useEffect, useRef, useState } from 'react';
import { Search, List, Check } from 'lucide-react';
import { useProject } from '../../context/ProjectContext';

export const WorkflowSwitcher: React.FC = () => {
  const { currentProject, activeWorkflowTab, setActiveWorkflowTab } = useProject();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const items = [{ id: 'main', label: 'Main workflow — Nhánh chính' },
    ...Object.keys(currentProject?.subWorkflows || {}).map(name => ({ id: name, label: name }))]
    .filter(item => item.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const choose = (id: string) => { setActiveWorkflowTab(id); setOpen(false); };
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const outside = (event: MouseEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);
  useEffect(() => { setOpen(false); setQuery(''); }, [currentProject?.info.id]);
  useEffect(() => { root.current?.querySelector(`[data-result-index="${cursor}"]`)?.scrollIntoView({block:'nearest'}); }, [cursor]);
  return <div ref={root} className="relative shrink-0 ml-2">
    <button type="button" aria-expanded={open} aria-label="Tìm và chuyển nhánh workflow" title="Tìm và chuyển nhánh workflow" onClick={() => { setOpen(!open); setQuery(''); setCursor(0); }} className="flex h-7 items-center gap-1.5 rounded-md border border-blue-200 px-2 text-xs text-blue-600 hover:bg-blue-50 dark:border-slate-700 dark:text-blue-300 dark:hover:bg-slate-800">
      <List size={15} /><span>Nhánh ({Object.keys(currentProject?.subWorkflows || {}).length})</span>
    </button>
    {open && <div className="absolute right-0 top-full mt-2 w-80 max-w-[80vw] rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900 z-50" onKeyDown={e => {
      if(e.key==='Escape'){e.stopPropagation();setOpen(false);}
    }}>
      <div className="flex items-center gap-2 border-b border-slate-200 p-2 dark:border-slate-700"><Search size={16} className="text-slate-400 shrink-0" />
        <input ref={input} aria-label="Tìm tên nhánh" placeholder="Tìm tên nhánh…" value={query} onChange={e=>{setQuery(e.target.value);setCursor(0);}} onKeyDown={e=>{
          if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setCursor(i=>items.length?(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length:0);}
          if(e.key==='Enter'){e.preventDefault();if(items[cursor])choose(items[cursor].id);}
        }} className="min-w-0 flex-1 bg-transparent text-xs text-slate-900 outline-none dark:text-slate-100" />
      </div>
      <div className="max-h-72 overflow-y-auto p-1">
        {items.map((item,index)=><button type="button" key={item.id} data-result-index={index} title={item.label} onClick={()=>choose(item.id)} className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 ${cursor===index?'bg-blue-50 dark:bg-slate-800':''}`}>
          <span className="min-w-0 flex-1 break-words">{item.label}</span>{activeWorkflowTab===item.id&&<Check size={14} className="text-blue-500 shrink-0" />}
        </button>)}
        {!items.length&&<p className="p-3 text-xs text-slate-500">Không tìm thấy nhánh phù hợp.</p>}
      </div>
    </div>}
  </div>;
};
