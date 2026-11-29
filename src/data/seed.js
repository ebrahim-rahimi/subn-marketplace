import {rid} from '../shared/lib/id.js'
const ph=(e,c)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="${c}"/><text x="400" y="380" font-size="220" text-anchor="middle">${e}</text></svg>`)
const L=(t,cat,price,cond,city,u,e,c,d,x={})=>({id:rid(),title:t,cat,price,cond,city,seller:u,imgs:[ph(e,c),ph('📦',c),ph('✨',c)],desc:d,brand:x.b||'',size:x.z||'',color:x.c||'',ship:!!x.s,neg:!!x.n,status:'active',date:Date.now()-Math.random()*8e8})
export const seed=()=>({me:null,favs:{},convs:[],reports:[],orders:[],saved:[],
users:[{id:'u1',name:'Anna K.',email:'anna@demo.app',pw:'demo123',role:'user',type:'Private',city:'Berlin',since:2022,rating:4.8,reviews:23,status:'ok'},
{id:'u2',name:'TechShop Köln',email:'shop@demo.app',pw:'demo123',role:'user',type:'Pro',city:'Köln',since:2020,rating:4.6,reviews:112,status:'ok'},
{id:'admin',name:'Admin',email:'admin@subn.app',pw:'admin123',role:'admin',type:'Private',city:'',since:2020,status:'ok'}],
listings:[L('PlayStation 5 with 2 controllers','Games & Toys',380,'Good','Berlin','u1','🎮','#d9e8e4','Disc edition, barely used. Includes two controllers, HDMI cable and original box. Works perfectly, no scratches.\n\nPickup in Berlin Mitte or shipping with tracking.',{b:'Sony',s:1,n:1}),
L('iPhone 13, 128 GB','Electronics',450,'Like new','Köln','u2','📱','#f6d9cc','Unlocked, battery health 92%. Comes with case and charger. 6 months shop warranty.',{b:'Apple',c:'Blue',s:1}),
L('Road bike, 56 cm','Sports',520,'Good','Hamburg','u1','🚲','#e8e0c9','Aluminium frame, Shimano 105. Serviced last month. Perfect for commuting and weekend rides.',{n:1}),
L('Leather jacket, size M','Fashion',85,'Good','Berlin','u1','🧥','#e5d3c4','Genuine leather, classic cut. Worn a few times only.',{z:'M',c:'Black',s:1}),
L('Three-seater sofa','Home & Garden',240,'Good','München','u1','🛋️','#d6e4ec','Grey fabric sofa, 2 years old, pet-free home. Pickup only.',{c:'Grey'}),
L('VW Golf 7, 2016','Vehicles',8900,'Good','Düsseldorf','u2','🚗','#dfe3e8','112,000 km, petrol, new tyres, TÜV until 2027. Full service history.',{b:'Volkswagen',n:1}),
L('LEGO Technic crane set','Games & Toys',60,'New','Köln','u2','🧱','#f3dfa8','Sealed box, 4,000 pieces. Perfect gift.',{b:'LEGO',s:1}),
L('Crime novels bundle (12 books)','Books & Media',15,'Fair','Bremen','u1','📚','#e2d0e8','Twelve paperbacks in German. Some wear on covers.',{s:1}),
L('Nike Air Max, size 43','Fashion',55,'Like new','Berlin','u1','👟','#fbd8d0','Worn twice. Original box included.',{b:'Nike',z:'43',c:'White',s:1}),
L('Laptop 14" i5, 16 GB RAM','Electronics',620,'Like new','Köln','u2','💻','#d4e3f0','512 GB SSD, backlit keyboard, Windows 11. 12 months warranty.',{b:'Lenovo',s:1}),
L('Garden table with 4 chairs','Home & Garden',90,'Fair','Leipzig','u1','🪑','#d8e8cf','Wooden set, some weathering. Cushions included.',{n:1}),
L('Tennis racket, Wilson','Sports',40,'Good','Stuttgart','u1','🎾','#e3efc6','Grip size 3, restrung in spring. Cover included.',{b:'Wilson',s:1})]})
