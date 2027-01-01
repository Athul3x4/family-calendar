// The Shopping tab. It works on the same "items" as the family-shopping app, so both always show the same lists.
const LISTS={
  next:{name:'Next day',hint:'Add for the next day',empty:'Nothing to buy the next day.',move:'Wishlist',moved:'Moved to Wishlist'},
  wish:{name:'Wishlist',hint:'Add to wishlist',empty:'The wishlist is empty.',move:'Next day',moved:'Moved to Next day'},
};
export function createShop({$,el,run,toast,store,who}){
  let items=[],list='next',editing=null,ready=false,stop=null;
  const button=(cls,text,fn,key)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;if(key)b.dataset.k=key;return b};

  function row(i){
    const tick=button('tick',null,()=>run(store.patchItem(i.id,{done:!i.done,doneBy:i.done?'':who()})),'t'+i.id);
    tick.append(el('i'));tick.setAttribute('role','checkbox');tick.setAttribute('aria-checked',i.done);tick.setAttribute('aria-label',i.text+', bought');
    const what=button('what',null,()=>edit(i),'w'+i.id);
    what.append(el('strong','',i.text),el('span','',i.done&&i.doneBy?'Bought by '+i.doneBy:'Added by '+i.by));
    const li=el('li');li.append(tick,what);
    if(!i.done){
      const c=LISTS[i.list],to=i.list==='wish'?'next':'wish';
      const mv=button('move','→ '+c.move,()=>{run(store.patchItem(i.id,{list:to}));toast(c.moved,()=>run(store.patchItem(i.id,{list:i.list})))},'m'+i.id);
      mv.setAttribute('aria-label','Move '+i.text+' to '+c.move);li.append(mv);
    }
    return li;
  }
  function draw(){
    const focus=document.activeElement?.dataset?.k,left=l=>items.filter(i=>i.list===l&&!i.done).length;
    for(const b of $('lists').children){
      b.setAttribute('aria-pressed',b.dataset.list===list);
      b.textContent=LISTS[b.dataset.list].name+(left(b.dataset.list)?' ('+left(b.dataset.list)+')':'');
    }
    $('shop-count').textContent=left('next')||'';
    const mine=items.filter(i=>i.list===list).sort((a,b)=>b.at-a.at),open=mine.filter(i=>!i.done),done=mine.filter(i=>i.done);
    $('item').placeholder=LISTS[list].hint;$('item').setAttribute('aria-label',LISTS[list].hint);
    $('tobuy').replaceChildren(...open.map(row));$('bought-list').replaceChildren(...done.map(row));
    $('bought').hidden=!done.length;
    $('shop-empty').hidden=!ready||open.length>0;
    $('shop-empty').textContent=done.length?'Everything here is bought.':LISTS[list].empty;
    if(focus)document.querySelector('[data-k="'+CSS.escape(focus)+'"]')?.focus({preventScroll:true});
  }
  function removeWithUndo(gone,message){run(store.removeItems(gone.map(i=>i.id)));toast(message,()=>run(store.putItems(gone)))}
  function edit(i){editing=i;$('item-text').value=i.text;$('item-dlg').showModal()}

  for(const l in LISTS){const b=button('','',()=>{list=l;draw()});b.dataset.list=l;$('lists').append(b)}
  $('item-form').onsubmit=e=>{
    e.preventDefault();
    const text=$('item').value.trim();$('item').focus();if(!text)return;
    const twin=items.find(i=>i.list===list&&!i.done&&i.text.toLowerCase()===text.toLowerCase());
    if(twin)toast(twin.text+' is already on this list');
    else run(store.putItems([{id:store.newId(),text,list,done:false,by:who(),doneBy:'',at:Date.now()}]));
    $('item').value='';
  };
  $('clear').onclick=()=>{const gone=items.filter(i=>i.list===list&&i.done);removeWithUndo(gone,gone.length+(gone.length===1?' item':' items')+' cleared')};
  $('item-edit').onsubmit=e=>{
    e.preventDefault();
    const text=$('item-text').value.trim(),i=editing;if(!text)return $('item-text').focus();
    $('item-dlg').close();if(text!==i.text)run(store.patchItem(i.id,{text}));
  };
  $('item-del').onclick=()=>{const i=items.find(x=>x.id===editing.id);$('item-dlg').close();if(i)removeWithUndo([i],i.text+' deleted')};
  $('item-cancel').onclick=()=>$('item-dlg').close();

  return{
    // Adds several things to the Next day list at once, leaving out what is already on it.
    add(texts){
      if(!ready)return toast('The shopping list is still loading. Please try again.');
      const have=new Set(items.filter(i=>i.list==='next'&&!i.done).map(i=>i.text.toLowerCase())),fresh=texts.filter(t=>!have.has(t.toLowerCase()));
      if(!fresh.length)return toast('Everything is already on your list');
      const now=Date.now(),made=fresh.map((text,n)=>({id:store.newId(),text,list:'next',done:false,by:who(),doneBy:'',at:now-n}));
      run(store.putItems(made));
      const left=texts.length-fresh.length;
      toast(made.length+' added to shopping list'+(left?', '+left+' already there':''),()=>run(store.removeItems(made.map(i=>i.id))));
    },
    start(){
      $('shop-note').hidden=true;
      stop=store.watchItems(all=>{items=all.filter(i=>LISTS[i.list]);ready=true;draw()},
        ()=>{$('shop-note').hidden=false});
      draw();
    },
    stop(){stop?.();stop=null;items=[];ready=false},
  };
}
