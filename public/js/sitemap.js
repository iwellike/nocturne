const mapSearch = document.querySelector('#map-search');
const normalizeMapText = text => text.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Mark}/gu, '').replaceAll('ı', 'i');
mapSearch.addEventListener('input', () => {
  const query = normalizeMapText(mapSearch.value.trim());
  let total = 0;
  for (const group of document.querySelectorAll('.atlas-panel')) {
    const heading = normalizeMapText(group.querySelector('h2').firstChild.textContent);
    let count = 0;
    for (const row of group.querySelectorAll('li')) {
      row.hidden = !normalizeMapText(heading + ' ' + row.textContent).includes(query);
      if (!row.hidden) count++;
    }
    group.hidden = !count;
    group.querySelector('small').textContent = count;
    total += count;
  }
  document.querySelector('.atlas-search span').textContent = total ? total + ' bağlantı' : 'Sonuç bulunamadı';
});
