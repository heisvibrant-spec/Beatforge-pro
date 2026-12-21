// ════════════════════════════════════════════════════════
// CONTEXT MENU
// ════════════════════════════════════════════════════════
function showCtx(x,y,items){
  const menu=document.getElementById('ctx'); menu.innerHTML=''; menu.style.display='block';
  const viewH=window.innerHeight; const menuH=items.length*28+8;
  const top=y+menuH>viewH?y-menuH:y;
  menu.style.left=Math.min(x,window.innerWidth-150)+'px'; menu.style.top=Math.max(0,top)+'px';
  items.forEach(item=>{
    if(item.sep){const d=document.createElement('div');d.className='ctx-sep';menu.appendChild(d);return;}
    const el=document.createElement('div'); el.className='ctx-i'; el.textContent=item.label;
    el.addEventListener('click',()=>{item.action();menu.style.display='none';});
    menu.appendChild(el);
  });
  setTimeout(()=>document.addEventListener('click',()=>menu.style.display='none',{once:true}),10);
}
document.addEventListener('contextmenu',e=>{if(!e.target.closest('#plCvs')&&!e.target.closest('.sq-s')&&!e.target.closest('.cr-row')&&!e.target.closest('.pat-item')&&!e.target.closest('.fxs-h'))e.preventDefault();});

