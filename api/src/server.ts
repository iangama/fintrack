import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { v4 as uuid } from "uuid";
import fs from "fs";

const app = express();
app.use(cors());
app.use(bodyParser.json());

const txFile = "./data/transactions.json";
const userFile = "./data/users.json";
const assetFile = "./data/assets.json";

if (!fs.existsSync(userFile)) fs.writeFileSync(userFile, JSON.stringify([{ id:"1", email:"demo@fintrack.com", password:"1234", name:"Usuário Demo" }], null, 2));
if (!fs.existsSync(assetFile)) fs.writeFileSync(assetFile, JSON.stringify([
  { id:"btc", name:"Bitcoin", symbol:"BTC", price: 365000 },
  { id:"eth", name:"Ethereum", symbol:"ETH", price: 19500 },
  { id:"petr4", name:"Petrobras", symbol:"PETR4", price: 38.20 }
], null, 2));

type Tx = { id:string; userId:string; type:"income"|"expense"; title:string; amount:number; createdAt:string };
type User = { id:string; email:string; password:string; name:string };

const load = (file:string)=>JSON.parse(fs.readFileSync(file,"utf-8"));
const save = (file:string,d:any)=>fs.writeFileSync(file,JSON.stringify(d,null,2));

// AUTH
app.post("/auth/register",(q,r)=>{
  const {email,password,name}=q.body;
  const users:User[]=load(userFile);
  if(users.find(u=>u.email===email)) return r.status(400).json({error:"Email já existe"});
  const u={id:uuid(),email,password,name}; users.push(u); save(userFile,users);
  r.json({token:u.id,user:u});
});
app.post("/auth/login",(q,r)=>{
  const {email,password}=q.body;
  const users:User[]=load(userFile);
  const u=users.find(x=>x.email===email&&x.password===password);
  if(!u) return r.status(401).json({error:"Credenciais inválidas"});
  r.json({token:u.id,user:u});
});
app.get("/assets",(_,r)=>r.json(load(assetFile)));

// TRANSACTIONS
app.get("/transactions/:userId",(q,r)=>{
  const l:Tx[]=load(txFile).filter((t:Tx)=>t.userId===q.params.userId);
  const t=l.reduce((a,x)=>a+(x.type==="income"?x.amount:-x.amount),0);
  r.json({total:t,transactions:l});
});
app.post("/transactions",(q,r)=>{
  const {title,amount,type,userId}=q.body;
  const l:Tx[]=load(txFile);
  const tx:Tx={id:uuid(),userId,type,title,amount:+amount,createdAt:new Date().toISOString()};
  l.push(tx); save(txFile,l); r.status(201).json(tx);
});
app.delete("/transactions/:id",(q,r)=>{
  const l:Tx[] = load(txFile);
  const filtered = l.filter((t: Tx) => t.id !== q.params.id);
  save(txFile, filtered);
  r.status(204).send();
});

app.listen(4000,()=>console.log("[api] on :4000"));
