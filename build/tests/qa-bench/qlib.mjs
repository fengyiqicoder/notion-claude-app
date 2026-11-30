import {open,sleep} from '../alt-notion/tests/lib.mjs';
export {open,sleep};
export const O='$SCRATCH/qa-bench-notion/';
export async function pop(page){return page.evaluate(()=>{const ps=[...document.querySelectorAll('.pop')];return ps.map(p=>[...p.querySelectorAll('[role=menuitem],button,.mi,.sec,h4,.hd,label,input')].length? p.innerText.replace(/\n+/g,' | '):p.innerText).join('\n>>> ')})}
export async function clickT(page,sel,text,opt={}){const el=page.locator(sel,{hasText:text}).filter({visible:true}).first();const b=await el.boundingBox();if(!b)throw new Error('no '+sel+' '+text);await page.mouse.click(b.x+b.width/2,b.y+b.height/2,opt);await sleep(250)}
export async function clickS(page,sel,opt={}){const el=page.locator(sel).filter({visible:true}).first();const b=await el.boundingBox();if(!b)throw new Error('no '+sel);await page.mouse.click(b.x+b.width/2,b.y+b.height/2,opt);await sleep(250)}
export async function hover(page,sel){const el=page.locator(sel).filter({visible:true}).first();const b=await el.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await sleep(200)}
export async function clickX(page,text,within='body'){const el=page.locator(within).getByText(text,{exact:true}).filter({visible:true}).first();const b=await el.boundingBox();if(!b)throw new Error('no text '+text);await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await sleep(250)}
export async function mi(page,text){const el=page.locator('.pop [role=menuitem]').filter({hasText:text}).filter({visible:true}).last();const b=await el.boundingBox();if(!b)throw new Error('no mi '+text);await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await sleep(250)}
export const WININIT=()=>{Object.defineProperty(navigator,'platform',{get:()=>'Win32'});Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130'})};
export function plat(){const win=process.argv.includes('win');return {win,M:win?'Control':'Meta',init:win?WININIT:undefined}}
