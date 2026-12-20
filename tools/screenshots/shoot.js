// Regenerates the screenshots in docs/screenshots using made-up sample data.
// Usage (from this folder):  npm install && node shoot.js
// The app expects the Claude artifact runtime, so this script injects a small stand-in
// (db, user, downloads, sample) before the page loads. No real data or network is used.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'docs', 'screenshots') + path.sep;
const SRC = 'file://' + path.join(ROOT, 'index.html');
const XLSX_JS = fs.readFileSync(require.resolve('xlsx-js-style/dist/xlsx.bundle.js'), 'utf8');

const E = (name,category,cost,paidBy,date,card='Debit card',currency='AUD') => ({name,category,cost,currency,paidBy,card,date,createdAt:Date.parse(date+'T10:00:00Z')});
// All names and amounts below are invented for the screenshots.
const DOCS = [
  E('Rent','Rent',2150,'Sam','2026-10-01'), E('Fresh Market','Groceries',97.6,'Sam','2026-10-04'), E('Bakery','Groceries',14.2,'Alex','2026-10-07'),
  E('Train card top up','Transport',30,'Alex','2026-10-10','Credit card'), E('Electricity','Utilities',142.8,'Sam','2026-10-13'), E('Rideshare','Transport',18.9,'Alex','2026-10-17'),
  E('Dinner out','Dining',84.5,'Sam','2026-10-21','Credit card'), E('Streaming','Subscriptions',16.99,'Alex','2026-10-24'),
  E('Rent','Rent',2150,'Sam','2026-11-01'), E('Fresh Market','Groceries',103.45,'Sam','2026-11-03'), E('Fresh Market','Groceries',58.3,'Alex','2026-11-06'),
  E('Greengrocer','Groceries',41,'Alex','2026-11-08'), E('Fresh Market','Groceries',77.15,'Sam','2026-11-15'), E('Rideshare','Transport',26.4,'Alex','2026-11-05'),
  E('Rideshare','Transport',38,'Alex','2026-11-12'), E('Airport shuttle','Transport',61,'Sam','2026-11-14'), E('Restaurant','Dining',132,'Sam','2026-11-09','Credit card'),
  E('Flat white','Coffee',4.8,'Alex','2026-11-10'), E('Flat white','Coffee',4.8,'Sam','2026-11-17'), E('Shoes','Shopping',89,'Alex','2026-11-11','Credit card'),
  E('Internet','Utilities',79,'Sam','2026-11-04'), E('Cinema','Entertainment',38,'Alex','2026-11-13'), E('Gym','Health',52,'Sam','2026-11-02'),
];
const LISTS = { categories:['Groceries','Coffee','Dining','Rent','Utilities','Transport','Shopping','Health','Entertainment','Subscriptions','Travel','Other'],
  people:['Sam','Alex'], cards:['Debit card','Credit card','Cash'], currencies:['AUD','USD','INR'] };
const INCOME = [{month:'2026-10',currency:'AUD',amount:6500},{month:'2026-11',currency:'AUD',amount:6500}];
const SCAN_ROWS = { month:'2026-10', ignored:0, rows:[
  {name:'Fresh Market',date:'2026-10-19',amount:42,currency:null,category:'Groceries',payer:'SAM',questions:[]},
  {name:'Lunch',date:null,amount:18,currency:null,category:'Dining',payer:'SAM',questions:[]},
  {name:'Gift card',date:null,amount:120,currency:null,category:null,payer:'SAM',questions:[{field:'category',text:'Is this a personal purchase or something else?',options:['Shopping','Other']}]},
  {name:'Meal kit',date:null,amount:64,currency:null,category:'Groceries',payer:'SAM',questions:[]},
  {name:'Rideshare',date:null,amount:23,currency:null,category:'Transport',payer:'SAM',questions:[]},
  {name:'Brunch',date:null,amount:57,currency:null,category:'Dining',payer:'SAM',questions:[]},
  {name:'Cinema',date:null,amount:36,currency:null,category:'Entertainment',payer:'SAM',questions:[]},
  {name:'Dinner',date:null,amount:48,currency:null,category:'Dining',payer:'ALX',questions:[]},
  {name:'Airport shuttle',date:null,amount:39,currency:null,category:'Transport',payer:'ALEX',questions:[]},
  {name:'Greengrocer',date:null,amount:28,currency:null,category:'Groceries',payer:'SAM',questions:[]},
]};

const stub = ({DOCS,LISTS,INCOME,SCAN_ROWS}) => {
  window.__saved = null;
  const L = { expenses: [], income: [], };
  DOCS.forEach((d,i)=>L.expenses.push({id:'e'+i,data:d}));
  INCOME.forEach((d,i)=>L.income.push({id:'i'+i,data:d}));
  const subs = { expenses: [], income: [] };
  const snap = (c) => ({ docs: L[c].map(x=>({id:x.id,data:()=>x.data})), metadata:{fromCache:false} });
  const db = {
    collection: (c) => ({ onSnapshot: (cb) => { subs[c].push(cb); cb(snap(c)); },
      add: async (d) => { L[c].push({id:'n'+Math.random(),data:d}); subs[c].forEach(cb=>cb(snap(c))); } }),
    doc: (p) => ({ onSnapshot: (cb) => cb({exists:true,data:()=>LISTS}),
      set: async (d) => { const [c,id]=p.split('/'); if(L[c]){ const x=L[c].find(y=>y.id===id); if(x) x.data=d; subs[c].forEach(cb=>cb(snap(c))); } },
      delete: async()=>{} }),
  };
  const sample = { limits: async()=>({images:{maxCount:12}}), json: async()=>{ await new Promise(r=>setTimeout(r,300)); return SCAN_ROWS; } };
  const downloads = { save: async ({data}) => { const u8 = new Uint8Array(data); let s=''; for (let i=0;i<u8.length;i++) s+=String.fromCharCode(u8[i]); window.__xlsx = btoa(s); return {status:'saved'}; } };
  window.claude = { use: async (n) => n==='db'?db : n==='user'?{can:async()=>true} : n==='sample'?sample : n==='downloads'?downloads : null };
};

(async () => {
  const b = await chromium.launch();
  const mk = async (opts) => {
    const ctx = await b.newContext(opts);
    await ctx.route(/^https?:\/\//, r => {
      if (r.request().url().includes('xlsx-js-style')) return r.fulfill({ contentType:'application/javascript', body: XLSX_JS });
      return r.abort();
    });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-11-22T10:00:00+11:00'));
    await p.addInitScript(stub, {DOCS,LISTS,INCOME,SCAN_ROWS});
    await p.goto(SRC); await p.waitForTimeout(600);
    return {p, ctx};
  };

  // desktop light
  let {p, ctx} = await mk({ viewport:{width:1180,height:900}, deviceScaleFactor:1.5, colorScheme:'light' });
  await p.screenshot({ path: OUT+'01-dashboard-desktop.png' });
  // autocomplete
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.type('#f-name', 'Fre', {delay:30}); await p.waitForTimeout(250);
  await p.screenshot({ path: OUT+'04-autocomplete.png', clip:{x:60,y:120,width:560,height:520} });
  await p.fill('#f-name',''); await p.click('h1');
  // category drilldown
  await p.click('[data-cat="Groceries"]'); await p.waitForTimeout(150);
  await p.click('[data-cat="Transport"]'); await p.waitForTimeout(150);
  await (await p.$('section[aria-labelledby="sum-h"]')).screenshot({ path: OUT+'03-category-drilldown.png' });
  await p.click('[data-cat="Groceries"]'); await p.click('[data-cat="Transport"]');
  // period dropdown FY view per person (year)
  await p.selectOption('#period','fy:2026'); await p.waitForTimeout(200);
  await (await p.$('section[aria-labelledby="sum-h"]')).screenshot({ path: OUT+'05-per-person-fy.png' });
  await p.selectOption('#period','m:2026-11');
  // edit dialog
  await p.click('#entries .e-ed >> nth=0'); await p.waitForTimeout(200);
  await p.screenshot({ path: OUT+'06-edit-dialog.png' });
  await p.click('#ed-cancel');
  // spreadsheet
  await p.waitForFunction(()=>!!window.XLSX); 
  await p.click('#dl-btn'); await p.waitForFunction(()=>!!window.__xlsx);
  fs.writeFileSync(path.join(ROOT, 'docs', 'sample-export.xlsx'), Buffer.from(await p.evaluate(()=>window.__xlsx),'base64'));
  await ctx.close();

  // dark
  ({p, ctx} = await mk({ viewport:{width:1180,height:900}, deviceScaleFactor:1.5, colorScheme:'dark' }));
  await p.screenshot({ path: OUT+'02-dashboard-dark.png' });
  await ctx.close();

  // mobile
  ({p, ctx} = await mk({ viewport:{width:390,height:844}, deviceScaleFactor:2, isMobile:true, hasTouch:true, colorScheme:'light' }));
  await p.screenshot({ path: OUT+'07-mobile-top.png' });
  await p.evaluate(()=>document.querySelector('section[aria-labelledby="sum-h"]').scrollIntoView());
  await p.waitForTimeout(150); await p.screenshot({ path: OUT+'08-mobile-breakdown.png' });
  // scan flow on mobile
  await p.evaluate(()=>window.scrollTo(0,0));
  await p.click('#scan-btn'); await p.waitForTimeout(200);
  await p.setInputFiles('#imp-file', path.join(__dirname, 'sample-list.png')); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT+'09-scan-setup.png' });
  await p.click('#imp-read'); await p.waitForSelector('#rowdlg:not([hidden])'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT+'10-scan-question.png' });
  await p.selectOption('#rd-cat','Shopping'); await p.click('#rd-save'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT+'10b-scan-question-payer.png' });
  await p.selectOption('#rd-by','Alex'); await p.click('#rd-save'); await p.waitForTimeout(400);
  await p.screenshot({ path: OUT+'11-scan-review.png' });
  await ctx.close();
  await b.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
