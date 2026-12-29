// Captures the evidence screenshots and checks the main flows in a real browser.
// Usage: node scripts/capture-evidence.cjs https://your-site evidence
const { chromium } = require('@playwright/test');
const [,, B, OUT] = process.argv;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: false });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>m.type()==='error'&&errs.push(m.text()));
  const shot = (n, full=true) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: full });
  await p.goto(B+'/'); await p.getByRole('banner').getByRole('link',{name:'Log in'}).waitFor(); await shot('01-landing-page');
  await p.goto(B+'/login'); await shot('02-login-page');
  await p.goto(B+'/resources'); await p.getByRole('banner').getByRole('link',{name:'Log in'}).waitFor(); await shot('03-resources-list');
  const login = async (u) => { await p.goto(B+'/login'); await p.getByLabel('Username').fill(u); await p.getByLabel('Password').fill('pass1234'); await p.getByRole('main').getByRole('button',{name:'Log in'}).click(); await p.getByRole('heading',{name:/dashboard/}).waitFor(); };
  await login('student1');
  const slots = async()=> p.evaluate(async()=>(await (await fetch('/api/v1/resources?available=true&limit=10')).json()).data);
  const s = await slots();
  await p.goto(B+'/resources/'+s[1].id); await p.getByRole('button',{name:'Book appointment'}).waitFor(); await shot('04-slot-details');
  // dashboard form
  await p.goto(B+'/dashboard'); await p.getByLabel('Clinic slot').selectOption(s[1].id); await p.locator('[data-testid=appointment],p:has-text("no appointments yet")').first().waitFor();
  await shot('05-booking-form');
  // delay the POST so the optimistic row is observable
  await p.route('**/api/v1/bookings', async r => { await new Promise(x=>setTimeout(x,1200)); await r.continue(); });
  const row = id => p.locator(`[data-slot-id="${id}"]`);
  await p.getByRole('button',{name:'Book appointment'}).click();
  await row(s[1].id).waitFor({timeout:800}); console.log('optimistic row shown before response, saving =', await row(s[1].id).getAttribute('data-saving'));
  await p.getByText('Appointment booked with').waitFor(); await p.waitForFunction(id=>document.querySelector(`[data-slot-id="${id}"]`)?.dataset.saving==='false', s[1].id);
  console.log('confirmed row after response'); await shot('06-booking-success');
  const rival = await ctx.newPage(); await rival.goto(B+'/login');
  // conflict: another request takes the slot while the form still lists it
  await p.getByLabel('Clinic slot').selectOption(s[2].id);
  console.log('competing booking', await rival.evaluate(async id=>(await fetch('/api/v1/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clinicSlotId:id})})).status, s[2].id));
  const before = await p.locator('[data-testid=appointment]').count();
  await p.getByRole('button',{name:'Book appointment'}).click();
  await p.waitForTimeout(300); const during = await p.locator('[data-testid=appointment]').count();
  const refetch = []; await p.route('**/api/v1/bookings/mine', async r=>{ await new Promise(x=>setTimeout(x,1500)); await r.continue(); });
  await p.getByRole('alert').filter({hasText:'already been booked'}).waitFor();
  const after = await p.locator('[data-testid=appointment]').count();
  console.log('409 rows before/during/after rollback', before, during, after); await shot('07-booking-conflict-409');
  await p.unrouteAll({behavior:'ignoreErrors'});
  await p.reload(); await p.locator('[data-testid=appointment]').first().waitFor(); await shot('08-student-dashboard');
  await p.goto(B+'/staff'); await p.waitForURL('**/dashboard'); console.log('student on /staff ->', p.url());
  await ctx.clearCookies(); await login('staff1');
  const r = row(s[1].id); await r.getByRole('button',{name:'Confirm'}).click(); await r.getByText('Confirmed').waitFor(); console.log('staff confirmed'); await shot('09-staff-dashboard');
  await p.goto(B+'/api/health'); await shot('10-health-check', false);
  await p.goto(B+'/resources/unknown'); await p.getByRole('heading',{name:/does not exist/}).waitFor(); await shot('11-custom-404');
  await p.setViewportSize({width:390,height:844}); for (const [u,n] of [['/','m-home'],['/resources','m-res'],['/staff','m-staff']]) { await p.goto(B+u); await p.waitForTimeout(400); console.log(n,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)); await p.screenshot({path:`${OUT}/${n}.png`}); }
  console.log('browser errors', errs); await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
