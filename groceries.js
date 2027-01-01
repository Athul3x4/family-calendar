// What to buy for each dish (4 people), with the German names you see on the shelf.
// Names: code = English|German. Lists: code or code:amount, then after "/" what is probably at home already.
const NAMES={
mince:'Mince|Hackfleisch',chb:'Chicken breast|Hähnchenbrust',cht:'Chicken thigh, boneless|Hähnchenschenkelfleisch',turkey:'Turkey breast|Putenbrust',tham:'Smoked turkey strips|Geräucherte Pute',
saus:'Chicken sausages|Geflügel-Bratwurst',wien:'Chicken Wiener|Geflügel-Wiener',prawn:'Prawns, frozen|Garnelen, TK',salmon:'Salmon fillet|Lachsfilet',ssalmon:'Smoked salmon|Räucherlachs',fish:'White fish fillet, frozen|Seelachsfilet, TK',
onion:'Onions|Zwiebeln',garlic:'Garlic|Knoblauch',ginger:'Ginger|Ingwer',carrot:'Carrots|Möhren',pepper:'Peppers|Paprika',spring:'Spring onions|Frühlingszwiebeln',potato:'Potatoes|Kartoffeln',mush:'Mushrooms|Champignons',leek:'Leeks|Lauch',
savoy:'Savoy cabbage|Wirsing',white:'White cabbage|Weißkohl',broc:'Broccoli|Brokkoli',courg:'Courgette|Zucchini',pump:'Hokkaido pumpkin|Hokkaido-Kürbis',tom:'Tomatoes|Tomaten',cuc:'Cucumber|Salatgurke',redon:'Red onions|Rote Zwiebeln',lett:'Lettuce|Salat',lemon:'Lemons|Zitronen',lime:'Limes|Limetten',
pars:'Parsley|Petersilie',dill:'Dill|Dill',chive:'Chives|Schnittlauch',coria:'Coriander|Koriander',chilli:'Green chilli|Grüne Chili',
ctom:'Tinned chopped tomatoes|Gehackte Tomaten',pass:'Tomato passata|Passierte Tomaten',paste:'Tomato paste|Tomatenmark',coco:'Coconut milk|Kokosmilch',chick:'Tinned chickpeas|Kichererbsen',corn:'Tinned sweetcorn|Mais',pine:'Tinned pineapple|Ananas',lent:'Red lentils|Rote Linsen',
lasag:'Lasagne sheets|Lasagneplatten',spag:'Spaghetti|Spaghetti',tagl:'Tagliatelle|Tagliatelle',pasta:'Short pasta|Penne oder Fusilli',eggn:'Egg noodles|Mie-Nudeln',gnoc:'Gnocchi, chilled|Gnocchi',spae:'Spätzle, chilled|Spätzle',schupf:'Schupfnudeln, chilled|Schupfnudeln',cous:'Couscous|Couscous',rice:'Rice|Reis',
wrap:'Tortilla wraps|Tortilla-Wraps',bread:'Turkish flatbread|Fladenbrot',rolls:'Bread rolls|Brötchen',flam:'Flammkuchen dough|Flammkuchenteig',chips:'Oven chips, frozen|Backofen-Pommes, TK',peas:'Peas, frozen|Erbsen, TK',pcar:'Peas and carrots, frozen|Erbsen und Möhren, TK',
egg:'Eggs|Eier',cream:'Cream|Sahne',creme:'Crème fraîche|Crème fraîche',sour:'Sour cream|Saure Sahne',yog:'Plain yoghurt|Naturjoghurt',ccheese:'Cream cheese|Frischkäse',mozz:'Mozzarella|Mozzarella',parm:'Parmesan|Parmesan',grated:'Grated cheese|Geriebener Käse',mount:'Mountain cheese|Bergkäse',butter:'Butter|Butter',
ketch:'Ketchup|Ketchup',chut:'Mango chutney or apple sauce|Mango-Chutney oder Apfelmus',cash:'Cashews|Cashewkerne',currl:'Curry leaves (Indian shop)|Curryblätter',
};
const LISTS={
'One-pot lasagne':'mince:400 g,lasag:250 g,ctom:2 tins,onion,garlic,creme,grated / curry powder, oregano, stock cubes',
'Prawn fried rice':'prawn:300 g,rice,egg,pcar,spring,garlic / soy sauce, sesame oil, oil',
'Quick butter chicken with naan':'chb:600 g,pass:400 g,cream:200 ml,yog:250 g,onion,garlic,ginger,butter / flour, baking powder, garam masala, cumin, turmeric, paprika, sugar',
'Chicken Döner at home':'cht:600 g,bread,yog:250 g,white,tom,cuc,redon,garlic,lemon / paprika, cumin, garam masala, oil',
'One-pot gnocchi in tomato and mozzarella sauce':'gnoc:800 g,pass:500 g,mozz:2 balls,cream:100 ml,onion,garlic / Italian herbs, stock cubes',
'Chicken wrap with curry yoghurt':'chb:500 g,wrap,yog:150 g,lett,carrot,pepper,corn,lemon / paprika, curry powder, oil',
'Potato goulash soup':'potato:1 kg,pepper:2,onion,garlic,paste,sour,rolls / sweet paprika, caraway or cumin, stock cubes',
'Fried noodles with savoy cabbage':'eggn:300 g,savoy,carrot,egg,garlic,ginger,lime / soy sauce, honey, oil',
'One-pot spaghetti with salmon':'salmon:400 g,spag:400 g,leek:1,cream:200 ml,lemon,dill / turmeric, stock cubes, butter',
'Flammkuchen':'flam:2 rolls,creme:200 g,tham:150 g,grated,onion / pepper, nutmeg',
'One-pot Hühnerfrikassee':'chb:600 g,mush:250 g,carrot,peas,cream:150 ml,rice,lemon / butter, flour, stock cubes',
'Käsespätzle with fried onions':'spae:800 g,mount:250 g,onion,chive,lett,butter / milk, pepper',
'Chicken curry with couscous':'chb:600 g,coco:400 ml,cous:250 g,carrot,pepper,onion,lime / curry powder, oil',
'Coconut chickpea curry':'chick:2 tins,coco:400 ml,ctom:1 tin,rice,onion,garlic,ginger / curry powder, cumin',
'Schupfnudeln in creamy mushroom sauce':'schupf:1 kg,mush:500 g,cream:200 ml,onion,pars / mustard, butter, stock cubes',
'Prawn Alfredo':'prawn:400 g,tagl:400 g,cream:250 ml,parm,broc,garlic,lemon / butter, pepper',
'Currywurst':'saus:8,chips:1 kg,ketch,onion / curry powder, paprika, vinegar, stock cubes',
'Paprika chicken':'cht:800 g,pepper:2,sour,onion,paste,rice / sweet paprika, cornflour, stock cubes',
'Fried rice with carrot and egg':'rice,egg,carrot,peas,spring,garlic / soy sauce, oil',
'Sweet and sour chicken':'chb:600 g,pepper:2,pine,onion,rice / ketchup, soy sauce, vinegar, cornflour',
'German lentil soup':'lent:300 g,carrot,potato,onion,wien,currl / mustard seeds, butter, vinegar, stock cubes',
'Gnocchi with leek':'gnoc:800 g,leek:3,cream:200 ml,grated / mustard, butter, stock cubes',
'Fish curry':'fish:700 g,coco:400 ml,tom,onion,garlic,ginger,lime,rice,currl / turmeric, mild chilli powder',
'Chicken Döner bowl with vegetables':'cht:600 g,pepper:2,courg,cuc,tom,corn,yog:200 g,garlic,rice / Döner or gyros seasoning, oil',
'Turkey paprika goulash':'turkey:700 g,pepper:2,spae:800 g,cream:100 ml,onion,paste / sweet paprika, stock cubes',
'Broccoli pasta':'pasta:400 g,broc,ccheese:200 g,parm,cash,garlic,lemon / oil, pepper',
'Quick Asian pasta':'spag:400 g,pepper,carrot,broc,garlic,ginger / soy sauce, honey, vinegar, sesame oil, sesame seeds',
'Pumpkin and savoy cabbage curry':'pump,savoy,coco:400 ml,onion,garlic,ginger,lime,rice / curry powder, stock cubes',
'Savoy cabbage and mince pan':'mince:500 g,savoy,onion,garlic,paste,yog:150 g,rice / cumin, ground coriander, stock cubes',
'Pasta with smoked salmon and cream cheese':'pasta:400 g,ssalmon:200 g,ccheese:200 g,peas,lemon,dill / salt, pepper',
'Kartoffelpuffer (potato pancakes)':'potato:1 kg,egg,onion,chut,chilli,coria / flour, oil, salt',
'Chicken Geschnetzeltes with hunter sauce':'chb:600 g,mush:400 g,spae:800 g,cream:100 ml,onion,paste,pars / flour, stock cubes, oil',
};
export function groceries(dish){
  const [buy,home]=LISTS[dish].split(' / ');
  return{home,buy:buy.split(',').map(x=>{
    const [code,amount]=x.split(':'),[en,de]=NAMES[code].split('|');
    return en+(de===en?'':' ('+de+')')+(amount?', '+amount:'');
  })};
}
