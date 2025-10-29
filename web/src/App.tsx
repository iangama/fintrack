import { useEffect, useState } from "react";
import axios from "axios";
import { PlusCircle, Trash2, Wallet2, LogOut } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

type Tx = { id:string; type:"income"|"expense"; title:string; amount:number; createdAt:string };
type Asset = { id:string; name:string; symbol:string; price:number };
type User = { id:string; email:string; name:string };

export default function App(){
  const [user,setUser]=useState<User | null>(JSON.parse(localStorage.getItem("fintrack-user")||"null"));
  const [transactions,setTx]=useState<Tx[]>([]);
  const [assets,setAssets]=useState<Asset[]>([]);
  const [title,setTitle]=useState(""); 
  const [amount,setAmount]=useState(""); 
  const [type,setType]=useState<"income"|"expense">("income");
  const [total,setTotal]=useState(0);
  const [auth,setAuth]=useState({email:"demo@fintrack.com",password:"1234"});

  const fetchAll=async(u:User)=>{
    const r=await axios.get(`${API}/transactions/${u.id}`);
    setTx(r.data.transactions);
    setTotal(r.data.total);
  };
  const fetchAssets=async()=>{
    const r=await axios.get(`${API}/assets`);
    setAssets(r.data);
  };

  useEffect(()=>{ if(user){ fetchAll(user); fetchAssets(); } },[user]);

  const login=async()=>{
    const r=await axios.post(`${API}/auth/login`,auth);
    const u:User=r.data.user;
    setUser(u);
    localStorage.setItem("fintrack-user",JSON.stringify(u));
  };

  const logout=()=>{
    localStorage.removeItem("fintrack-user");
    setUser(null);
    setTx([]); setTotal(0);
  };

  const add=async()=>{
    if(!user) return;
    if(!title || !amount) return;
    await axios.post(`${API}/transactions`, { title, amount: Number(amount), type, userId: user.id });
    setTitle(""); setAmount("");
    fetchAll(user);
  };

  const del=async(id:string)=>{
    if(!user) return;
    await axios.delete(`${API}/transactions/${id}`);
    fetchAll(user);
  };

  // LOGIN PAGE
  if(!user) return (
    <div className="flex h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-center flex items-center justify-center gap-2"><Wallet2/> Fintrack</h1>
        <input className="input" placeholder="Email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})}/>
        <input className="input" placeholder="Senha" type="password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})}/>
        <button onClick={login} className="btn w-full">Entrar</button>
        <p className="text-xs opacity-60 text-center">demo@fintrack.com / 1234</p>
      </div>
    </div>
  );

  // DASHBOARD
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-3xl font-bold flex items-center gap-2"><Wallet2 size={28}/> Fintrack</h1>
        <div className="flex items-center gap-4">
          <div className="text-xl font-semibold">{total >= 0 ? "+" : ""}{total.toFixed(2)} R$</div>
          <button onClick={logout} title="Sair"><LogOut/></button>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card text-center">
          <h3 className="font-semibold text-lg">Saldo</h3>
          <p className={`text-2xl font-bold ${total>=0?'text-emerald-400':'text-red-400'}`}>{total.toFixed(2)} R$</p>
        </div>
        <div className="card text-center">
          <h3 className="font-semibold text-lg">Criptos</h3>
          <ul className="mt-2 space-y-1">
            {assets.filter(a=>a.symbol==="BTC"||a.symbol==="ETH").map(a=>(
              <li key={a.id} className="opacity-90">{a.symbol}: {a.price} R$</li>
            ))}
          </ul>
        </div>
        <div className="card text-center">
          <h3 className="font-semibold text-lg">Ações</h3>
          <ul className="mt-2 space-y-1">
            {assets.filter(a=>a.symbol!=="BTC"&&a.symbol!=="ETH").map(a=>(
              <li key={a.id} className="opacity-90">{a.symbol}: {a.price} R$</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">Nova transação</h2>
        <input className="input" placeholder="Título" value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="input" placeholder="Valor" value={amount} onChange={e=>setAmount(e.target.value)} type="number"/>
        <div className="flex gap-3">
          <button onClick={()=>setType("income")} className={`btn flex-1 ${type==="income"?"bg-emerald-600":"bg-slate-700"}`}>Entrada</button>
          <button onClick={()=>setType("expense")} className={`btn flex-1 ${type==="expense"?"bg-red-600":"bg-slate-700"}`}>Saída</button>
        </div>
        <button onClick={add} className="btn w-full flex items-center justify-center gap-2"><PlusCircle size={18}/> Adicionar</button>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-semibold">Histórico</h2>
        {transactions.length===0 && <div className="opacity-60">Nenhuma transação</div>}
        <ul className="space-y-2">
          {transactions.map(t=>(
            <li key={t.id} className="flex justify-between bg-slate-800 p-3 rounded-xl">
              <div>
                <div className="font-medium">{t.title}</div>
                <div className="text-xs opacity-70">{t.type} • {new Date(t.createdAt).toLocaleString()}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-semibold ${t.type==="income"?"text-emerald-400":"text-red-400"}`}>
                  {t.type==="income"?"+":"-"}{t.amount.toFixed(2)}
                </span>
                <button onClick={()=>del(t.id)}><Trash2 size={18}/></button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
