// posts/ 의 글을 모아 dist/index.html 을 만듭니다. 설치할 것 없음: node build.mjs
import fs from 'node:fs';
const SEC={머리:'head',가슴:'chest',생식기:'genitals',head:'head',chest:'chest',genitals:'genitals'};
const KEY={제목:'title',영역:'section',발행인:'author',발행일:'date',링크:'link',구간:'clip',태그:'tags'};
const posts=fs.readdirSync('posts').filter(f=>f.endsWith('.md')).map(f=>{
  const m=fs.readFileSync('posts/'+f,'utf8').replace(/^\uFEFF/,'').replace(/\r/g,'').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if(!m)throw Error(`${f}: 맨 위에 --- 로 감싼 정보가 필요합니다`);
  const p={id:'p-'+f.slice(0,-3),body:m[2].trim()};
  for(const l of m[1].split('\n')){const i=l.indexOf(':');if(i>0&&KEY[l.slice(0,i).trim()])p[KEY[l.slice(0,i).trim()]]=l.slice(i+1).trim()}
  if(!/^p-[a-z0-9-]+$/i.test(p.id))throw Error(`${f}: 파일 이름은 영문, 숫자, - 만 씁니다`);
  for(const [k,v] of Object.entries(KEY))if(['title','section','author','date'].includes(v)&&!p[v]&&!(v==='title'&&/youtu/.test(p.link||'')))throw Error(`${f}: "${k}"이 비어 있습니다`);
  p.sections=p.section.split(/\s*,\s*/).map(s=>SEC[s]);delete p.section;
  if(p.sections.includes(undefined))throw Error(`${f}: 영역은 머리, 가슴, 생식기입니다. 여럿이면 쉼표로 나눕니다`);
  if(p.clip&&!/^\d+:\d\d-\d+:\d\d$/.test(p.clip))throw Error(`${f}: 구간은 2:10-2:15 처럼 씁니다`);
  if(!/^\d{4}-\d\d-\d\d$/.test(p.date))throw Error(`${f}: 발행일은 2026-12-29 처럼 씁니다`);
return p;
}).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
const recipe=fs.readFileSync('recipe.md','utf8').trim();
const issue=fs.readFileSync('issues.txt','utf8').trim().split('\n')[0].match(/^(\d{4}-\d\d-\d\d) +(.+?)\s*$/)?.slice(1);
if(!issue)throw Error('issues.txt: 맨 윗줄은 "2026-12-29 무등산"처럼 씁니다');
fs.mkdirSync('dist',{recursive:true});
if(fs.existsSync('files'))fs.cpSync('files','dist/files',{recursive:true});
// 게시물 목록은 posts.txt로 따로 남김. 본문은 네 칸 들여 씀. 소개 페이지에는 주소만 적음
const KO={head:'머리',chest:'가슴',genitals:'생식기'};
fs.writeFileSync('dist/posts.txt',posts.map(p=>[p.date,p.author,p.sections.map(s=>KO[s]).join(', '),p.title,p.link,p.clip,p.tags&&'태그: '+p.tags].filter(Boolean).join(' / ')+(p.body?'\n'+p.body.replace(/^/gm,'    '):'')).join('\n')+'\n');
const data=JSON.stringify({posts,recipe,issue}).replace(/</g,'\\u003c');
fs.writeFileSync('dist/index.html',fs.readFileSync('index.html','utf8').replace('/*DATA*/',()=>data));
console.log(`글 ${posts.length}편`);
