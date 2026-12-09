function initializeExplore(sourceRows) {
  const element = id => document.getElementById(id);
  const numeric = value => value.trim() === '' ? null : Number(value);
  const middle = values => values.length ? median(values) : null;
  const countFormat = new Intl.NumberFormat('en-US');
  const namespace = 'http://www.w3.org/2000/svg';
  const rows = sourceRows.map(row => ({
    city: `${row.city}, ${row.state}`,
    campus: row.university,
    year: row.sale_date ? Number(row.sale_date.slice(0, 4)) : null,
    beds: numeric(row.beds),
    price: numeric(row.sale_price),
    distance: numeric(row.miles_to_campus),
    basement: numeric(row.has_basement),
    latitude: numeric(row.latitude),
    longitude: numeric(row.longitude),
    days: row.list_date && row.contract_date
      ? (Date.parse(`${row.contract_date}T00:00:00Z`) - Date.parse(`${row.list_date}T00:00:00Z`)) / 86400000
      : null
  }));
  const cities = [...new Set(rows.map(row => row.city))].sort();
  const campuses = [...new Set(rows.map(row => row.campus))].sort();
  const distanceLimit = Math.max(...rows.filter(row => row.distance !== null).map(row => row.distance));
  const cityGroups = new Map(cities.map(city => [city, rows.filter(row => row.city === city)]));
  const locations = cities.map(city => {
    const sales = cityGroups.get(city);
    return { city, latitude: middle(sales.map(row => row.latitude)), longitude: middle(sales.map(row => row.longitude)) };
  });
  const map = element('explore-map');
  let mapZoom = 1;
  let mapCenter = { x: 500, y: 280 };
  let lastCity = '';
  const points = new Map();
  const cityButtons = new Map();
  let currentStats = [];
  let currentValid = true;

  addOptions('explore-campus', campuses);
  addOptions('explore-city', cities);
  addOptions('explore-year', [...new Set(rows.map(row => row.year))].filter(value => value !== null).sort());
  addOptions('explore-beds', [...new Set(rows.map(row => row.beds))].filter(value => value !== null).sort((a, b) => a - b));
  for (const id of ['explore-distance-min', 'explore-distance-max', 'explore-distance-min-slider', 'explore-distance-max-slider']) element(id).max = distanceLimit;
  element('explore-distance-max').value = distanceLimit;
  element('explore-distance-max-slider').value = distanceLimit;
  for (const input of document.querySelectorAll('#explore input, #explore select, #explore button')) input.disabled = false;
  populateComparison();
  for (const select of document.querySelectorAll('#compare select')) select.disabled = false;

  const filterIds = ['explore-campus', 'explore-city', 'explore-year', 'explore-beds', 'explore-price-min', 'explore-price-max', 'explore-basement', 'explore-distance-min', 'explore-distance-max'];
  const questionIds = ['q7-beds', 'q8-min', 'q8-max', 'q9-city', 'q9-year', 'q10-campus', 'q10-budget', 'q10-beds'];
  const comparisonIds = ['compare-kind', 'compare-left', 'compare-right'];
  const sharedIds = [...filterIds, ...questionIds, ...comparisonIds, 'explore-sort'];
  const defaults = Object.fromEntries(sharedIds.map(id => [id, element(id).value]));
  buildMap();
  new ResizeObserver(updateMapView).observe(map);

  for (const id of filterIds) {
    const input = element(id);
    input.addEventListener(input.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (id === 'explore-campus') reconcileCity();
      synchronizeSliders();
      render();
      saveAddress();
    });
  }
  for (const bound of ['min', 'max']) {
    element(`explore-distance-${bound}-slider`).addEventListener('input', () => {
      const minimum = Number(element('explore-distance-min-slider').value);
      const maximum = Number(element('explore-distance-max-slider').value);
      const value = bound === 'min' ? Math.min(minimum, maximum) : Math.max(minimum, maximum);
      element(`explore-distance-${bound}`).value = Number(value.toFixed(3));
      synchronizeSliders();
      render();
      saveAddress();
    });
  }
  for (const id of questionIds) element(id).addEventListener(element(id).tagName === 'SELECT' ? 'change' : 'input', saveAddress);
  element('compare-kind').addEventListener('change', () => {
    populateComparison();
    renderComparison();
    saveAddress();
  });
  for (const id of ['compare-left', 'compare-right']) element(id).addEventListener('change', () => { renderComparison(); saveAddress(); });
  for (const button of document.querySelectorAll('#explore-table [data-sort]')) button.addEventListener('click', () => {
    const [currentKey, currentDirection] = element('explore-sort').value.split('-');
    const key = button.dataset.sort;
    const direction = key === currentKey ? (currentDirection === 'asc' ? 'desc' : 'asc') : key === 'city' ? 'asc' : 'desc';
    element('explore-sort').value = `${key}-${direction}`;
    renderTable(currentStats, currentValid);
    saveAddress();
  });
  element('explore-reset').addEventListener('click', () => {
    for (const id of filterIds) element(id).value = defaults[id];
    reconcileCity();
    synchronizeSliders();
    render();
    fitMap();
    saveAddress();
  });
  element('map-clear').addEventListener('click', () => {
    element('explore-city').value = '';
    render();
    fitMap();
    saveAddress();
  });
  element('map-fit').addEventListener('click', fitMap);
  element('map-zoom-in').addEventListener('click', () => { mapZoom = Math.min(16, mapZoom * 2); updateMapView(); });
  element('map-zoom-out').addEventListener('click', () => { mapZoom = Math.max(1, mapZoom / 2); updateMapView(); });
  element('share-view').addEventListener('click', async () => {
    saveAddress();
    try {
      await navigator.clipboard.writeText(location.href);
      element('share-status').textContent = 'Link copied. It restores exploration filters and Q7–Q10 settings.';
      element('share-fallback-label').hidden = true;
    } catch {
      element('share-fallback-label').hidden = false;
      element('share-fallback').value = location.href;
      element('share-fallback').focus();
      element('share-fallback').select();
      element('share-status').textContent = 'Copy the selected address below to share this view.';
    }
  });
  window.addEventListener('popstate', restoreAddress);
  restoreAddress();

  function addOptions(id, values) {
    for (const value of values) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      element(id).append(option);
    }
  }

  function readNumber(id, maximum = Infinity) {
    const input = element(id);
    const value = input.valueAsNumber;
    const valid = input.value !== '' && Number.isFinite(value) && value >= 0 && value <= maximum;
    input.setAttribute('aria-invalid', String(!valid));
    return valid ? value : null;
  }

  function reconcileCity() {
    const campus = element('explore-campus').value;
    for (const option of element('explore-city').options) {
      option.disabled = Boolean(campus && option.value && !cityGroups.get(option.value).some(row => row.campus === campus));
    }
    if (element('explore-city').selectedOptions[0]?.disabled) element('explore-city').value = '';
  }

  function synchronizeSliders() {
    for (const bound of ['min', 'max']) {
      const value = element(`explore-distance-${bound}`).valueAsNumber;
      if (Number.isFinite(value)) element(`explore-distance-${bound}-slider`).value = Math.max(0, Math.min(distanceLimit, value));
    }
    const start = Number(element('explore-distance-min-slider').value) / distanceLimit * 100;
    const end = Number(element('explore-distance-max-slider').value) / distanceLimit * 100;
    element('distance-slider').style.setProperty('--start', `${Math.min(start, end)}%`);
    element('distance-slider').style.setProperty('--end', `${Math.max(start, end)}%`);
  }

  function render() {
    const campus = element('explore-campus').value;
    const city = element('explore-city').value;
    const year = element('explore-year').value;
    const beds = element('explore-beds').value;
    const basement = element('explore-basement').value;
    const minimum = readNumber('explore-price-min');
    const maximum = readNumber('explore-price-max');
    const distanceMinimum = readNumber('explore-distance-min', distanceLimit);
    const distanceMaximum = readNumber('explore-distance-max', distanceLimit);
    if (minimum !== null && maximum !== null && minimum > maximum) {
      element('explore-price-min').setAttribute('aria-invalid', 'true');
      element('explore-price-max').setAttribute('aria-invalid', 'true');
    }
    if (distanceMinimum !== null && distanceMaximum !== null && distanceMinimum > distanceMaximum) {
      element('explore-distance-min').setAttribute('aria-invalid', 'true');
      element('explore-distance-max').setAttribute('aria-invalid', 'true');
    }
    const valid = [minimum, maximum, distanceMinimum, distanceMaximum].every(value => value !== null) && minimum <= maximum && distanceMinimum <= distanceMaximum;
    const sales = valid ? rows.filter(row => row.price !== null && row.price >= 10000 && row.price <= 5000000 &&
      row.price >= minimum && row.price <= maximum && (!campus || row.campus === campus) && (!city || row.city === city) &&
      (!year || row.year === Number(year)) && (!beds || row.beds === Number(beds)) &&
      (!basement || (basement === 'unknown' ? row.basement === null : row.basement === Number(basement))) &&
      row.distance !== null && row.distance >= distanceMinimum && row.distance <= distanceMaximum) : [];
    const priceMedian = middle(sales.map(row => row.price));
    const days = sales.filter(row => row.days !== null && Number.isFinite(row.days)).map(row => row.days);
    const daysMedian = middle(days);
    element('explore-count').textContent = valid ? countFormat.format(sales.length) : '—';
    element('explore-median').textContent = priceMedian === null ? '—' : money.format(priceMedian);
    element('explore-days').textContent = daysMedian === null ? '—' : `${daysMedian.toFixed(1)} days`;
    element('explore-days-count').textContent = `${countFormat.format(days.length)} matching sales have both dates`;
    element('explore-status').textContent = !valid
      ? `Enter valid price and distance ranges, with each minimum no greater than its maximum. Distances must be between 0 and ${distanceLimit} miles.`
      : sales.length ? `${countFormat.format(sales.length)} sales match your filters${city ? ` in ${city}` : campus ? ` near ${campus}` : ''}.` : 'No sales match these filters. Try widening your ranges or resetting the filters.';
    const groups = new Map(cities.map(name => [name, []]));
    for (const sale of sales) groups.get(sale.city).push(sale.price);
    const stats = [...groups].map(([name, prices]) => ({ city: name, count: prices.length, median: middle(prices) }))
      .sort((a, b) => (b.median ?? -Infinity) - (a.median ?? -Infinity) || a.city.localeCompare(b.city));
    renderChart(stats, valid);
    currentStats = stats;
    currentValid = valid;
    renderTable(stats, valid);
    for (const name of cities) {
      points.get(name).setAttribute('aria-pressed', String(name === city));
      cityButtons.get(name).setAttribute('aria-pressed', String(name === city));
    }
    element('map-selection').textContent = city ? `${city} selected. The map selection filters this exploration section.` : campus ? `All cities within ${campus}. Select a map city to explore it.` : 'All cities selected. Choose a marker or city button.';
    if (city !== lastCity) {
      if (city) {
        const location = locations.find(item => item.city === city);
        mapCenter = project(location);
        mapZoom = 6;
      } else { mapCenter = { x: 500, y: 280 }; mapZoom = 1; }
      updateMapView();
      lastCity = city;
    }
    window.exploreResults = { count: sales.length, median: priceMedian, daysMedian, daysCount: days.length, cities: stats, valid };
  }

  function populateComparison() {
    const kind = element('compare-kind').value;
    const options = kind === 'city' ? cities : campuses;
    const preferred = kind === 'city' ? ['Champaign, IL', 'Urbana, IL'] : ['University of Illinois Urbana-Champaign', 'University of Michigan'];
    for (const [index, id] of ['compare-left', 'compare-right'].entries()) {
      const select = element(id);
      const previous = select.value;
      select.replaceChildren();
      addOptions(id, options);
      select.value = options.includes(previous) ? previous : preferred[index];
    }
  }

  function renderComparison() {
    const kind = element('compare-kind').value;
    const container = element('comparison-cards');
    container.replaceChildren();
    const comparisons = ['compare-left', 'compare-right'].map(id => {
      const name = element(id).value;
      const sales = rows.filter(row => row[kind] === name && row.price !== null && row.price >= 10000 && row.price <= 5000000);
      return { name, count: sales.length, median: middle(sales.map(row => row.price)) };
    });
    for (const [index, item] of comparisons.entries()) {
      const card = document.createElement('article');
      card.className = 'comparison-card';
      card.setAttribute('aria-label', `${index === 0 ? 'First' : 'Second'} market, ${item.name}`);
      const heading = document.createElement('h3');
      heading.textContent = item.name;
      const list = document.createElement('dl');
      for (const [label, value] of [['Median sale price', item.median === null ? 'No data' : money.format(item.median)], ['Number of sales', countFormat.format(item.count)]]) {
        const term = document.createElement('dt');
        term.textContent = label;
        const description = document.createElement('dd');
        description.textContent = value;
        list.append(term, description);
      }
      card.append(heading, list);
      container.append(card);
    }
    window.comparisonResults = { kind, markets: comparisons };
  }

  function renderTable(stats, valid) {
    let [key, direction] = element('explore-sort').value.split('-');
    if (!['city', 'median', 'count'].includes(key) || !['asc', 'desc'].includes(direction)) {
      key = 'median'; direction = 'desc'; element('explore-sort').value = 'median-desc';
    }
    const sorted = [...stats].sort((a, b) => {
      if (key === 'median' && (a.median === null || b.median === null)) {
        if (a.median === b.median) return a.city.localeCompare(b.city);
        return a.median === null ? 1 : -1;
      }
      const order = key === 'city' ? a.city.localeCompare(b.city) : a[key] - b[key];
      return order === 0 ? a.city.localeCompare(b.city) : direction === 'asc' ? order : -order;
    });
    const body = element('explore-table-body');
    body.replaceChildren();
    for (const button of document.querySelectorAll('#explore-table [data-sort]')) {
      const active = button.dataset.sort === key;
      button.parentElement.setAttribute('aria-sort', active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none');
      button.querySelector('path').setAttribute('d', active ? (direction === 'asc' ? 'M4 9 L8 5 L12 9 M8 5 V13' : 'M4 7 L8 11 L12 7 M8 3 V11') : 'M4 6 L8 2 L12 6 M4 10 L8 14 L12 10');
      const nextDirection = active && direction === 'asc' ? 'descending' : active ? 'ascending' : button.dataset.sort === 'city' ? 'ascending' : 'descending';
      button.setAttribute('aria-label', `Sort by ${button.dataset.sort === 'median' ? 'median sale price' : button.dataset.sort === 'count' ? 'number of sales' : 'city'}, ${nextDirection}`);
    }
    if (!valid || !stats.some(item => item.count)) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 3;
      cell.textContent = valid ? 'No matching sales. Adjust the exploration filters.' : 'Enter valid filter ranges to see results.';
      row.append(cell);
      body.append(row);
    } else for (const item of sorted) {
      const row = document.createElement('tr');
      row.dataset.city = item.city;
      for (const value of [item.city, item.median === null ? 'No data' : money.format(item.median), countFormat.format(item.count)]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      body.append(row);
    }
    const label = key === 'median' ? 'median sale price' : key === 'count' ? 'number of sales' : 'city';
    element('explore-sort-status').textContent = `Sorted by ${label}, ${direction === 'asc' ? 'ascending' : 'descending'}.`;
    window.exploreSortResults = { key, direction, cities: sorted.map(item => item.city) };
  }

  function renderChart(stats, valid) {
    const chart = element('explore-chart');
    chart.replaceChildren();
    chart.dataset.axisMax = '';
    if (!valid || !stats.some(item => item.count)) {
      const note = document.createElement('div');
      note.className = 'empty';
      const heading = document.createElement('strong');
      heading.textContent = valid ? 'No matching sales' : 'Check the filter ranges';
      const text = document.createElement('p');
      text.textContent = valid ? 'Try a wider price or distance range, or reset the filters to explore all eligible sales.' : 'Each minimum must be no greater than its maximum. The chart updates as soon as the ranges are valid.';
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'button';
      reset.textContent = 'Reset exploration filters';
      reset.addEventListener('click', () => { element('explore-reset').click(); element('explore-reset').focus(); });
      note.append(heading, text, reset);
      chart.append(note);
      return;
    }
    const maximum = Math.max(...stats.map(item => item.median ?? 0));
    chart.dataset.axisMax = maximum;
    chart.dataset.axisUnit = 'price';
    for (const item of stats) {
      const line = document.createElement('div');
      line.className = 'row';
      const label = document.createElement('span');
      label.className = 'city';
      label.textContent = item.city;
      const track = document.createElement('span');
      track.className = 'track';
      track.setAttribute('aria-hidden', 'true');
      if (item.count) {
        const bar = document.createElement('span');
        bar.className = 'bar';
        bar.style.setProperty('--width', `${item.median / maximum * 100}%`);
        track.append(bar);
      }
      const value = document.createElement('span');
      value.className = 'price';
      value.textContent = item.median === null ? 'No data' : money.format(item.median);
      const count = document.createElement('small');
      count.textContent = `${countFormat.format(item.count)} sales`;
      value.append(count);
      line.append(label, track, value);
      chart.append(line);
    }
  }

  function project(location) {
    return { x: (location.longitude + 125) / 59 * 1000, y: (50 - location.latitude) / 26 * 560 };
  }

  function chooseCity(city) {
    element('explore-campus').value = '';
    reconcileCity();
    element('explore-city').value = city;
    render();
    saveAddress();
  }

  function buildMap() {
    for (const location of locations) {
      const point = project(location);
      const marker = document.createElementNS(namespace, 'g');
      marker.classList.add('map-marker');
      marker.dataset.city = location.city;
      marker.setAttribute('transform', `translate(${point.x} ${point.y})`);
      marker.setAttribute('role', 'button');
      marker.setAttribute('tabindex', '0');
      marker.setAttribute('aria-label', `Filter exploration to ${location.city}`);
      marker.setAttribute('aria-pressed', 'false');
      const title = document.createElementNS(namespace, 'title');
      title.textContent = `${location.city} · Select to filter`;
      const circle = document.createElementNS(namespace, 'circle');
      circle.setAttribute('r', '8');
      marker.append(title, circle);
      marker.addEventListener('click', () => chooseCity(location.city));
      marker.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseCity(location.city); }
      });
      element('map-markers').append(marker);
      points.set(location.city, marker);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button';
      button.textContent = location.city;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => chooseCity(location.city));
      element('map-city-buttons').append(button);
      cityButtons.set(location.city, button);
    }
    updateMapView();
  }

  function fitMap() {
    mapZoom = 1;
    mapCenter = { x: 500, y: 280 };
    updateMapView();
  }

  function updateMapView() {
    const width = 1000 / mapZoom;
    const height = 560 / mapZoom;
    const x = Math.max(0, Math.min(1000 - width, mapCenter.x - width / 2));
    const y = Math.max(0, Math.min(560 - height, mapCenter.y - height / 2));
    map.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
    const markerRadius = 7 * 1000 / Math.max(1, map.clientWidth) / mapZoom;
    for (const marker of points.values()) marker.querySelector('circle').setAttribute('r', String(markerRadius));
    element('map-zoom-in').disabled = mapZoom >= 16;
    element('map-zoom-out').disabled = mapZoom <= 1;
  }

  function saveAddress() {
    const address = new URL(location.href);
    for (const id of sharedIds) {
      const value = element(id).value;
      if (value === defaults[id]) address.searchParams.delete(id);
      else address.searchParams.set(id, value);
    }
    history.replaceState(null, '', address);
    element('share-status').textContent = '';
    element('share-fallback-label').hidden = true;
  }

  function restoreAddress() {
    const parameters = new URL(location.href).searchParams;
    for (const id of sharedIds) {
      const input = element(id);
      const value = parameters.has(id) ? parameters.get(id) : defaults[id];
      input.value = input.tagName !== 'SELECT' || [...input.options].some(option => option.value === value) ? value : [...input.options].some(option => option.value === defaults[id]) ? defaults[id] : input.value;
      if (id === 'compare-kind') populateComparison();
    }
    reconcileCity();
    synchronizeSliders();
    render();
    renderComparison();
    for (const id of questionIds) {
      const input = element(id);
      input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
  }
}
