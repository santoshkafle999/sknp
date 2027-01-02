document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-year]').forEach(x=>x.textContent=new Date().getFullYear());

  const social=[
    {name:'Facebook',href:'https://facebook.com/spandan1990',mark:'f',className:'facebook'},
    {name:'YouTube',href:'https://youtube.com/santoshkafle',mark:'▶',className:'youtube'},
    {name:'TikTok',href:'https://tiktok.com/@spandanoffcial',mark:'♪',className:'tiktok'},
    {name:'Instagram',href:'https://instagram.com/santooshkafle',mark:'◎',className:'instagram'}
  ];
  const links=[
    ['Home','index.html'],['About','about.html'],['Articles','articles.html'],
    ['Tourism','tourism.html'],['Homestays','homestay.html'],['Support','donate.html'],
    ['Ward Profile','ward-profile.html'],['Admin Login','ward-fields.html'],['Gallery','gallery.html'],['Member Entry','https://www.santoshkafle.com.np/member-entry.html'],['AI Assistant','assistant.html'],
    ['Contact','contact.html']
  ];
  document.querySelectorAll('footer').forEach(footer=>{
    footer.classList.add('shared-site-footer');
    footer.innerHTML=`
      <div class="wrap">
        <div class="foot">
          <div class="foot-brand">
            <strong>SANTOSH KAFLE <span style="color:#e6c27a">/ SPANDAN</span></strong>
            <p>Stories from Nepal — rural communities, culture, literature, journeys and the people behind every place.</p>
          </div>
          <div class="foot-right">
            <nav class="footlinks" aria-label="Footer navigation">${links.map(([label,url])=>`<a href="${url}">${label}</a>`).join('')}</nav>
            <div class="social-links" aria-label="Social media">${social.map(s=>`<a class="social-icon ${s.className}" href="${s.href}" target="_blank" rel="noopener noreferrer" aria-label="${s.name}" title="${s.name}"><span aria-hidden="true">${s.mark}</span></a>`).join('')}</div>
          </div>
        </div>
        <div class="copyright">
          <span>© ${new Date().getFullYear()} Santosh Kafle. All rights reserved.</span>
          <span><a href="https://kaflesantosh.wordpress.com/" target="_blank" rel="noopener">Original WordPress archive</a></span>
        </div>
      </div>`;
  });

  const menu=document.querySelector('.menu'),nav=document.querySelector('.navlinks');
  if(menu&&nav){
    nav.id=nav.id||'primary-navigation';
    menu.setAttribute('aria-controls',nav.id);
    menu.setAttribute('aria-expanded','false');
    menu.setAttribute('aria-label','Open navigation');
    const backdrop=document.createElement('button');
    backdrop.type='button';backdrop.className='nav-backdrop';backdrop.setAttribute('aria-label','Close navigation');
    document.body.appendChild(backdrop);
    const closeMenu=()=>{
      nav.classList.remove('open');backdrop.classList.remove('visible');
      menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');menu.textContent='☰';
      document.body.classList.remove('menu-open');
    };
    const openMenu=()=>{
      nav.classList.add('open');backdrop.classList.add('visible');
      menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close navigation');menu.textContent='✕';
      document.body.classList.add('menu-open');
    };
    const toggleMenu=()=>nav.classList.contains('open')?closeMenu():openMenu();
    let lastPointerToggle=0;
    menu.addEventListener('pointerup',e=>{
      if(e.pointerType==='touch'||e.pointerType==='pen'||e.pointerType==='mouse'){
        e.preventDefault();
        lastPointerToggle=Date.now();
        toggleMenu();
      }
    });
    menu.addEventListener('click',e=>{
      if(Date.now()-lastPointerToggle<700){e.preventDefault();return;}
      toggleMenu();
    });
    backdrop.addEventListener('click',closeMenu);
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
    window.addEventListener('resize',()=>{if(window.innerWidth>850)closeMenu();});
  }

  const clocks=document.querySelectorAll('[data-nepal-time]');
  const tick=()=>clocks.forEach(x=>x.textContent=new Intl.DateTimeFormat('ne-NP',{
    timeZone:'Asia/Kathmandu',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true
  }).format(new Date()));
  if(clocks.length){tick();setInterval(tick,1000);}
});