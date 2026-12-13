// Preserve input ordering even when HTTP requests have different latency.
export function createTerminalInputQueue(send:(data:string)=>Promise<unknown>,active:()=>boolean=()=>true){
 let pending:Promise<unknown>=Promise.resolve();
 return(data:string)=>{
  const result=pending.then(async()=>{
   for(let start=0;start<data.length&&active();){
    let end=Math.min(start+2048,data.length);
    const last=data.charCodeAt(end-1);
    if(end<data.length&&last>=0xd800&&last<=0xdbff)end--;
    await send(data.slice(start,end));start=end;
   }
  });
  pending=result.catch(()=>{});return result;
 };
}
