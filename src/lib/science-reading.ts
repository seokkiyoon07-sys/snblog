// The synced textbooks use simple, rectangular HTML tables. Prepare these
// before KaTeX so formulas also work in the narrow layout's repeated labels.
export function formatScienceBody(html: string) {
  return html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, table => {
    // Leave authored layouts (SI, etc.) and non-rectangular tables alone.
    if (
      !/^<table(?: style="[^"]*")?>/.test(table) ||
      /<caption|colspan|rowspan|scope=/.test(table)
    )
      return table;
    const headers = Array.from(
      table.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/g),
      m => m[1]
    );
    const rows = Array.from(table.matchAll(/<tr>([\s\S]*?)<\/tr>/g), m =>
      Array.from(m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g), cell => cell[1])
    ).slice(1);
    if (
      !headers.length ||
      !rows.length ||
      rows.some(row => row.length !== headers.length)
    )
      return table;

    const head = headers.map(h => `<th scope="col">${h}</th>`).join('');
    const body = rows
      .map(([name, ...values]) => {
        const cells = values
          .map((value, i) => {
            const content = value.startsWith('• ')
              ? '<ul>' +
                value
                  .slice(2)
                  .split(/<br\s*\/?>• /)
                  .map(item => `<li>${item}</li>`)
                  .join('') +
                '</ul>'
              : value;
            return `<td><span class="cell-label" aria-hidden="true">${headers[i + 1]}</span><div>${content}</div></td>`;
          })
          .join('');
        return `<tr><th scope="row">${name}</th>${cells}</tr>`;
      })
      .join('');
    return `<table class="science-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  });
}
