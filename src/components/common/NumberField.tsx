import React, {useEffect,useRef,useState} from 'react';
export function normalizeNumberDraft(text:string,previous:number,min:number,max:number,integer=false){
 const value=text.trim()===''?previous:Number(text);
 const finite=Number.isFinite(value)?value:previous;
 return Math.max(min,Math.min(max,integer?Math.floor(finite):finite));
}
export function NumberField({value,onValueChange,min=0,max=Number.MAX_SAFE_INTEGER,integer=false,...props}:Omit<React.InputHTMLAttributes<HTMLInputElement>,'value'|'onChange'|'min'|'max'|'type'> & {value:number;onValueChange:(value:number)=>void;min?:number;max?:number;integer?:boolean}){
 const [draft,setDraft]=useState(String(value));const editing=useRef(false);
 useEffect(()=>{if(!editing.current)setDraft(String(value));},[value]);
 return <input {...props} type="number" step={integer?1:'any'} min={min} max={max} value={draft}
   onFocus={e=>{editing.current=true;props.onFocus?.(e);}}
   onChange={e=>setDraft(e.target.value)}
   onBlur={e=>{editing.current=false;const next=normalizeNumberDraft(e.currentTarget.value,value,min,max,integer);setDraft(String(next));onValueChange(next);props.onBlur?.(e);}}
   onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur();}if(e.key==='Escape'){e.currentTarget.value=String(value);setDraft(String(value));e.currentTarget.blur();}props.onKeyDown?.(e);}} />;
}
