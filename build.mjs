// posts/ 의 글을 모아 dist/index.html 을 만듭니다. 설치할 것 없음: node build.mjs
import fs from 'node:fs';
const SEC={머리:'head',가슴:'chest',생식기:'genitals',head:'head',chest:'chest',genitals:'genitals'};
const KEY={제목:'title',영역:'section',발행인:'author',발행일:'date',링크:'link'};
const posts=fs.readdirSync('posts').filter(f=>f.endsWith('.md')).map(f=>{
  const m=fs.readFileSync('posts/'+f,'utf8').replace(/^\uFEFF/,'').replace(/\r/g,'').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if(!m)throw Error(`${f}: 맨 위에 --- 로 감싼 정보가 필요합니다`);
  const p={id:'p-'+f.slice(0,-3),body:m[2].trim()};
  for(const l of m[1].split('\n')){const i=l.indexOf(':');if(i>0&&KEY[l.slice(0,i).trim()])p[KEY[l.slice(0,i).trim()]]=l.slice(i+1).trim()}
  if(!/^p-[a-z0-9-]+$/i.test(p.id))throw Error(`${f}: 파일 이름은 영문, 숫자, - 만 씁니다`);
  for(const [k,v] of Object.entries(KEY))if(['title','section','author','date'].includes(v)&&!p[v]&&!(v==='title'&&/youtu/.test(p.link||'')))throw Error(`${f}: "${k}"이 비어 있습니다`);
  if(!SEC[p.section])throw Error(`${f}: 영역은 머리, 가슴, 생식기 중 하나입니다`);
  if(!/^\d{4}-\d\d-\d\d$/.test(p.date))throw Error(`${f}: 발행일은 2026-12-29 처럼 씁니다`);
  p.section=SEC[p.section];return p;
}).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
const changes=fs.readFileSync('changes.txt','utf8').split('\n').filter(x=>x.trim()).map(l=>[l.slice(0,10),l.slice(10).trim()]);
fs.mkdirSync('dist',{recursive:true});
if(fs.existsSync('files'))fs.cpSync('files','dist/files',{recursive:true});
const data=JSON.stringify({posts,changes}).replace(/</g,'\\u003c');
fs.writeFileSync('dist/index.html',fs.readFileSync('index.html','utf8').replace('/*DATA*/',()=>data));
console.log(`글 ${posts.length}편`);
