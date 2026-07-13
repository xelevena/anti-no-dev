(() => {
  const panel = document.createElement('div');
  panel.style.cssText = [
    'position:fixed','right:16px','bottom:16px','z-index:2147483647',
    'width:280px','padding:14px','border:1px solid #999','border-radius:10px',
    'background:#fff','color:#111','font:13px/1.4 system-ui,sans-serif',
    'box-shadow:0 4px 18px rgba(0,0,0,.2)'
  ].join(';');

  panel.innerHTML = `
    <div style="font-weight:700;margin-bottom:8px">Anti-Redirect 测试 v1.3</div>
    <button id="test-close" style="margin:3px;padding:6px 9px">window.close</button>
    <button id="test-self" style="margin:3px;padding:6px 9px">_self 关页套路</button>
    <button id="test-redirect" style="margin:3px;padding:6px 9px">延时跳转</button>
    <button id="test-combo" style="margin:3px;padding:6px 9px">恶意组合</button>
    <div id="status" style="margin-top:8px">等待测试</div>
  `;

  document.documentElement.appendChild(panel);
  const status = panel.querySelector('#status');

  window.addEventListener('__anti_redirect_result__', (event) => {
    status.textContent = `✅ 已拦截：${event.detail?.type || 'unknown'}`;
  });

  const runMainWorld = (code) => {
    const script = document.createElement('script');
    script.textContent = code;
    (document.head || document.documentElement).appendChild(script);
    script.remove();
  };

  panel.querySelector('#test-close').onclick = () =>
    runMainWorld('window.close();');

  panel.querySelector('#test-self').onclick = () =>
    runMainWorld("window.opener=null; window.open('', '_self'); window.close();");

  panel.querySelector('#test-redirect').onclick = () =>
    runMainWorld(
      'setTimeout(function(){window.location.href="https://example.org/"},500);'
    );

  panel.querySelector('#test-combo').onclick = () =>
    runMainWorld(
      'try{window.opener=null,window.open("","_self"),window.close(),setTimeout(function(){window.location.href="about:blank"},200)}catch(e){}'
    );
})();
