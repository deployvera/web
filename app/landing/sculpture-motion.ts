const clamp = (n:number,lo=0,hi=1) => Math.max(lo,Math.min(hi,n));
// [progress, x, y, yaw, scale] per chapter; Veyra alternates sides opposite the copy.
const poses = [
 [0,2.35,-.04,.08,1], [.25,-2.35,.18,-.24,1.02],
 [.5,2.35,-.22,.30,.95], [.75,-2.35,.28,-.20,1.06], [1,2.35,.02,.12,1],
];
const smooth = (m:number) => m*m*(3-2*m);
/** Route between chapters: hold briefly at each stop, then swoop (dip, lean, come toward camera). */
function route(progress:number) {
 const p=clamp(Number.isFinite(progress)?progress:0);
 const index=Math.min(poses.length-2,Math.max(0,poses.findIndex((_,i)=>i<poses.length-1&&p<=poses[i+1][0])));
 const a=poses[index],b=poses[index+1];
 const raw=clamp((p-a[0])/(b[0]-a[0]));
 const mix=smooth(clamp((raw-.1)/.8));          // dwell at both ends, fly in the middle
 const arc=Math.sin(mix*Math.PI);                // 0 at stops, 1 mid-flight
 const dir=Math.sign(b[1]-a[1]);
 const value=(i:number)=>a[i]+(b[i]-a[i])*mix;
 return {
  x:value(1),
  y:value(2)-arc*.95,                            // dive, then glide back up
  yaw:value(3)-dir*arc*.22,                      // nose into the turn
  scale:value(4)+arc*.12,                        // swell toward the camera
  moving:arc,
 };
}
/** Bounded, deterministic poses for our illustrated relief; no full-turn/cardboard flip. */
export function sculptureMotion(progress:number,time:number) {
 const p=clamp(Number.isFinite(progress)?progress:0);const t=Number.isFinite(time)?time:0;
 const r=route(p);const e=.004;
 const ahead=route(Math.min(1,p+e)),behind=route(Math.max(0,p-e));
 const span=Math.max(e,Math.min(1,p+e)-Math.max(0,p-e));
 const vx=(ahead.x-behind.x)/span,vy=(ahead.y-behind.y)/span; // path velocity per unit progress
 const wander=r.moving; // figure-8 hover that fades in while cruising
 return {
  x:r.x+Math.sin(t*.5)*.1+Math.sin(t*.9)*.05*(1-wander),
  y:r.y+Math.sin(t*.65)*.075+Math.sin(t*1.3)*.035,
  yaw:r.yaw+Math.sin(t*.38)*.08,
  scale:r.scale+Math.sin(t*.7)*.01,
  wing:.26+Math.sin(t*(1.7+r.moving*2.2))*(.22+r.moving*.16)+Math.sin(p*Math.PI*4)*.10,
  bank:clamp(-vx*.012,-.28,.28)+Math.sin(p*Math.PI*3)*.03, // lean into sideways travel
  pitch:clamp(vy*.035,-.2,.2)+Math.sin(t*1.1)*.012,       // nose follows climb/dive
  flight:r.moving,                                        // 0 at a chapter, 1 mid-flight
 };
}
