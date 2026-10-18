const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport:{width:1200,height:1200}, deviceScaleFactor:1 });
  p.on('console', m=>console.log('console',m.text())); p.on('pageerror', e=>console.log('ERR',e.message));
  await p.goto('http://127.0.0.1:8130/src/poster.html?'+(process.argv[3]||''));
  await p.waitForFunction(()=>window.__potatoStill===true,{timeout:60000});
  await p.waitForTimeout(300);
  await p.locator('#c').screenshot({path:process.argv[2], omitBackground:true});
  await b.close();
})();
