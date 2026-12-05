/** Count the current consecutive learning-day streak from unique local calendar days. */
export function currentStreak(dateValues:Date[],now=new Date(),timeZone='Asia/Kathmandu'){
  const key=(date:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
  const days=new Set(dateValues.map(key));const today=key(now);const yesterday=key(new Date(now.getTime()-86400000));let cursor=days.has(today)?today:days.has(yesterday)?yesterday:'';if(!cursor)return 0;let count=0;
  while(days.has(cursor)&&count<366){count++;const [y,m,d]=cursor.split('-').map(Number);const prev=new Date(Date.UTC(y,m-1,d-1));cursor=`${prev.getUTCFullYear()}-${String(prev.getUTCMonth()+1).padStart(2,'0')}-${String(prev.getUTCDate()).padStart(2,'0')}`;}
  return count;
}
