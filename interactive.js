function initializeInteractiveQuestions(sourceRows) {
  const countFormat = new Intl.NumberFormat('en-US');
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const numeric = value => value.trim() === '' ? null : Number(value);
  const rows = sourceRows.map(row => ({
    city: `${row.city}, ${row.state}`,
    campus: row.university,
    price: numeric(row.sale_price),
    beds: numeric(row.beds),
    distance: numeric(row.miles_to_campus),
    year: row.sale_date ? Number(row.sale_date.slice(0, 4)) : null,
    month: row.sale_date ? Number(row.sale_date.slice(5, 7)) : null,
    days: row.list_date && row.contract_date
      ? (Date.parse(`${row.contract_date}T00:00:00Z`) - Date.parse(`${row.list_date}T00:00:00Z`)) / 86400000
      : null
  }));
  const valid = rows.filter(row => row.price !== null && row.price >= 10000 && row.price <= 5000000);
  const cities = [...new Set(rows.map(row => row.city))].sort();
  const campuses = [...new Set(rows.map(row => row.campus))].sort();
  const element = id => document.getElementById(id);
  const middle = values => values.length ? median(values) : null;
  const measured = value => value !== null && Number.isFinite(value);
  const results = {};
  window.interactiveResults = results;

  selectOptions('q7-beds', [...new Set(rows.map(row => row.beds))].filter(measured).sort((a, b) => a - b), 3);
  selectOptions('q9-city', cities, 'Champaign, IL');
  selectOptions('q9-year', [...new Set(rows.map(row => row.year))].filter(measured).sort((a, b) => a - b), 2025);
  selectOptions('q10-campus', campuses, 'University of Illinois Urbana-Champaign');
  const resetInputs = { 7: ['q7-beds'], 8: ['q8-min', 'q8-max'], 10: ['q10-campus', 'q10-budget', 'q10-beds'] };
  const defaultValues = Object.fromEntries(Object.values(resetInputs).flat().map(id => [id, element(id).value]));
  for (const control of document.querySelectorAll('#q7 select, #q8 input, #q9 select, #q10 select, #q10 input')) control.disabled = false;

  element('q7-beds').addEventListener('change', updateQ7);
  for (const id of ['q8-min', 'q8-max']) element(id).addEventListener('input', updateQ8);
  for (const id of ['q9-city', 'q9-year']) element(id).addEventListener('change', updateQ9);
  element('q10-campus').addEventListener('change', updateQ10);
  for (const id of ['q10-budget', 'q10-beds']) element(id).addEventListener('input', updateQ10);
  updateQ7();
  updateQ8();
  updateQ9();
  updateQ10();

  function selectOptions(id, values, selected) {
    const select = element(id);
    select.replaceChildren(...values.map(value => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      return option;
    }));
    select.value = String(selected);
    if (select.selectedIndex === -1) select.selectedIndex = 0;
  }

  function readNumber(id, integer = false) {
    const input = element(id);
    const value = input.valueAsNumber;
    const acceptable = input.value !== '' && Number.isFinite(value) && value >= 0 && (!integer || Number.isInteger(value));
    input.setAttribute('aria-invalid', String(!acceptable));
    return acceptable ? value : null;
  }

  function cityMedians(sales, field) {
    const groups = new Map(cities.map(city => [city, []]));
    for (const sale of sales) if (measured(sale[field])) groups.get(sale.city).push(sale[field]);
    return [...groups].map(([city, values]) => ({ city, count: values.length, median: middle(values) }))
      .sort((a, b) => (a.median ?? Infinity) - (b.median ?? Infinity) || a.city.localeCompare(b.city));
  }

  function empty(question, message, keepChart = false) {
    element(`q${question}-answer`).textContent = message;
    const note = document.createElement('div');
    note.className = 'empty';
    const text = document.createElement('p');
    text.textContent = 'Try another selection to explore more sales, or return to the starting settings.';
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'button';
    reset.textContent = 'Reset this question';
    reset.addEventListener('click', () => {
      for (const id of resetInputs[question]) element(id).value = defaultValues[id];
      for (const id of resetInputs[question]) {
        const input = element(id);
        input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
      }
      element(resetInputs[question][0]).focus();
    });
    note.append(text, reset);
    if (keepChart) element(`q${question}-chart`).prepend(note);
    else element(`q${question}-chart`).replaceChildren(note);
    results[`q${question}`] = null;
  }

  function updateQ7() {
    const beds = Number(element('q7-beds').value);
    const stats = cityMedians(valid.filter(row => row.beds === beds), 'price');
    const available = stats.filter(item => item.count > 0);
    if (!available.length) {
      cityChart(7, stats, 'price');
      empty(7, `No sales with valid prices have exactly ${beds} bedrooms.`, true);
      return;
    }
    const lowest = available[0].median;
    const winners = available.filter(item => item.median === lowest);
    element('q7-answer').textContent = `For exactly ${beds} bedrooms, ${winners.map(item => `${item.city} (${countFormat.format(item.count)} sales)`).join('; ')} ${winners.length === 1 ? 'has' : 'have'} the lowest median sale price at ${money.format(lowest)}. Each city’s median and qualifying sale count are shown below.`;
    cityChart(7, stats, 'price');
    results.q7 = { beds, cities: stats, winners: winners.map(item => item.city), median: lowest };
  }

  function updateQ8() {
    const min = readNumber('q8-min');
    const max = readNumber('q8-max');
    if (min === null || max === null || min > max) {
      if (min !== null && max !== null && min > max) {
        element('q8-min').setAttribute('aria-invalid', 'true');
        element('q8-max').setAttribute('aria-invalid', 'true');
      }
      empty(8, 'Enter a nonnegative minimum and maximum price, with the minimum no greater than the maximum.');
      return;
    }
    const stats = cityMedians(valid.filter(row => row.price >= min && row.price <= max), 'days');
    const available = stats.filter(item => item.count > 0);
    if (!available.length) {
      cityChart(8, stats, 'days');
      empty(8, `No sales within ${money.format(min)}–${money.format(max)} have valid prices and both dates needed for days on market.`, true);
      return;
    }
    const lowest = available[0].median;
    const winners = available.filter(item => item.median === lowest);
    element('q8-answer').textContent = `Within ${money.format(min)}–${money.format(max)}, ${winners.map(item => `${item.city} (${countFormat.format(item.count)} sales used)`).join('; ')} ${winners.length === 1 ? 'has' : 'have'} the shortest median days on market at ${lowest.toFixed(1)} days. Only prices $10,000–$5,000,000 and sales with both dates qualify.`;
    cityChart(8, stats, 'days');
    results.q8 = { min, max, cities: stats, winners: winners.map(item => item.city), median: lowest };
  }

  function updateQ9() {
    const city = element('q9-city').value;
    const year = Number(element('q9-year').value);
    const counts = Array(12).fill(0);
    for (const row of rows) if (row.city === city && row.year === year && row.month >= 1 && row.month <= 12) counts[row.month - 1]++;
    const total = counts.reduce((sum, count) => sum + count, 0);
    const maximum = Math.max(...counts);
    const winners = months.filter((month, index) => counts[index] === maximum && maximum > 0);
    element('q9-answer').textContent = total
      ? `${city} recorded ${countFormat.format(total)} sales in ${year}, using all prices with a sale date. ${winners.join(' and ')} ${winners.length === 1 ? 'has' : 'have'} the most sales, at ${countFormat.format(maximum)}${winners.length > 1 ? ' each' : ''}.`
      : `No sales were recorded for ${city} in ${year}. All twelve months are shown as zero.`;
    columnChart(9, counts, months.map(month => month.slice(0, 3)), counts.map((count, index) => `${months[index]}: ${countFormat.format(count)} sales`), maximum);
    results.q9 = { city, year, counts, total, winners, maximum };
  }

  function updateQ10() {
    const campus = element('q10-campus').value;
    const budget = readNumber('q10-budget');
    const beds = readNumber('q10-beds', true);
    if (budget === null || beds === null) {
      empty(10, 'Enter a nonnegative budget and a whole, nonnegative minimum bedroom count.');
      return;
    }
    const sales = valid.filter(row => row.campus === campus && row.price <= budget && row.beds !== null && row.beds >= beds);
    if (!sales.length) {
      empty(10, `No valid-price sales at ${campus} meet a budget of ${money.format(budget)} and at least ${beds} bedrooms.`);
      return;
    }
    const distances = sales.map(row => row.distance).filter(measured);
    const distance = middle(distances);
    const scopeNote = budget > 5000000 ? ' The $5,000,000 scope limit still applies.' : '';
    element('q10-answer').textContent = `${campus} has ${countFormat.format(sales.length)} qualifying sales at or below ${money.format(budget)} with at least ${beds} bedrooms. ${distance === null ? 'No distances were reported for these sales.' : `Their median straight-line distance to campus is ${distance.toFixed(1)} miles.`}${distances.length !== sales.length ? ` The median uses ${countFormat.format(distances.length)} sales with reported distances.` : ''}${scopeNote}`;
    const bins = Array(Math.max(1, Math.floor(Math.max(0, ...distances)) + 1)).fill(0);
    for (const value of distances) bins[Math.floor(value)]++;
    columnChart(10, bins, bins.map((count, index) => String(index)), bins.map((count, index) => `${index} to less than ${index + 1} miles: ${countFormat.format(count)} sales`));
    element('q10-chart').dataset.median = distance === null ? '' : distance;
    results.q10 = { campus, budget, beds, count: sales.length, distanceCount: distances.length, median: distance, bins };
  }

  function cityChart(question, stats, field) {
    const container = element(`q${question}-chart`);
    container.replaceChildren();
    const available = stats.filter(item => item.count > 0);
    const maximum = Math.max(1, ...available.map(item => item.median));
    const axisMaximum = field === 'days' ? maximum * 1.1 : maximum;
    container.dataset.axisMax = available.length ? axisMaximum : '';
    container.dataset.axisUnit = field;
    const lowest = available[0]?.median;
    for (const item of stats) {
      const line = document.createElement('div');
      line.className = item.count && item.median === lowest ? 'row winner' : 'row';
      const label = document.createElement('span');
      label.className = 'city';
      label.textContent = item.city;
      const track = document.createElement('span');
      track.className = field === 'price' ? 'track' : 'plot-track';
      track.setAttribute('aria-hidden', 'true');
      if (item.count) {
        const mark = document.createElement('span');
        mark.className = field === 'price' ? 'bar' : 'dot';
        if (field === 'price') mark.style.setProperty('--width', `${item.median / maximum * 100}%`);
        else {
          mark.style.left = `${item.median / axisMaximum * 100}%`;
          if (item.median === lowest) mark.style.background = 'var(--accent)';
        }
        track.append(mark);
      }
      const value = document.createElement('span');
      value.className = 'price';
      value.textContent = item.count ? (field === 'price' ? money.format(item.median) : `${item.median.toFixed(1)} days`) : 'No data';
      const count = document.createElement('small');
      count.textContent = `${countFormat.format(item.count)} sales${field === 'days' ? ' used' : ''}`;
      value.append(count);
      line.append(label, track, value);
      container.append(line);
    }
  }

  function columnChart(question, counts, labels, descriptions, highlight = null) {
    const container = element(`q${question}-chart`);
    container.replaceChildren();
    const chart = document.createElement('div');
    chart.className = 'column-chart';
    chart.style.setProperty('--columns', counts.length);
    const maximum = Math.max(1, ...counts);
    for (const [index, count] of counts.entries()) {
      const column = document.createElement('div');
      column.className = highlight !== null && highlight > 0 && count === highlight ? 'column winner' : 'column';
      column.title = descriptions[index];
      column.setAttribute('aria-label', descriptions[index]);
      const track = document.createElement('div');
      track.className = 'column-track';
      const bar = document.createElement('div');
      bar.className = 'column-bar';
      bar.style.setProperty('--height', `${count / maximum * 90}%`);
      const value = document.createElement('span');
      value.className = 'column-count';
      value.textContent = countFormat.format(count);
      bar.append(value);
      track.append(bar);
      const label = document.createElement('span');
      label.className = 'column-label';
      label.textContent = labels[index];
      column.append(track, label);
      chart.append(column);
    }
    container.append(chart);
  }
}
