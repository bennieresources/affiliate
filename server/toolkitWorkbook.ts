import { createZipArchive } from './toolkitZip.ts';

const xml = (v: string) => v.replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c] || c));
const xmlHead = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

function parseCsv(data: string): string[][] {
  const result: string[][] = [];
  let field = '', row: string[] = [], quoted = false;
  const raw = data.replace(/^\uFEFF/, '');
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c === '"') {
      if (quoted && raw[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && c === ',') {
      row.push(field); field = '';
    } else if (!quoted && (c === '\r' || c === '\n')) {
      if (c === '\r' && raw[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some(value => value !== '')) result.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some(value => value !== '')) result.push(row);
  if (quoted) throw new Error('Invalid unclosed CSV quote in workbook');
  return result;
}
function col(index: number): string {
  let i = index + 1, out = '';
  while (i > 0) { i--; out = String.fromCharCode(65 + (i % 26)) + out; i = Math.floor(i / 26); }
  return out;
}
function worksheetXml(rows: string[][], editorial=false, title='', cached: Record<string,number> = {}): string {
  if (!rows.length || rows.length > 500 || rows[0].length > 40) throw new Error('Invalid worksheet dimensions');
  const lastCol = col(Math.max(...rows.map(row => row.length)) - 1);
  const cols = Math.max(...rows.map(row => row.length));
  const data = rows.map((row, ri) => {
    const cells = row.map((v, ci) => {
      if (!v && !editorial) return '';
      const r = col(ci) + (ri + 1);
      const style = ri === 0 ? 1 : v[0] === '=' ? 3 : editorial && title === 'Scenario' && ci === 1 && ri >= 1 && ri <= 5 ? 2 : ri === 1 && /DEMO/.test(row[0] || '') ? 2 : editorial && (!v || title === 'Checklist' && ci === 1 && ri <= 4) ? 2 : 0;
      if (ri > 0 && v.startsWith('=')) return '<c r="' + r + '" s="' + style + '"><f>' + xml(v.slice(1)) + '</f>' + (Number.isFinite(cached[r]) ? '<v>' + cached[r] + '</v>' : '') + '</c>';
      if (ri > 0 && /^-?(?:\d+|\d*\.\d+)$/.test(v)) return '<c r="' + r + '" s="' + style + '"><v>' + v + '</v></c>';
      return '<c r="' + r + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + xml(v) + '</t></is></c>';
    }).join('');
    return '<row r="' + (ri + 1) + '" ht="' + (ri === 0 ? '38' : editorial ? String(Math.min(120,Math.max(30,Math.ceil(Math.max(...row.map(v=>v.length))/52)*17))) : '29') + '" customHeight="1">' + cells + '</row>';
  }).join('');
  return xmlHead + '<worksheet xmlns="' + ns + '"><dimension ref="A1:' + lastCol + rows.length + '"/>'
    + '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
    + '<sheetFormatPr defaultRowHeight="22"/>'
    + '<cols>' + Array.from({ length: cols }, (_v, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (editorial ? (i === 0 ? 35 : title === 'Start Here' || title === 'Prompts' ? (i===1?75:40) : title === 'Scenario' ? (i===1?20:65) : i===2?48:28) : i === 0 ? 30 : 23) + '" customWidth="1"/>').join('') + '</cols>'
    + '<sheetData>' + data + '</sheetData><autoFilter ref="A1:' + lastCol + rows.length + '"/>'
    + (editorial && title==='Checklist' ? '<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="B2:B5"><formula1>"Not started,In progress,Done"</formula1></dataValidation></dataValidations>' : '') + '</worksheet>';
}

const styles = xmlHead + '<styleSheet xmlns="' + ns + '">'
  + '<fonts count="2"><font><sz val="11"/><color rgb="FF1D2D47"/><name val="Aptos"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Aptos"/></font></fonts>'
  + '<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
  + '<fill><patternFill patternType="solid"><fgColor rgb="FF223F70"/><bgColor indexed="64"/></patternFill></fill>'
  + '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF4D7"/><bgColor indexed="64"/></patternFill></fill>'
  + '<fill><patternFill patternType="solid"><fgColor rgb="FFE9F5EE"/><bgColor indexed="64"/></patternFill></fill></fills>'
  + '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
  + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  + '<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>'
  + '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>'
  + '<xf numFmtId="0" fontId="0" fillId="3" borderId="0" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>'
  + '<xf numFmtId="0" fontId="0" fillId="4" borderId="0" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>'
  + '</cellXfs></styleSheet>';

const preferredSheetNames: Record<string, string> = {
  'margin-model.csv': 'Margin Model',
  'provider-scorecard.csv': 'Supplier Scorecard',
  'launch-operations.csv': '30-Day Launch',
};
export function buildToolkitWorkbook(sheets: Readonly<Record<string, string>>, options: {editorial?:boolean; cachedValues?:Record<string,Record<string,number>>} = {}): Buffer {
  const files = Object.entries(sheets).filter(([name]) => name.endsWith('.csv'));
  if (!files.length || files.length > 40) throw new Error('Invalid workbook size');
  const names = new Set<string>();
  const titles = files.map(([filename]) => {
    let title = preferredSheetNames[filename] || filename.replace(/^\d\d-/, '').replace(/\.csv$/, '').replace(/-/g, ' ');
    title = title.slice(0, 31);
    if (names.has(title)) throw new Error('Duplicate sheet label');
    names.add(title);
    return title;
  });
  const archives: Record<string, string> = {};
  const sheetTypes = files.map((_v, i) =>
    '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('');
  archives['[Content_Types].xml'] = xmlHead
    + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    + '<Default Extension="xml" ContentType="application/xml"/>'
    + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    + sheetTypes + '</Types>';
  archives['_rels/.rels'] = xmlHead + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
    + '</Relationships>';
  archives['xl/workbook.xml'] = xmlHead + '<workbook xmlns="' + ns + '" xmlns:r="' + relNs + '"><bookViews><workbookView/></bookViews><sheets>'
    + titles.map((title, i) => '<sheet name="' + xml(title) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('')
    + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1" forceFullCalc="1"/></workbook>';
  archives['xl/_rels/workbook.xml.rels'] = xmlHead + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + files.map((_f, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + relNs + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('')
    + '<Relationship Id="rId' + (files.length + 1) + '" Type="' + relNs + '/styles" Target="styles.xml"/>'
    + '</Relationships>';
  archives['xl/styles.xml'] = options.editorial ? styles.replace('FF223F70','FF285C45').replace('FF1D2D47','FF272B25').replace('<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>\n','<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>\n').replace('<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>','<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>') : styles;
  files.forEach(([filename, content], i) => {
    if (!/^[a-zA-Z0-9_.-]+\.csv$/.test(filename)) throw new Error('Unexpected premium sheet name');
    archives['xl/worksheets/sheet' + (i + 1) + '.xml'] = worksheetXml(parseCsv(content), options.editorial===true, titles[i], options.cachedValues?.[titles[i]]);
  });
  return createZipArchive(archives);
}
