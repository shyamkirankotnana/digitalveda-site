// Turns the built page into a 1200x630 share card: headline on the left,
// the hero street illustration (the SVG shown without WebGL) on the right.
(() => {
  const art = document.querySelector('.hero-fallback svg');
  if (!art) return 'no svg';
  const css = document.createElement('style');
  css.textContent = `
    #og{position:fixed;inset:0;width:1200px;height:630px;z-index:2147483000;overflow:hidden;font-family:'Space Grotesk',system-ui,sans-serif;color:#FFF3DC;
      background:radial-gradient(rgba(255,243,220,.08) 1.2px,transparent 1.4px) 0 0/12px 12px,linear-gradient(180deg,#2B0F4C 0%,#5B2A86 40%,#FF3D81 75%,#FF7A1A 100%)}
    #og .t{position:absolute;left:52px;top:56px;width:540px}
    #og .logo{display:inline-block;background:#FFC93C;color:#170B26;border:3px solid #170B26;box-shadow:5px 5px 0 #170B26;border-radius:14px;padding:8px 16px;font:20px Bungee,sans-serif;transform:rotate(-3deg)}
    #og h1{font:58px/1 Bungee,sans-serif;margin:24px 0 16px;color:#FFF3DC;text-shadow:4px 4px 0 #FF3D81,7px 7px 0 #170B26}
    #og h1 em{font-style:normal;color:#FFC93C}
    #og p{font-size:20px;font-weight:500;line-height:1.35;margin:0 0 22px;text-shadow:2px 2px 0 #170B26}
    #og .c{display:flex;gap:10px;flex-wrap:wrap}
    #og .c span{background:#FFF3DC;color:#170B26;border:3px solid #170B26;border-radius:999px;padding:5px 14px;font-weight:700;font-size:16px;box-shadow:3px 3px 0 #170B26}
    #og .c span:nth-child(2){background:#00C9A7;transform:rotate(2deg)} #og .c span:nth-child(3){background:#FFC93C;transform:rotate(-2deg)}
    #og .f{position:absolute;right:44px;top:110px;width:540px;height:380px;border:4px solid #170B26;border-radius:22px;box-shadow:10px 10px 0 #170B26;transform:rotate(1.5deg);overflow:hidden;background:#5B2A86}
    #og .f svg{position:absolute;inset:0;width:100%;height:100%}
    #og .u{position:absolute;left:56px;bottom:30px;font:18px Bungee,sans-serif;color:#FFC93C;text-shadow:2px 2px 0 #170B26}
    #selftest{display:none!important}`;
  document.head.appendChild(css);
  const og = document.createElement('div');
  og.id = 'og';
  og.innerHTML = `<div class="t"><span class="logo">DIGITAL VEDA</span><h1>MORE CUSTOMERS FROM <em>GOOGLE AND INSTAGRAM</em></h1>
    <p>Local SEO, Google Business Profile, ads, websites and AI videos for local businesses.</p>
    <div class="c"><span>Local SEO</span><span>Google &amp; Meta ads</span><span>Websites</span></div></div>
    <div class="f"></div><div class="u">DIGITALVEDA.IN · NAVI MUMBAI</div>`;
  const clone = art.cloneNode(true);
  clone.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  og.querySelector('.f').appendChild(clone);
  document.body.appendChild(og);
  return 'ok';
})()
