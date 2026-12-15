// Offline view of the three authored reports. Only the markup used in these files is supported.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const files=['REVIEW.md','retirement.md','media.md'];
const coverageFiles = new Set(['../docs/knowledge-coverage.tsv', '../scripts/curriculum/coverage-review.tsv',
  '../scripts/curriculum/past-paper-review.tsv', '../scripts/curriculum/mark-scheme-review.tsv']);
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function inline(text) {
  return escape(text).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(_,label,href)=>{
      if(files.includes(href))href='#report/'+href.slice(0,-3);
      else if(href.startsWith('index.html'))href=href.slice(10)||'#home';
      else if(href.startsWith('../')&&!href.startsWith('../web/')&&!coverageFiles.has(href))return label+' <code>'+href.slice(3)+'</code>';
      if(!coverageFiles.has(href))assert.match(href,/^(#|https:\/\/|\.\.\/web\/|[\w-]+\.tsv$)/);
      const attr=href.endsWith('.tsv')?' download':href.startsWith('#')?'':' target="_blank" rel="noopener"';
      return '<a href="'+href+'"'+attr+'>'+label+'</a>';
    });
}
function render(block) {
  if(block.startsWith('```'))return '<pre>'+escape(block.slice(block.indexOf('\n')+1,-3))+'</pre>';
  const heading=block.match(/^(#{1,3}) (.+)$/);
  if(heading)return '<h'+heading[1].length+'>'+inline(heading[2])+'</h'+heading[1].length+'>';
  const lines=block.split('\n');
  if(block.startsWith('|')){
    const rows=lines.map(x=>x.slice(1,-1).split('|').map(c=>inline(c.trim())));
    assert.ok(rows.every(row=>row.length===rows[0].length));
    const row=(cells,tag)=>'<tr>'+cells.map(cell=>'<'+tag+'>'+cell+'</'+tag+'>').join('')+'</tr>';
    return '<div class="report-table" tabindex="0"><table><thead>'+row(rows[0],'th')+'</thead><tbody>'+
      rows.slice(2).map(r=>row(r,'td')).join('')+'</tbody></table></div>';
  }
  if(/^(- |1\. )/.test(block)){
    const tag=block[0]==='-'?'ul':'ol';
    return '<'+tag+'>'+lines.map(x=>'<li>'+inline(x.replace(/^(-|\d+\.) /,''))+'</li>').join('')+'</'+tag+'>';
  }
  return '<p>'+inline(block)+'</p>';
}
export const reports=Object.fromEntries(files.map(file=>{
  const text=readFileSync(new URL('../'+file,import.meta.url),'utf8');
  return [file.slice(0,-3),text.trim().split(/\r?\n\s*\r?\n/).map(render).join('\n')];
}));
