// The Food tab: one lunch a day. To change a day, edit its line below.
// [date, dish, minutes as the recipe page states them (0 = not stated), idea for our own twist, recipe page, extra link]
const R='https://www.rewe.de/rezepte/',M='https://mydinner.co.uk/',H='https://www.masalaherb.com/';
const PLAN=[
['2027-01-07','One-pot lasagne',25,'A little curry powder in the tomato sauce.',R+'one-pot-lasagne/'],
['2027-01-08','Prawn fried rice',20,'Cook the rice the evening before and keep it in the fridge.','https://simplehomeedit.com/recipe/prawn-shrimp-fried-rice/'],
['2027-01-09','Quick butter chicken with naan',30,'Short of time? Ready-made naan works too.','https://www.theendlessmeal.com/easy-butter-chicken/',['Naan without yeast','https://www.wellplated.com/homemade-naan/']],
['2027-01-10','Chicken Döner at home',0,'Add garam masala to the chicken spices.',M+'doner-kebab/'],
['2027-01-11','One-pot gnocchi in tomato and mozzarella sauce',20,'A pinch of chilli for the grown-ups.',R+'one-pot-gnocchi-tomaten-mozzarella-sosse/'],
['2027-01-12','Chicken wrap with curry yoghurt',0,'Easy to take along to school or work.',R+'huehnchen-wrap/'],
['2027-01-13','Potato goulash soup',0,'Serve with crusty rolls or leftover naan.',H+'vegetarian-potato-goulash/'],
['2027-01-14','Fried noodles with savoy cabbage',25,'Finish with soy sauce and a squeeze of lime.',R+'bratnudeln-wirsing/'],
['2027-01-15','One-pot spaghetti with salmon',30,'A little turmeric makes the sauce golden.',R+'one-pot-spaghetti-lachs/'],
['2027-01-16','Flammkuchen',0,'Top half of it with leftover spiced chicken and red onion.',M+'flammkuchen-recipe/'],
['2027-01-17','One-pot Hühnerfrikassee',50,'Serve with basmati rice.',R+'one-pot-huehnerfrikassee/'],
['2027-01-18','Käsespätzle with fried onions',0,'Ready-made Spätzle from the chilled shelf save time.',M+'kaesespaetzle/'],
['2027-01-19','Chicken curry with couscous',35,'Stir in yoghurt for a milder children\'s portion.',R+'haehnchen-curry-couscous/'],
['2027-01-20','Potato and spinach curry',40,'Good with rice or flatbread.',R+'kartoffel-spinat-curry/'],
['2027-01-21','Schupfnudeln in creamy mushroom sauce',20,'Plenty of black pepper on top.',R+'schupfnudeln-champignonrahmsosse/'],
['2027-01-22','Prawn Alfredo',30,'Add peas or broccoli to the pan.','https://laurenscravings.com/one-pan-prawn-alfredo/'],
['2027-01-23','Currywurst',0,'Use chicken sausages and mix the sauce with your own curry powder.',M+'currywurst-sauce/'],
['2027-01-24','Paprika chicken',0,'Serve with rice, Spätzle or potatoes.',M+'paprika-chicken/'],
['2027-01-25','Fried rice with carrot and egg',25,'Cook the rice the evening before and keep it in the fridge.',R+'bratreis-moehren-ei/'],
['2027-01-26','Sweet and sour chicken',25,'Serve with rice.',R+'haehnchenpfanne-suess-sauer/'],
['2027-01-27','German lentil soup',0,'Finish with mustard seeds and curry leaves fried in butter.',M+'german-lentil-soup/'],
['2027-01-28','Gnocchi with leek',25,'A spoonful of mustard in the sauce.',R+'gnocchi-pfanne-lauch/'],
['2027-01-29','Fish curry',35,'Serve with rice.',R+'fischcurry/'],
['2027-01-30','Chicken Döner bowl with vegetables',45,'Set out the bowls so that everyone fills their own.',R+'haehnchen-doener-bowl-airfryer-gemuese/'],
['2027-01-31','Turkey paprika goulash',0,'Serve with Spätzle. Leftovers freeze well.',M+'turkey-paprika-goulash/'],
['2027-02-01','One-pot tortelloni with pesto cream and spinach',25,'Roasted cashews on top.',R+'one-pot-tortelloni-sahne-babyspinat/'],
['2027-02-02','Quick Asian pasta',25,'Use up the vegetables left in the fridge.',R+'schnelle-asia-pasta/'],
['2027-02-03','Pumpkin and savoy cabbage curry',45,'Good with basmati rice.',R+'kuerbis-wirsing-curry/'],
['2027-02-04','Savoy cabbage and mince pan',25,'Season with cumin and coriander, like a keema.',R+'wirsing-hack-pfanne/'],
['2027-02-05','Pasta with smoked salmon and cream cheese',25,'Lemon zest and dill on top.',R+'pasta-raeucherlachs-frischkaese-sosse/'],
['2027-02-06','Kartoffelpuffer (potato pancakes)',0,'Green chilli and coriander in the mix, mango chutney instead of apple sauce.',M+'kartoffelpuffer/'],
['2027-02-07','Chicken Geschnetzeltes with hunter sauce',0,'Serve with Spätzle or rice.',H+'chicken-geschnetzeltes-hunter/'],
];
const VOTES={yes:'\u{1F44D}',no:'\u{1F44E}'},SAY={yes:'Yes',no:'No'};
export function createFood({$,el,today,nice,run,store,who}){
  let votes=[],open=false,stop=null;
  // A vote counts only for the dish it was given to, so a swapped day starts again at zero.
  function poll(date,dish){
    const mine=who(),box=el('div','poll'),on=votes.filter(v=>v.date===date&&v.dish===dish),own=on.find(v=>v.name===mine)?.vote;
    for(const k in VOTES){
      const names=on.filter(v=>v.vote===k).map(v=>v.name).sort(),b=el('button');
      b.type='button';b.dataset.k='v'+k+date;b.setAttribute('aria-pressed',own===k);
      b.append(el('i','',VOTES[k]),el('span','',names.join(', ')||SAY[k]));
      b.setAttribute('aria-label',SAY[k]+' to '+dish+(names.length?': '+names.join(', '):', no votes'));
      b.onclick=()=>run(own===k?store.removeVote(date,mine):store.vote({date,name:mine,dish,vote:k}));
      box.append(b);
    }
    return box;
  }
  function draw(){
  const t=today(),focus=document.activeElement?.dataset?.k,link=(cls,url)=>{const a=el('a',cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
  const row=([date,dish,min,twist,url,extra])=>{
    const li=el('li',date===t?'now':''),a=link('meal',url),b=el('b','',Number(date.slice(8))),s=el('span');
    b.append(el('small','',nice(date).slice(0,3)));
    s.append(el('strong','',dish),el('span','',twist),
      el('em','',['Recipe'+(url.startsWith(R)?' (in German)':''),min&&min+' min'].filter(Boolean).join(' · ')+' ›'));
    a.append(b,s);a.setAttribute('aria-label',nice(date)+': '+dish+'. Open recipe');li.append(a);
    if(extra){const x=link('extra',extra[1]);x.textContent=extra[0]+' ›';li.append(x)}
    if(open)li.append(poll(date,dish));
    return li;
  };
  const list=days=>{const out=[];let m='';
    for(const d of days){const name=nice(d[0]).split(' ').pop();if(name!==m){m=name;out.push(el('h2','',m))}
      if(out.at(-1).tagName!=='UL')out.push(el('ul'));out.at(-1).append(row(d))}
    return out};
  const ahead=PLAN.filter(d=>d[0]>=t),past=PLAN.filter(d=>d[0]<t);
  $('meals').replaceChildren(...(ahead.length?list(ahead):[el('p','none','The lunch plan has ended.')]));
  $('meals-past').hidden=!past.length;$('meals-past-list').replaceChildren(...list(past));
  if(focus)document.querySelector('[data-k="'+CSS.escape(focus)+'"]')?.focus({preventScroll:true});
  }
  return{draw,
    start(){stop=store.watchVotes(all=>{votes=all;open=true;$('vote-note').hidden=true;draw()},()=>{open=false;$('vote-note').hidden=false;draw()});draw()},
    stop(){stop?.();stop=null;votes=[];open=false}};
}
