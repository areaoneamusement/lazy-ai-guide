(() => {
  const nav = document.querySelector('.lag-nav');
  if (nav) {
    // Older article templates still include separate desktop and mobile labels.
    const legacyStart = nav.querySelector('a.lag-start > .lag-desktop');
    if (legacyStart) legacyStart.parentElement.textContent = 'Bắt đầu với các AI agent';
    const toggle = nav.querySelector('.lag-toggle');
    const close = () => {nav.classList.remove('lag-open');toggle.setAttribute('aria-expanded','false');};
    toggle.setAttribute('aria-label', 'Menu');
    document.addEventListener('click', e => { if (!nav.contains(e.target)) close(); });
    nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) close(); });
    nav.querySelectorAll('a').forEach(a => {
      if (!a.hash && a.origin === location.origin && a.pathname === location.pathname)
        a.setAttribute('aria-current','page');
    });
    nav.classList.add('lag-enhanced'); toggle.hidden = false;
    toggle.addEventListener('click', () => {const open=toggle.getAttribute('aria-expanded')!=='true';nav.classList.toggle('lag-open',open);toggle.setAttribute('aria-expanded',String(open));});
    nav.addEventListener('keydown', e => {if(e.key==='Escape'){close();toggle.focus();}});
    nav.querySelectorAll('#lag-menu a').forEach(a=>a.addEventListener('click',close));
  }
  // Keep the original reading order and deep links, including with JavaScript off.
  const article = document.querySelector('.lag-reader main');
  const headings = article ? [...article.querySelectorAll(':scope > h2')] : [];
  if (headings.length >= 3) {
    const layout = document.createElement('div');
    layout.className = 'lag-layout';
    const contents = document.createElement('details');
    contents.className = 'lag-contents';
    contents.innerHTML = '<summary>Trong bài này</summary><nav aria-label="Trong bài này"></nav>';
    const links = headings.map((heading, i) => {
      if (!heading.id) heading.id = 'muc-' + (i + 1);
      const link = document.createElement('a');
      link.href = '#' + heading.id;
      link.textContent = heading.textContent;
      contents.lastChild.append(link);
      return link;
    });
    article.before(layout);
    layout.append(contents, article);
    const wide = matchMedia('(min-width: 1150px)');
    const resize = () => { contents.open = wide.matches; };
    wide.addEventListener('change', resize);
    resize();
    function highlight() {
      const current = headings.filter(h => h.getBoundingClientRect().top <= 150).length - 1;
      links.forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', highlight, { passive: true });
    highlight();
  }
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
  document.querySelectorAll('[data-paginate]').forEach(list => {
    const catalogue=list.dataset.paginate==='catalogue';
    const items=[...list.children];let page=1;
    const pager=document.createElement('div');pager.className='lag-pages';list.after(pager);
    const input=catalogue?document.querySelector('.lag-search input'):null;
    // Index only visible copy, with beginner-friendly synonyms for task searches.
    const searchable = text => fold(text).trim().replace(/\s+/g, ' ')
      .replace(/\b(?:cac )?(?:ai agents?|agents? ai|tro ly ai)\b/g, 'ai agent');
    const searchIndex = new Map(items.map(item => {
      const copy = Array.from(item.childNodes, node => node.textContent).join(' ');
      return [item, searchable(copy)];
    }));
    const filters=catalogue?[...document.querySelectorAll('[data-filter]')]:[];
    const query=new URLSearchParams(location.search);
    page=Math.max(1,parseInt(query.get(catalogue?'page':'latest')||'1',10)||1);
    function render(update=false) {
      const group=catalogue?decodeURIComponent(location.hash.slice(1)):'';
      const valid=filters.some(a=>a.dataset.filter===group)?group:'';
      const term = searchable(input?.value || '');
      const matches=items.filter(item=>(!valid||item.dataset.group===valid)&&(!term||searchIndex.get(item).includes(term)));
      const count=Math.ceil(matches.length/8);page=Math.min(page,Math.max(1,count));
      const visible=new Set(matches.slice((page-1)*8,page*8));items.forEach(item=>item.hidden=!visible.has(item));
      filters.forEach(a=>{if(a.dataset.filter===valid)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
      const result=document.querySelector('.lag-results');if(catalogue&&result)result.textContent=`${matches.length} bài · Trang ${page}/${Math.max(1,count)}`;
      pager.replaceChildren();
      if(!catalogue){const status=document.createElement('span');status.className='lag-page-status';status.setAttribute('aria-live','polite');status.textContent=`Trang ${page}/${Math.max(1,count)}`;pager.append(status);}
      function button(label,target,disabled,current=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;if(current)b.setAttribute('aria-current','page');b.addEventListener('click',()=>{page=target;render(true);list.scrollIntoView({block:'start'});});pager.append(b);}
      if(count>1){button('Trang trước',page-1,page===1);for(let i=1;i<=count;i++)button(String(i),i,false,i===page);button('Trang sau',page+1,page===count);}
      if(update){const url=new URL(location.href);url.searchParams.set(catalogue?'page':'latest',String(page));history.replaceState(null,'',url);}
    }
    input?.addEventListener('input',()=>{page=1;render(true);});
    window.addEventListener('hashchange',()=>{page=1;render(true);});
    render();
  });
})();
