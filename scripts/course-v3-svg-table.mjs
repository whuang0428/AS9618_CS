// Used inside chapter SVGs which must remain usable as standalone images.
export function svgTable({ x, y, widths, headers, rows, fontSize = 22, lineHeight = 30 }) {
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const width = widths.reduce((sum, column) => sum + column, 0);
  return [headers, ...rows].map((cells, row) => {
    const lines = cells.map(value => String(value).split('\n'));
    const height = 28 + lineHeight * Math.max(...lines.map(cell => cell.length));
    let left = x;
    const content = lines.map((cell, col) => {
      const label = cell.map((line, index) =>
        `<text x="${left + 12}" y="${y + 12 + fontSize + index * lineHeight}" style="font:${!row || !col ? 'bold ' : ''}${fontSize}px Arial,sans-serif;fill:#16394d">${escape(line)}</text>`
      ).join('');
      left += widths[col];
      return label;
    }).join('');
    const top = y;
    y += height;
    return `<rect x="${x}" y="${top}" width="${width}" height="${height}" fill="${row === 0 ? '#dcecee' : row % 2 ? '#ffffff' : '#f2f7f8'}"/>${content}<path d="M${x} ${y}h${width}" stroke="#9bb2b8"/>`;
  }).join('');
}
