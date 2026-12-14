// 네트워크가 없는 교실용 최소 Open XML 통합 문서 처리
const enc=new TextEncoder(),dec=new TextDecoder()
function zip(files){
 const blocks=[],entries=[]
 let offset=0
 for(const [name,xml] of Object.entries(files)){
   const path=enc.encode(name),data=enc.encode(xml)
   let crc=-1
   for(const v of data){crc^=v;for(let k=0;k<8;k++)crc=crc>>>1^(crc&1?0xedb88320:0)}
   const header=new Uint8Array(30+path.length),h=new DataView(header.buffer)
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true)
   h.setUint32(14,~crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,path.length,true);header.set(path,30)
   blocks.push(header,data)
   const entry=new Uint8Array(46+path.length),e=new DataView(entry.buffer)
   e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);entry.set(header.slice(4,30),6);e.setUint32(42,offset,true);entry.set(path,46)
   entries.push(entry);offset+=header.length+data.length
 }
 const tail=new Uint8Array(22),t=new DataView(tail.buffer)
 t.setUint32(0,0x06054b50,true);t.setUint16(8,entries.length,true);t.setUint16(10,entries.length,true)
 t.setUint32(12,entries.reduce((n,e)=>n+e.length,0),true);t.setUint32(16,offset,true)
 return new Blob([...blocks,...entries,tail])
}
const text=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ns='http://schemas.openxmlformats.org/',main=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships'
const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const relations=items=>xml+`<Relationships xmlns="${ns}package/2006/relationships">${items.map(([type,path],i)=>`<Relationship Id="rId${i+1}" Type="${rel}/${type}" Target="${path}"/>`).join('')}</Relationships>`
export function writeBook(sheets){
 const names=Object.keys(sheets),files={},type='application/vnd.openxmlformats-officedocument.spreadsheetml.'
 files['[Content_Types].xml']=xml+`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}sheet.main+xml"/>${names.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${type}worksheet+xml"/>`).join('')}</Types>`
 files['_rels/.rels']=relations([['officeDocument','xl/workbook.xml']])
 files['xl/workbook.xml']=xml+`<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${names.map((n,i)=>`<sheet name="${text(n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`
 files['xl/_rels/workbook.xml.rels']=relations(names.map((_,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml']))
 names.forEach((n,i)=>{
   files['xl/worksheets/sheet'+(i+1)+'.xml']=xml+`<worksheet xmlns="${main}"><cols><col min="1" max="20" width="21" customWidth="1"/></cols><sheetData>${sheets[n].map((r,j)=>`<row r="${j+1}">${r.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+text(v)+'</t></is></c>').join('')}</row>`).join('')}</sheetData></worksheet>`
 })
 return zip(files)
}
export async function readBook(buffer){
 const data=new DataView(buffer),u16=i=>data.getUint16(i,true),u32=i=>data.getUint32(i,true)
 let pos=buffer.byteLength-22
 while(pos>0&&u32(pos)!==0x06054b50)pos--
 if(!pos)throw Error('xlsx 파일을 확인하세요.')
 const files={},n=u16(pos+10)
 pos=u32(pos+16)
 for(let i=0;i<n;i++){
   const name=dec.decode(buffer.slice(pos+46,pos+46+u16(pos+28)))
   if(/^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(name)){
     const header=u32(pos+42),start=header+30+u16(header+26)+u16(header+28)
     const raw=buffer.slice(start,start+u32(pos+20))
     if(u32(pos+24)>20000000)throw Error('시트가 너무 커요.')
     const bytes=u16(pos+10)?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():raw
     files[name]=new DOMParser().parseFromString(dec.decode(bytes),'application/xml')
   }
   pos+=46+u16(pos+28)+u16(pos+30)+u16(pos+32)
 }
 const strings=Array.from(files['xl/sharedStrings.xml']?.querySelectorAll('si')||[],s=>s.textContent)
 const sheet=files['xl/worksheets/sheet1.xml']||Object.values(files).find(f=>f.querySelector('sheetData'))
 if(!sheet)throw Error('워크시트를 찾지 못했어요.')
 return Array.from(sheet.querySelectorAll('row'),row=>{
   const r=[]
   for(const cell of row.querySelectorAll('c')){
     const ref=cell.getAttribute('r')?.match(/[A-Z]+/)?.[0]
     const j=ref?[...ref].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1:r.length
     r[j]=cell.getAttribute('t')==='s'?strings[+cell.textContent]:cell.textContent
   }
   return Array.from(r,v=>v??'')
 })
}