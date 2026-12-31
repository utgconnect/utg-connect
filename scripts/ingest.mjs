import fs from 'fs';
const text = fs.readFileSync('bvsc.txt','utf8').replace(/\s+/g,' ');
const words = text.split(' ');
let chunks=[];
for(let i=0;i<words.length;i+=700){
  chunks.push(words.slice(i,i+800).join(' '));
}
console.log('Chunks:',chunks.length);

for(let i=0;i<chunks.length;i++){
  const e = await fetch('https://api.openai.com/v1/embeddings',{
    method:'POST',
    headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.OPENAI_API_KEY}`},
    body:JSON.stringify({model:'text-embedding-3-small',input:chunks[i]})
  }).then(r=>r.json());
  if(!e.data){console.log(e);process.exit(1)}
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/document_chunks`,{
    method:'POST',
    headers:{'Content-Type':'application/json',apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`},
    body:JSON.stringify({school:'SAES',programme:'BVSc Veterinary Science',source_file:'BVSc Curriculum',section:'chunk '+(i+1),content:chunks[i],embedding:e.data[0].embedding})
  });
  console.log(i+1,res.status);
}
