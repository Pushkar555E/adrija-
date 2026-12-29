import load from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm.wasm?url';
import badges from './credentials.json';
self.onmessage=async({data})=>{
 try{
  const SQL=await load({locateFile:()=>wasm});
  const db=new SQL.Database();
  db.run('CREATE TABLE badges (id TEXT,title TEXT,earned TEXT)');
  for(const b of badges){
    const d=new Date(b.date.replace(/ E[DS]T$/,'')+' UTC');
    db.run('INSERT INTO badges VALUES(?,?,?)',[b.id,b.title,Number.isNaN(+d)?null:d.toISOString().slice(0,10)]);
  }
  db.run('PRAGMA query_only=ON');
  const statement=db.prepare(data);
  const rows=[],columns=statement.getColumnNames();
  let count=0;
  while(statement.step()&&count<10000){if(count<50)rows.push(statement.get().map(v=>String(v).slice(0,250)));count++}
  self.postMessage({columns,rows,count});statement.free();db.close();
 }catch(e){self.postMessage({error:e.message})}
};
