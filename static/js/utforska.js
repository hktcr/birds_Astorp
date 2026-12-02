'use strict';
(async function () {
  const source = document.currentScript.dataset.source;
  const form = document.getElementById('artval');
  const input = document.getElementById('art');
  const status = document.getElementById('kallstatus');
  const section = document.getElementById('historik');
  const months = document.getElementById('manader');
  const normalize = name => name.trim().normalize('NFC').toLocaleLowerCase('sv');
  const monthFormat = new Intl.DateTimeFormat('sv', { month: 'long', timeZone: 'UTC' });
  input.value = new URLSearchParams(location.search).get('art') || '';
  try {
    const response = await fetch(source);
    if (!response.ok) throw new Error('fetch');
    const data = await response.json();
    const names = Object.keys(data).filter(name => name !== '_meta').sort((a,b) => a.localeCompare(b,'sv'));
    const byName = new Map(names.map(name => [normalize(name), name]));
    const datalist = document.getElementById('artnamn');
    for (const name of names) datalist.append(new Option(name, name));
    function show() {
      months.replaceChildren();
      section.hidden = true;
      status.textContent = 'Underlaget för kalenderdagarna är daterat ' + data._meta.generated + '.';
      if (!input.value.trim()) return;
      const name = byName.get(normalize(input.value));
      if (!name) {
        status.textContent += ' Historik saknas för den sökta arten i detta underlag.';
        return;
      }
      input.value = name;
      document.getElementById('vald-art').textContent = name;
      const entries = Object.entries(data[name]).filter(([,count]) => count > 0).sort(([a],[b]) => a.localeCompare(b));
      for (let month = 1; month <= 12; month++) {
        const dates = entries.filter(([day]) => Number(day.slice(0,2)) === month);
        if (!dates.length) continue;
        const heading = document.createElement('h3');
        heading.textContent = monthFormat.format(Date.UTC(2000, month - 1, 1));
        const values = document.createElement('p');
        values.textContent = dates.map(([day,count]) => Number(day.slice(3)) + ' (' + count + ' år)').join(', ');
        months.append(heading, values);
      }
      section.hidden = false;
      window.openObsExplorer(name);
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const url = new URL(location.href);
      url.searchParams.set('art', input.value.trim());
      history.pushState(null, '', url);
      show();
    });
    window.addEventListener('popstate', () => {
      input.value = new URLSearchParams(location.search).get('art') || '';
      show();
    });
    show();
  } catch {
    status.textContent = 'Det historiska underlaget kunde inte hämtas. Ladda om sidan för att försöka igen.';
  }
})();
