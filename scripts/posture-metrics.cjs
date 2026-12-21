// Reuse the actual app/window resolver when preparing a static review.
// A detail may not reserve the same leading rail as its parent.
const {resolve}=require('../layout-rules');
function metrics(profiles){
  const out={};
  for(const c of profiles){
    for(const rotated of [false,true])for(const detail of [false,true]){
      const L=resolve({...c,basis:'engineering',safe:true,detail,...(rotated?{width:c.height,height:c.width}:{})});
      const {systemInsets:i,contentBounds:r}=L;
      const key=c.id+(rotated?'R':'')+'/'+r.width;
      const row={
        window:[L.w,L.h],insets:[i.top,i.right,i.bottom,i.left],
        bounds:[r.x,r.y,r.width,r.height], platform:L.platform.join(' / '),
        margin:L.margin,gap:L.gap,columns:L.columns,column:Math.round(L.column*10)/10,
        bar:L.rail?'左侧导航 '+L.rail:L.axisWidth?'右侧工具区 '+L.axisWidth:'',
      };
      if(out[key] && JSON.stringify(row)!==JSON.stringify(out[key]))throw Error('Ambiguous geometry '+key);
      out[key]=row;
    }
  }
  return out;
}
if(require.main===module)process.stdout.write(JSON.stringify(metrics(JSON.parse(require('node:fs').readFileSync(0,'utf8')))));
module.exports=metrics;
