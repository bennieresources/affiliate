import { createZipArchive } from './toolkitZip.ts';

const xml = (v: string) => v.replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c] || c));
const xmlHead = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

export function parseCsv(data: string): string[][] {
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
function worksheetXml(rows: string[][], editorial=false, title='', cached: Record<string,number> = {}, commercial=false, chart=false): string {
  if (!rows.length || rows.length > 500 || rows[0].length > 40) throw new Error('Invalid worksheet dimensions');
  const lastCol = col(Math.max(...rows.map(row => row.length)) - 1);
  const cols = Math.max(...rows.map(row => row.length));
  const isDashboard=commercial&&title.endsWith('dashboard');
  const data = rows.map((row, ri) => {
    const cells = row.map((v, ci) => {
      if (!v && !editorial) return '';
      const r = col(ci) + (ri + 1);
      const basicStyle = ri === 0 ? 1 : v[0] === '=' ? 3 : editorial && title === 'Scenario' && ci === 1 && ri >= 1 && ri <= 5 ? 2 : ri === 1 && /DEMO/.test(row[0] || '') ? 2 : editorial && (!v || title === 'Checklist' && ci === 1 && ri <= 4) ? 2 : 0;
      const header=(rows[0][ci]||'').toLowerCase();const numeric=/^-?(?:\d+|\d*\.\d+)$/.test(v);const percent=/(decimal|%)/.test(header);const money=/usd|revenue|receipts|contribution|cost|royalty|spend|price|budget|fee|refund|overhead|cash|cpa|quote|advertising/.test(header)&&!percent&&!/decision|source|evidence|status|note|date|per copy|rate/.test(header);const label=(row[0]||'').toLowerCase();const dashboardStyle=ci===0?8:ci===1?(/margin$|ctr$|rate$/.test(label)?10:/skus|units|orders$|checks|impressions|clicks|scenarios|candidates/.test(label)?11:/gate$/.test(label)?12:9):ci===3?13:0;const style=isDashboard&&ri>0?dashboardStyle:!commercial||ri===0?basicStyle:v.startsWith('=')?(percent?7:money?6:3):numeric||!v?(percent?5:money?4:2):0;
      if (ri > 0 && v.startsWith('=')) return '<c r="' + r + '" s="' + style + '"><f>' + xml(v.slice(1)) + '</f>' + (Number.isFinite(cached[r]) ? '<v>' + cached[r] + '</v>' : '') + '</c>';
      if (ri > 0 && /^-?(?:\d+|\d*\.\d+)$/.test(v)) return '<c r="' + r + '" s="' + style + '"><v>' + v + '</v></c>';
      return '<c r="' + r + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + xml(v) + '</t></is></c>';
    }).join('');
    return '<row r="' + (ri + 1) + '" ht="' + (ri === 0 ? '38' : isDashboard?'44':editorial ? String(Math.min(120,Math.max(30,Math.ceil(Math.max(...row.map(v=>v.startsWith('=')?12:v.length))/52)*17))) : '29') + '" customHeight="1">' + cells + '</row>';
  }).join('');
  return xmlHead + '<worksheet xmlns="' + ns + '" xmlns:r="'+relNs+'"><dimension ref="A1:' + lastCol + rows.length + '"/>'
    + '<sheetViews><sheetView workbookViewId="0"'+(commercial?' showGridLines="0"':'')+'><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
    + '<sheetFormatPr defaultRowHeight="22"/>'
    + '<cols>' + Array.from({ length: cols }, (_v, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (isDashboard?[35,21,53,22][i]||22:commercial ? (i===0?32:/source|evidence|decision|action|note|interpretation|url|question/i.test(rows[0][i]||'')?38:19) : editorial ? (i === 0 ? 35 : title === 'Start Here' || title === 'Prompts' ? (i===1?75:40) : title === 'Scenario' ? (i===1?20:65) : i===2?48:28) : i === 0 ? 30 : 23) + '" customWidth="1"/>').join('') + '</cols>'
    + '<sheetData>' + data + '</sheetData>'+(isDashboard?'':'<autoFilter ref="A1:' + lastCol + rows.length + '"/>')
    + (commercial?commercialValidation(rows,lastCol):'')
    + (!commercial && editorial && title==='Checklist' ? '<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="B2:B5"><formula1>"Not started,In progress,Done"</formula1></dataValidation></dataValidations>' : '') + (chart?'<drawing r:id="rId1"/>':'') + '</worksheet>';
}

function commercialValidation(rows:string[][],lastCol:string){
 const ranges=rows[0].map((h,i)=>({h:h.toLowerCase(),i})).filter(x=>x.h==='status'||x.h==='review status'||x.h==='pass / fail');
 if(!ranges.length)return '';
 return '<dataValidations count="'+ranges.length+'">'+ranges.map(({i})=>'<dataValidation type="list" allowBlank="1" showErrorMessage="1" errorStyle="warning" sqref="'+col(i)+'2:'+col(i)+rows.length+'"><formula1>"Not started,In progress,Done,Pass,Fail,Hold,Review,Reconciled,Investigate"</formula1></dataValidation>').join('')+'</dataValidations>';
}
function commercialChart(title:string,category:string,columns:string[],length:number,rows:string[][]){
 const ref=(c:string)=>"'"+title+"'!$"+c+"$2:$"+c+"$"+length;
 const label=(c:string)=>rows[0]?.[c.charCodeAt(0)-65]||c;const cats=rows.slice(1,length).map((r,i)=>'<c:pt idx="'+i+'"><c:v>'+xml(r[0]||'')+'</c:v></c:pt>').join('');const series=columns.map((c,i)=>'<c:ser><c:idx val="'+i+'"/><c:order val="'+i+'"/><c:tx><c:v>'+xml(label(c))+'</c:v></c:tx><c:spPr><a:solidFill><a:srgbClr val="'+(i===0?'285C45':'A8BCA9')+'"/></a:solidFill></c:spPr><c:cat><c:strRef><c:f>'+xml(ref(category))+'</c:f><c:strCache><c:ptCount val="'+(length-1)+'"/>'+cats+'</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>'+xml(ref(c))+'</c:f></c:numRef></c:val></c:ser>').join('');
 return xmlHead+'<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><c:chart><c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>'+xml(title==='pin campaign ledger'?'First 12 campaigns / receipts and contribution':'Monthly receipts and contribution')+'</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/>'+series+'<c:axId val="101"/><c:axId val="102"/></c:barChart><c:catAx><c:axId val="101"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:axPos val="b"/><c:crossAx val="102"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/></c:catAx><c:valAx><c:axId val="102"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:axPos val="l"/><c:majorGridlines/><c:crossAx val="101"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx></c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>';
}
function commercialDrawing(){
 return xmlHead+'<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:twoCellAnchor><xdr:from><xdr:col>10</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>1</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>19</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>16</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="1" name="Commercial chart"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="'+relNs+'" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>';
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
export function buildToolkitWorkbook(sheets: Readonly<Record<string, string>>, options: {editorial?:boolean; commercial?:boolean; cachedValues?:Record<string,Record<string,number>>} = {}): Buffer {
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
  const charts=titles.map((title,i)=>({title,i})).filter(x=>options.commercial===true&&/^(pod cash plan|book monthly ledger|offer monthly ledger|qa launch cash|pin campaign ledger)$/.test(x.title));
  const archives: Record<string, string> = {};
  const sheetTypes = files.map((_v, i) =>
    '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('');
  archives['[Content_Types].xml'] = xmlHead
    + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    + '<Default Extension="xml" ContentType="application/xml"/>'
    + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    + sheetTypes + charts.map(({i})=>'<Override PartName="/xl/charts/chart'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/><Override PartName="/xl/drawings/drawing'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>').join('') + '</Types>';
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
  if(options.commercial){archives['xl/styles.xml']=archives['xl/styles.xml'].replace('<fonts count="2">','<fonts count="4">').replace('</fonts>','<font><b/><sz val="11"/><color rgb="FF285C45"/><name val="Aptos"/></font><font><b/><sz val="15"/><color rgb="FF285C45"/><name val="Aptos"/></font></fonts>').replace('<cellXfs count="4">','<cellXfs count="14">').replace('</cellXfs>',[
 '<xf numFmtId="4" fontId="0" fillId="3" borderId="0" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>',
 '<xf numFmtId="10" fontId="0" fillId="3" borderId="0" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>',
 '<xf numFmtId="4" fontId="0" fillId="4" borderId="0" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>',
 '<xf numFmtId="10" fontId="0" fillId="4" borderId="0" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>',
 '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>',
 ...[4,10,1,0].map(n=>'<xf numFmtId="'+n+'" fontId="3" fillId="4" borderId="0" applyFont="1" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" wrapText="1" vertical="center"/></xf>'),
 '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>'
 ].join('')+'</cellXfs>');}
  files.forEach(([filename, content], i) => {
    if (!/^[a-zA-Z0-9_.-]+\.csv$/.test(filename)) throw new Error('Unexpected premium sheet name');
    archives['xl/worksheets/sheet' + (i + 1) + '.xml'] = worksheetXml(parseCsv(content), options.editorial===true, titles[i], options.cachedValues?.[titles[i]],options.commercial===true,charts.some(c=>c.i===i));
  });
  for(const {i,title} of charts){const n=i+1;
    const relationship=(type:string,target:string)=>xmlHead+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+relNs+'/'+type+'" Target="'+target+'"/></Relationships>';
    archives['xl/worksheets/_rels/sheet'+n+'.xml.rels']=relationship('drawing','../drawings/drawing'+n+'.xml');
    archives['xl/drawings/drawing'+n+'.xml']=commercialDrawing();
    archives['xl/drawings/_rels/drawing'+n+'.xml.rels']=relationship('chart','../charts/chart'+n+'.xml');
    archives['xl/charts/chart'+n+'.xml']=commercialChart(title,'A',title==='pin campaign ledger'?['E','I']:['B','G'],13,parseCsv(files[i][1]));
  }
  return createZipArchive(archives);
}
