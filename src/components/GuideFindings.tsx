import type { Findings } from '@/lib/research/data-guides';

// Key findings table for the data guides: every cell is computed at build time from the site's datasets.
export function GuideFindings({ f }: { f: Findings }) {
  return <section className="gf" aria-labelledby="gf-heading">
    <div className="article-mark">KEY FINDINGS</div>
    <h2 id="gf-heading">{f.heading}</h2>
    <p className="gf-intro">{f.intro}</p>
    <div className="table-scroll cf-table gf-table"><table>
      <thead><tr>{f.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
      <tbody>{f.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table></div>
    <p className="gf-caption">{f.caption}</p>
  </section>;
}
