function renderDataQualityInsight(sourceRows) {
  const valid = sourceRows.filter(row => row.sale_price.trim() !== '' && Number(row.sale_price) >= 10000 && Number(row.sale_price) <= 5000000);
  const summarize = (area, sales) => {
    const days = sales.filter(row => row.list_date && row.contract_date).map(row =>
      (Date.parse(`${row.contract_date}T00:00:00Z`) - Date.parse(`${row.list_date}T00:00:00Z`)) / 86400000);
    const missing = sales.length - days.length;
    return { area, total: sales.length, usable: days.length, missing, correct: median([...days]), zeroFilled: median([...days, ...Array(missing).fill(0)]) };
  };
  const overall = summarize('All cities', valid);
  const pitt = summarize('Pittsboro, NC', valid.filter(row => row.city === 'Pittsboro' && row.state === 'NC'));
  const state = summarize('State College, PA', valid.filter(row => row.city === 'State College' && row.state === 'PA'));
  const count = value => value.toLocaleString('en-US');
  const days = value => value.toFixed(1);
  const paragraphs = [
    'The data description identifies missing listing and contract dates as a data-quality problem. I handled it by computing days on market as contract date minus list date only when both dates are present. I retained same-day contracts as zero days and applied the assignment’s $10,000–$5,000,000 price scope before making this comparison.',
    `Across the valid-price dataset, ${count(overall.usable)} of ${count(overall.total)} sales have both dates, leaving ${count(overall.missing)} sales out of the days-on-market calculation. Their median is ${days(overall.correct)} days. For a sensitivity check, I assigned zero days to those missing cases. That changes the overall median to ${days(overall.zeroFilled)} days. This shows how zero filling would make the market appear faster.`,
    `The effect also varies by city. In Pittsboro, NC, only ${count(pitt.usable)} of ${count(pitt.total)} sales have both dates. Its median is ${days(pitt.correct)} days, while the zero-filled version is ${days(pitt.zeroFilled)} days. State College, PA changes from ${days(state.correct)} to ${days(state.zeroFilled)} days. The table provides eligible sample sizes alongside both calculations.`,
    'These results affected how I presented Q5, Q8, and the exploration summaries. The site reports the date-eligible sample size alongside days on market. Because missing dates are uneven across locations, those medians describe sales with recorded dates. I would interpret comparisons with that coverage in mind when drawing conclusions about each market.'
  ];
  const response = document.getElementById('p1-response');
  response.replaceChildren(...paragraphs.map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  }));
  const evidence = document.getElementById('p1-evidence');
  evidence.className = 'detail-grid';
  for (const item of [overall, pitt, state]) {
    const table = document.createElement('table');
    table.className = 'insight-table';
    const caption = document.createElement('caption');
    caption.textContent = `${item.area} · ${count(item.usable)} of ${count(item.total)} sales have both dates`;
    const head = document.createElement('thead');
    const headings = document.createElement('tr');
    for (const label of ['Available dates only', 'Missing cases filled as zero']) {
      const heading = document.createElement('th');
      heading.scope = 'col';
      heading.textContent = label;
      headings.append(heading);
    }
    head.append(headings);
    const body = document.createElement('tbody');
    const row = document.createElement('tr');
    for (const value of [item.correct, item.zeroFilled]) {
      const cell = document.createElement('td');
      cell.textContent = `${days(value)} days`;
      row.append(cell);
    }
    body.append(row);
    table.append(caption, head, body);
    evidence.append(table);
  }
  window.insightResults = { overall, pitt, state };
}
