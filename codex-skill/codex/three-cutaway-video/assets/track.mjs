// Interpolating each physical channel on a non-uniform time grid with monotone tangents
// keeps C1 motion across keyframes without hitting a stop at every key.
export function track(rows) {
 const slope=(i,c)=>(rows[i+1][c]-rows[i][c])/(rows[i+1][0]-rows[i][0])
 const tangents=rows.map((r,i)=>r.map((_,c)=>{
   if(!i||i===rows.length-1)return 0
   const a=slope(i-1,c),b=slope(i,c)
   return a*b<=0?0:2*a*b/(a+b)
 }))
 return t=>{
   let i=0
   while(i<rows.length-2&&rows[i+1][0]<t)i++
   const a=rows[i],b=rows[i+1],h=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/h))
   return a.map((v,c)=>v+(b[c]-v)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*tangents[i][c]-u*tangents[i+1][c])).slice(1)
 }
}
export const ease=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
