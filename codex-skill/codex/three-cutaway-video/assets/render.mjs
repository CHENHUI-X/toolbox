// Copy next to the project's index.html. The app provides an awaitable
// window.seekTo(seconds), and one canvas with every visible layer composited.
import {createServer} from 'vite'
import {chromium} from 'playwright'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {existsSync} from 'node:fs'
import {resolve,extname} from 'node:path'

const [audio,out,w='1080',fps='60',seconds,samples='1']=process.argv.slice(2)
if(!audio||!out||!existsSync(audio)||existsSync(out)||extname(out)!=='.mp4')
  throw Error('Pass an existing audio file and an unused .mp4 path, then optional width fps seconds samples')
const duration=+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',resolve(audio)])
const width=+w,height=Math.round(width*16/9),rate=+fps,total=seconds?+seconds:duration
if(!(Number.isInteger(width)&&width>=90&&width%2===0&&height%2===0&&Number.isFinite(total)&&total>0&&rate>=1&&rate<=120&&['1','2'].includes(samples)))throw Error('Invalid dimensions, fps, duration or samples')
if(total+.001<duration)throw Error('Voice longer than requested duration. Revise the script or timing first.')
const count=Math.ceil(total*rate-1e-6)
const server=await createServer({server:{host:'127.0.0.1',port:5188},logLevel:'error'})
let browser,encoder,done
try{
 await server.listen()
 browser=await chromium.launch({args:['--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
 const page=await browser.newPage({viewport:{width,height}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,600))})
 await page.goto(server.resolvedUrls.local[0]+'?size='+width+'&render=1')
 await page.waitForFunction(()=>typeof window.seekTo==='function',null,{timeout:20000})
 await page.evaluate(async()=>{await document.fonts.ready;await window.renderReady})
 async function get(t){
  const uri=await page.evaluate(async({t,rate,samples,width,height})=>{
    const src=document.querySelector('canvas[data-output]')||document.querySelector('canvas')
    if(!src||src.width!==width||src.height!==height)throw Error('Check output canvas pixel dimensions')
    const dst=window.frameMix??=document.createElement('canvas')
    dst.width=width;dst.height=height
    const ctx=dst.getContext('2d')
    const offsets=samples==='2'?[-.15,.15]:[0]
    for(const [j,offset] of offsets.entries()){
      await window.seekTo(Math.max(0,t+offset/rate))
      ctx.globalAlpha=1/(j+1)
      ctx.drawImage(src,0,0)
    }
    return dst.toDataURL('image/jpeg',.984).split(',')[1]
  },{t,rate,samples,width,height})
  if(errors.length)throw Error(errors.join('\n'))
  return Buffer.from(uri,'base64')
 }
 const a=await get(total*.35)
 await get(total*.78)
 if(!(await get(total*.35)).equals(a))throw Error('A→B→A changed pixels. Check incremental motion, fonts and asynchronous textures.')
 encoder=spawn('ffmpeg',['-v','error','-n','-f','image2pipe','-framerate',fps,'-vcodec','mjpeg','-i','pipe:0','-i',resolve(audio),
  '-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',
  '-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
  '-c:a','aac','-b:a','192k','-af','apad=whole_dur='+count/rate,'-movflags','+faststart',resolve(out)],{stdio:['pipe','inherit','inherit']})
 done=once(encoder,'close')
 let pipeError
 encoder.stdin.on('error',e=>{pipeError=e})
 for(let i=0;i<count;i++){
  const buf=await get(i/rate)
  if(pipeError||encoder.stdin.destroyed)throw pipeError||Error('Encoder closed')
  if(!encoder.stdin.write(buf))await once(encoder.stdin,'drain')
  if(!(i%Math.round(rate)))console.log(i,'/',count)
 }
 encoder.stdin.end()
 if((await done)[0])throw Error('Encoder failed')
}finally{
 if(encoder&&encoder.exitCode===null)encoder.kill()
 await browser?.close()
 await server.close()
}
