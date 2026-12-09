/* Additional full-dataset questions. The original CSV is never modified. */
function renderAdditionalQuestions(sourceRows) {
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const number = new Intl.NumberFormat('en-US');
  const numeric = value => value.trim() === '' ? null : Number(value);
  const medianOf = values => {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  };
  const sum = values => values.reduce((total, value) => total + value, 0);
  const validPrice = row => row.price !== null && row.price >= 10000 && row.price <= 5000000;
  const rows = sourceRows.map(row => ({
    city: `${row.city}, ${row.state}`,
    campus: row.university,
    price: numeric(row.sale_price),
    tax: numeric(row.tax_annual_amount),
    year: row.sale_date ? Number(row.sale_date.slice(0, 4)) : null,
    days: row.list_date && row.contract_date
      ? (Date.parse(`${row.contract_date}T00:00:00Z`) - Date.parse(`${row.list_date}T00:00:00Z`)) / 86400000
      : null
  }));
  const groupBy = (items, key) => {
    const groups = new Map();
    for (const item of items) {
      if (!groups.has(item[key])) groups.set(item[key], []);
      groups.get(item[key]).push(item);
    }
    return groups;
  };
  const ranked = items => {
    const sorted = [...items].sort((a, b) => b.mean - a.mean || a.city.localeCompare(b.city));
    return sorted.map((item, index) => ({ ...item, rank: index && item.mean === sorted[index - 1].mean ? sorted.findIndex(other => other.mean === item.mean) + 1 : index + 1 }));
  };
  const names = items => items.map(item => item.campus).join('; ');
  const pct = value => `${value.toFixed(1)}%`;
  const setAnswer = (question, text) => { document.getElementById(`q${question}-answer`).textContent = text; };

  const allMeans = ranked([...groupBy(rows.filter(row => row.price !== null), 'city')].map(([city, sales]) => ({ city, mean: sum(sales.map(row => row.price)) / sales.length })));
  const valid = rows.filter(validPrice);
  const scopedMeans = ranked([...groupBy(valid, 'city')].map(([city, sales]) => ({ city, mean: sum(sales.map(row => row.price)) / sales.length })));
  const q3 = allMeans.map(item => {
    const scoped = scopedMeans.find(other => other.city === item.city);
    return { city: item.city, allMean: item.mean, allRank: item.rank, scopedMean: scoped.mean, scopedRank: scoped.rank, movement: item.rank - scoped.rank };
  });
  const changed = q3.filter(item => item.movement !== 0);
  setAnswer(3, `${changed.length} cities change rank after applying the price scope. ${changed.map(item => `${item.city} moves ${item.movement > 0 ? 'up' : 'down'} ${Math.abs(item.movement)} ${Math.abs(item.movement) === 1 ? 'position' : 'positions'} (rank ${item.allRank} to ${item.scopedRank})`).join('; ')}. Rank 1 is the highest mean sale price.`);
  drawRanks(q3);
  details(3, q3, item => item.city, item => [
    ['All-row mean', currency.format(item.allMean)], ['All-row rank', item.allRank],
    ['Scoped mean', currency.format(item.scopedMean)], ['Scoped rank', item.scopedRank],
    ['Movement', item.movement === 0 ? 'Unchanged' : `${item.movement > 0 ? 'Up' : 'Down'} ${Math.abs(item.movement)}`]
  ]);

  const campuses = groupBy(valid, 'campus');
  const q4 = [...campuses].map(([campus, sales]) => {
    const prices2024 = sales.filter(row => row.year === 2024).map(row => row.price);
    const prices2025 = sales.filter(row => row.year === 2025).map(row => row.price);
    const median2024 = medianOf(prices2024);
    const median2025 = medianOf(prices2025);
    return { campus, median2024, median2025, count2024: prices2024.length, count2025: prices2025.length, value: (median2025 - median2024) / median2024 * 100 };
  }).sort((a, b) => b.value - a.value);
  const largestIncrease = q4.filter(item => item.value === q4[0].value);
  const decreases = q4.filter(item => item.value < 0);
  setAnswer(4, `The largest increase is ${names(largestIncrease)}, at ${pct(q4[0].value)}. ${decreases.length ? `Decreases occur at ${decreases.map(item => `${item.campus} (${pct(item.value)})`).join('; ')}.` : 'No campus area has a decrease.'} Each campus area’s 2024 and 2025 medians are available below.`);
  metricChart(4, q4, pct, 'change');
  details(4, q4, item => item.campus, item => [
    ['2024 median', currency.format(item.median2024)], ['2024 sales', number.format(item.count2024)],
    ['2025 median', currency.format(item.median2025)], ['2025 sales', number.format(item.count2025)], ['Change', pct(item.value)]
  ]);

  const q5 = [...campuses].map(([campus, sales]) => {
    const eligible = sales.filter(row => row.days !== null && Number.isFinite(row.days));
    return { campus, value: medianOf(eligible.map(row => row.days)), count: eligible.length };
  }).sort((a, b) => b.value - a.value);
  const slowest = q5.filter(item => item.value === q5[0].value);
  const fastest = q5.filter(item => item.value === q5[q5.length - 1].value);
  setAnswer(5, `The slowest campus area is ${names(slowest)}, with a median of ${q5[0].value.toFixed(1)} days. The fastest ${fastest.length > 1 ? 'campus areas are' : 'campus area is'} ${names(fastest)}, with a median of ${q5[q5.length - 1].value.toFixed(1)} days. This uses ${number.format(sum(q5.map(item => item.count)))} valid-price sales with both listing and contract dates.`);
  metricChart(5, q5, value => `${value.toFixed(1)} d`, 'dot');
  details(5, q5, item => item.campus, item => [['Median days on market', item.value.toFixed(1)], ['Sales used', number.format(item.count)]]);

  const q6 = [...campuses].map(([campus, sales]) => {
    const eligible = sales.filter(row => row.tax !== null && row.tax > 0 && row.tax < 0.1 * row.price);
    const totalTax = sum(eligible.map(row => row.tax));
    const totalPrice = sum(eligible.map(row => row.price));
    return { campus, value: totalTax / totalPrice * 100, totalTax, totalPrice, count: eligible.length };
  }).sort((a, b) => b.value - a.value);
  const highest = q6.filter(item => item.value === q6[0].value);
  const lowest = q6.filter(item => item.value === q6[q6.length - 1].value);
  setAnswer(6, `The highest property tax burden is ${names(highest)}, at ${pct(q6[0].value)} of total sale price. The lowest is ${names(lowest)}, at ${pct(q6[q6.length - 1].value)}. These are ratios of summed annual taxes to summed sale prices for ${number.format(sum(q6.map(item => item.count)))} eligible sales, with annual tax greater than zero and strictly below 10% of sale price.`);
  metricChart(6, q6, pct, 'bar');
  details(6, q6, item => item.campus, item => [
    ['Annual tax total', currency.format(item.totalTax)], ['Sale price total', currency.format(item.totalPrice)],
    ['Sales used', number.format(item.count)], ['Tax burden', pct(item.value)]
  ]);

  // Expose computed results for independent verification without fixing displayed answers.
  window.analysisResults = { q3, q4, q5, q6 };

  function details(question, items, label, entries) {
    const container = document.getElementById(`q${question}-table`);
    container.className = 'detail-grid';
    for (const item of items) {
      const card = document.createElement('div');
      card.className = 'detail-card';
      const heading = document.createElement('h4');
      heading.textContent = label(item);
      const list = document.createElement('dl');
      for (const [name, value] of entries(item)) {
        const term = document.createElement('dt');
        const description = document.createElement('dd');
        term.textContent = name;
        description.textContent = value;
        list.append(term, description);
      }
      card.append(heading, list);
      container.append(card);
    }
  }

  function metricChart(question, items, format, type) {
    const container = document.getElementById(`q${question}-chart`);
    const maximum = Math.max(...items.map(item => item.value)) * 1.1;
    const minimum = type === 'change' ? Math.min(0, ...items.map(item => item.value)) * 1.1 : 0;
    const position = value => (value - minimum) / (maximum - minimum) * 100;
    const axis = document.createElement('div');
    axis.className = 'metric-row';
    const axisLabel = document.createElement('span');
    axisLabel.className = 'metric-label';
    axisLabel.textContent = 'Campus area';
    const ticks = document.createElement('div');
    ticks.className = 'metric-axis';
    for (const value of [minimum, maximum]) {
      const tick = document.createElement('span');
      tick.textContent = format(value);
      ticks.append(tick);
    }
    axis.append(axisLabel, ticks);
    container.append(axis);
    for (const item of items) {
      const line = document.createElement('div');
      const high = item.value === items[0].value;
      const low = type === 'change' ? item.value < 0 : item.value === items[items.length - 1].value;
      line.className = `metric-row ${high ? 'high' : low ? 'low' : ''}`;
      const label = document.createElement('span');
      label.className = 'metric-label';
      label.textContent = item.campus;
      const track = document.createElement('div');
      track.className = 'plot-track';
      track.setAttribute('aria-hidden', 'true');
      const baseline = document.createElement('span');
      baseline.className = 'baseline';
      baseline.style.left = `${position(0)}%`;
      const mark = document.createElement('span');
      mark.className = type === 'dot' ? 'dot' : 'fill';
      mark.style.left = `${type === 'dot' ? position(item.value) : Math.min(position(0), position(item.value))}%`;
      if (type !== 'dot') mark.style.width = `${Math.abs(position(item.value) - position(0))}%`;
      track.append(baseline, mark);
      const value = document.createElement('span');
      value.className = 'metric-value';
      value.textContent = format(item.value);
      line.append(label, track, value);
      container.append(line);
    }
  }

  function drawRanks(items) {
    const container = document.getElementById('q3-chart');
    const draw = () => {
      container.replaceChildren();
      const width = Math.max(280, container.clientWidth);
      const height = 600;
      const namespace = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(namespace, 'svg');
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', 'Slope chart comparing each city’s mean-price rank before and after the price scope. Exact ranks and means are listed below.');
      const add = (tag, attributes, text) => {
        const element = document.createElementNS(namespace, tag);
        for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
        if (text !== undefined) element.textContent = text;
        svg.append(element);
        return element;
      };
      add('text', { x: 0, y: 18, fill: 'var(--ink)', 'font-size': 12, 'font-weight': 700 }, 'All rows');
      add('text', { x: width, y: 18, fill: 'var(--ink)', 'font-size': 12, 'font-weight': 700, 'text-anchor': 'end' }, 'Valid prices');
      const y = rank => 46 + (rank - 1) * 31;
      for (const item of items) {
        const color = item.movement ? 'var(--accent)' : 'var(--bar)';
        const labelWidth = width < 600 ? 125 : 170;
        const fontSize = width < 600 ? 11 : 12.5;
        const description = `${item.city}\nAll sales rank ${item.allRank}, mean ${currency.format(item.allMean)}\nValid prices rank ${item.scopedRank}, mean ${currency.format(item.scopedMean)}`;
        add('line', { x1: labelWidth, y1: y(item.allRank) - 4, x2: width - labelWidth, y2: y(item.scopedRank) - 4, stroke: color, 'stroke-width': item.movement ? 2.5 : 1.3, class: 'rank-line', tabindex: 0, role: 'img', 'aria-label': description, 'data-tooltip': description });
        add('text', { x: 0, y: y(item.allRank), fill: 'var(--ink)', 'font-size': fontSize }, `${item.allRank}. ${item.city}`);
        add('text', { x: width, y: y(item.scopedRank), fill: 'var(--ink)', 'font-size': fontSize, 'text-anchor': 'end' }, `${item.scopedRank}. ${item.city}`);
      }
      container.append(svg);
    };
    draw();
    new ResizeObserver(draw).observe(container);
  }
}
