'use strict';
(() => {
  const finder = document.getElementById('archive-finder');
  if (!finder) return;
  const input = finder.querySelector('input');
  const live = finder.querySelector('output');
  const fold = text => text.toLocaleLowerCase('en').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const links = [...document.querySelectorAll('.jump a')];
  const groups = links.map(a => {
    const year = document.getElementById(a.hash.slice(1));
    const entries = [];
    for (let row = year.nextElementSibling; row?.matches('article'); row = row.nextElementSibling) {
      entries.push([row,fold(year.textContent+' '+[...row.querySelectorAll('small,h3,p')].map(n=>n.textContent).join(' '))]);
    }
    return {a,year,entries};
  });
  function filter() {
    const terms = fold(input.value).split(' ').filter(Boolean);
    let results = 0;
    for (const {a,year,entries} of groups) {
      let count = 0;
      for (const [row,key] of entries) {
        row.hidden = !terms.every(t=>key.includes(t));
        if (!row.hidden) count++;
      }
      a.hidden = year.hidden = count===0;
      results += count;
    }
    document.querySelector('.jump').hidden = !results;
    live.textContent = results ? results+(results===1?' result':' results') : 'No matches. Try a different word or year.';
  }
  input.addEventListener('input',filter);
  finder.addEventListener('submit',e=>{e.preventDefault();filter()});
  finder.addEventListener('reset',()=>{input.value='';filter();input.focus()});
  window.addEventListener('pageshow',filter);
  if (groups.length && groups.reduce((s,g)=>s+g.entries.length,0)===document.querySelectorAll('main article').length) {
    finder.hidden=false; filter();
  }
})();
