import {getStore} from '@netlify/blobs';
const J=(o,c=200)=>new Response(JSON.stringify(o),{status:c,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export default async(req)=>{
  const a=new URL(req.url).searchParams.get('a'),s=getStore('vidpress');
  if(a==='sitemap'){
    const cfg=await s.get('cfg',{type:'json'})||{},posts=await s.get('posts',{type:'json'})||[];
    const b=(cfg.siteUrl||'https://your-site.netlify.app').replace(/\/$/,'');
    const u=['',...['about','contact','privacy','terms'].map(p=>'#/p/'+p),...posts.map(p=>'#/post/'+p.slug)];
    return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+u.map(p=>`<url><loc>${b}/${p}</loc></url>`).join('\n')+'\n</urlset>',{headers:{'Content-Type':'application/xml'}});
  }
  if(a==='posts'&&req.method==='GET')return J({posts:await s.get('posts',{type:'json'}),cfg:await s.get('cfg',{type:'json'})});
  const b=await req.json().catch(()=>({}));
  if(!process.env.ADMIN_PASSWORD||b.pass!==process.env.ADMIN_PASSWORD)return J({error:'Wrong password, or ADMIN_PASSWORD is not set in Netlify.'},401);
  if(a==='yt'){
    const k=process.env.YOUTUBE_API_KEY;
    if(!k)return J({error:'YOUTUBE_API_KEY is not set in Netlify.'},500);
    const q=String(b.q||'train').trim(),max=[1,5,10,20,50].includes(+b.max)?+b.max:10,ch=/^UC[\w-]{22}$/.test(q);
    const j=await (await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=${max}&key=${k}&`+(ch?`channelId=${q}&order=date`:`q=${encodeURIComponent(q)}`))).json();
    return j.error?J({error:j.error.message},400):J({items:j.items||[]});
  }
  if(a==='posts'){if(b.posts)await s.setJSON('posts',b.posts);if(b.cfg)await s.setJSON('cfg',b.cfg);return J({ok:1})}
  return J({error:'Unknown request'},404);
};
