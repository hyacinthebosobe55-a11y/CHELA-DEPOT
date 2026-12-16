import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';
import { LayoutDashboard, Package, ShoppingCart, Wallet, Users, Truck, BarChart3, LogOut, Menu, X, Plus, RefreshCw, CircleDollarSign, Boxes, AlertCircle } from 'lucide-react';

const money = (v) => new Intl.NumberFormat('fr-FR').format(Number(v || 0)) + ' FC';
const nav = [
  {id:'dashboard',label:'Tableau de bord',icon:LayoutDashboard},
  {id:'produits',label:'Produits et stock',icon:Package},
  {id:'ventes',label:'Ventes',icon:ShoppingCart},
  {id:'depenses',label:'Dépenses',icon:Wallet},
  {id:'clients',label:'Clients',icon:Users},
  {id:'fournisseurs',label:'Fournisseurs',icon:Truck},
  {id:'rapports',label:'Rapports',icon:BarChart3}
];

export default function App() {
  const [session,setSession] = useState(null);
  const [profile,setProfile] = useState(null);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [page,setPage] = useState('dashboard');
  const [mobileOpen,setMobileOpen] = useState(false);
  const [products,setProducts] = useState([]);
  const [sales,setSales] = useState([]);
  const [expenses,setExpenses] = useState([]);
  const [notice,setNotice] = useState('');
  const [showProduct,setShowProduct] = useState(false);
  const [productForm,setProductForm] = useState({nom:'',unite:'piece',prix_achat:'',prix_vente:'',stock:'0'});
  const [showExpense,setShowExpense] = useState(false);
  const [expenseForm,setExpenseForm] = useState({libelle:'',montant:'',description:''});

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s) => setSession(s));
    return () => subscription.unsubscribe();
  },[]);

  useEffect(() => {
    if (!session || !supabase) { setProfile(null); return; }
    let alive = true;
    supabase.from('profiles').select('nom_complet,role,actif').eq('id',session.user.id).single()
      .then(({data,error:e}) => {
        if (!alive) return;
        if (e) setError('Profil introuvable. Vérifiez la ligne de cet utilisateur dans la table profiles.');
        else if (!data.actif) { setError('Ce compte est désactivé.'); supabase.auth.signOut(); }
        else setProfile(data);
      });
    return () => { alive = false; };
  },[session]);

  useEffect(() => { if(profile) loadData(); },[profile,page]);

  async function loadData() {
    if (!supabase) return;
    const [p,v,d] = await Promise.all([
      supabase.from('produits').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('ventes').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('depenses').select('*').order('created_at',{ascending:false}).limit(100)
    ]);
    if (!p.error) setProducts(p.data || []);
    if (!v.error) setSales(v.data || []);
    if (!d.error) setExpenses(d.data || []);
  }

  async function login(e) {
    e.preventDefault(); setBusy(true); setError('');
    if (!supabase) { setError('Configuration Supabase manquante.'); setBusy(false); return; }
    const {error:e2} = await supabase.auth.signInWithPassword({email:email.trim(),password});
    if(e2) setError(e2.message);
    setBusy(false);
  }
  async function logout(){ await supabase.auth.signOut(); setPage('dashboard'); }
  async function saveProduct(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    const payload = {...productForm,prix_achat:Number(productForm.prix_achat),prix_vente:Number(productForm.prix_vente),stock:Number(productForm.stock)};
    const {error:e2} = await supabase.from('produits').insert(payload);
    if(e2) setError(e2.message); else { setNotice('Produit enregistré.'); setShowProduct(false); setProductForm({nom:'',unite:'piece',prix_achat:'',prix_vente:'',stock:'0'}); await loadData(); }
    setBusy(false);
  }
  async function saveExpense(e) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    const {error:e2} = await supabase.from('depenses').insert({libelle:expenseForm.libelle,montant:Number(expenseForm.montant),description:expenseForm.description,vendeur_id:session.user.id});
    if(e2) setError(e2.message); else { setNotice('Dépense enregistrée.'); setShowExpense(false); setExpenseForm({libelle:'',montant:'',description:''}); await loadData(); }
    setBusy(false);
  }

  const isAdmin = profile?.role === 'admin';
  const totalSales = useMemo(()=>sales.reduce((s,x)=>s+Number(x.montant_total||0),0),[sales]);
  const cashIn = useMemo(()=>sales.reduce((s,x)=>s+Number(x.montant_paye||0),0),[sales]);
  const totalExpenses = useMemo(()=>expenses.reduce((s,x)=>s+Number(x.montant||0),0),[expenses]);
  const stockValue = useMemo(()=>products.reduce((s,x)=>s+Number(x.stock||0)*Number(x.prix_achat||0),0),[products]);

  if (!supabase) return <div className="setup"><div className="login-card"><div className="brand-mark">C</div><h1>DÉPÔT CHELA</h1><p>La connexion Supabase n'est pas encore configurée.</p><p>Ajoutez les variables <b>VITE_SUPABASE_URL</b> et <b>VITE_SUPABASE_ANON_KEY</b> dans Render, puis relancez le déploiement.</p></div></div>;
  if (!session || !profile) return <div className="login-screen"><form className="login-card" onSubmit={login}><div className="brand-mark">C</div><span className="eyebrow">GESTION COMMERCIALE</span><h1>DÉPÔT CHELA</h1><p className="muted">Connectez-vous à votre espace de travail.</p>{error && <div className="alert"><AlertCircle size={17}/>{error}</div>}<label>Adresse e-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="nom@exemple.com" required /></label><label>Mot de passe<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Votre mot de passe" required /></label><button className="primary full" disabled={busy}>{busy?'Connexion…':'Se connecter'}</button><small>Accès réservé au personnel autorisé.</small></form></div>;

  const title = nav.find(n=>n.id===page)?.label || 'Tableau de bord';
  return <div className="app-shell">
    <aside className={mobileOpen?'sidebar open':'sidebar'}><div className="side-brand"><div className="brand-mark small">C</div><div><b>DÉPÔT CHELA</b><small>Gestion de bois</small></div><button className="icon-btn close-menu" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="nav-caption">MENU PRINCIPAL</div>{nav.filter(n=>isAdmin || ['dashboard','ventes','depenses','produits'].includes(n.id)).map(n=><button key={n.id} className={'nav-item '+(page===n.id?'active':'')} onClick={()=>{setPage(n.id);setMobileOpen(false);}}><n.icon size={19}/>{n.label}</button>)}
      {!isAdmin && <div className="seller-note">Espace vendeur<br/><small>Enregistrement des opérations</small></div>}
      <div className="side-bottom"><div className="user-chip"><div className="avatar">{(profile.nom_complet||'U').slice(0,1).toUpperCase()}</div><div><b>{profile.nom_complet}</b><small>{isAdmin?'Administrateur':'Vendeur'}</small></div></div><button className="logout" onClick={logout}><LogOut size={18}/> Déconnexion</button></div>
    </aside>
    {mobileOpen && <div className="scrim" onClick={()=>setMobileOpen(false)} />}
    <main className="main-area"><header className="topbar"><button className="icon-btn menu-toggle" onClick={()=>setMobileOpen(true)}><Menu/></button><div><span className="eyebrow">DÉPÔT DE BOIS</span><h2>{title}</h2></div><button className="refresh" onClick={loadData}><RefreshCw size={16}/> Actualiser</button></header>
      <div className="content">{error && <div className="alert"><AlertCircle size={17}/>{error}</div>}{notice && <div className="success">{notice}</div>}
      {page==='dashboard' && <><div className="welcome"><div><span className="eyebrow">VOTRE ACTIVITÉ</span><h1>Bonjour, {profile.nom_complet?.split(' ')[0]} 👋</h1><p>Voici le résumé des opérations enregistrées dans le dépôt.</p></div><div className="date-pill">{new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div>
        <div className="stats-grid">{(isAdmin?[['Chiffre d’affaires',money(totalSales),ShoppingCart],['Argent encaissé',money(cashIn),CircleDollarSign],['Dépenses',money(totalExpenses),Wallet],['Valeur du stock',money(stockValue),Boxes]]:[['Mes ventes',money(sales.filter(x=>x.vendeur_id===session.user.id).reduce((s,x)=>s+Number(x.montant_total||0),0)),ShoppingCart],['Mes encaissements',money(sales.filter(x=>x.vendeur_id===session.user.id).reduce((s,x)=>s+Number(x.montant_paye||0),0)),CircleDollarSign],['Mes dépenses',money(expenses.filter(x=>x.vendeur_id===session.user.id).reduce((s,x)=>s+Number(x.montant||0),0)),Wallet],['Produits disponibles',products.length,Package]]).map(([label,value,Icon])=><div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><Icon size={19}/></div><strong>{value}</strong><small>Données enregistrées</small></div>)}</div>
        <div className="section-grid"><section className="panel"><div className="panel-head"><div><h3>Dernières ventes</h3><p>Activité récente du dépôt</p></div><button className="text-btn" onClick={()=>setPage('ventes')}>Voir tout</button></div>{sales.slice(0,5).length?sales.slice(0,5).map(s=><div className="row" key={s.id}><div className="row-icon"><ShoppingCart size={17}/></div><div className="row-main"><b>{s.numero||'Vente'}</b><small>{new Date(s.created_at).toLocaleDateString('fr-FR')}</small></div><strong>{money(s.montant_total)}</strong></div>):<p className="empty">Aucune vente enregistrée.</p>}</section><section className="panel"><div className="panel-head"><div><h3>État du stock</h3><p>Produits enregistrés</p></div><button className="text-btn" onClick={()=>setPage('produits')}>Voir tout</button></div>{products.slice(0,5).map(p=><div className="row" key={p.id}><div className="row-icon"><Package size={17}/></div><div className="row-main"><b>{p.nom}</b><small>{p.unite||'pièce'}</small></div><strong>{p.stock} en stock</strong></div>)}{!products.length&&<p className="empty">Aucun produit enregistré.</p>}</section></div>
      </>}
      {page==='produits' && <section className="panel"><div className="panel-head"><div><h3>Produits et stock</h3><p>Catalogue des articles du dépôt</p></div>{isAdmin&&<button className="primary" onClick={()=>setShowProduct(true)}><Plus size={17}/> Ajouter un produit</button>}</div><div className="table-wrap"><table><thead><tr><th>Produit</th><th>Unité</th><th>Prix d'achat</th><th>Prix de vente</th><th>Stock</th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td><b>{p.nom}</b></td><td>{p.unite}</td><td>{money(p.prix_achat)}</td><td>{money(p.prix_vente)}</td><td><span className="stock-tag">{p.stock}</span></td></tr>)}</tbody></table>{!products.length&&<p className="empty">Aucun produit. {isAdmin?'Ajoutez votre premier produit.':''}</p>}</div></section>}
      {page==='ventes' && <section className="panel"><div className="panel-head"><div><h3>Historique des ventes</h3><p>Montant total, payé et solde restant</p></div></div><div className="table-wrap"><table><thead><tr><th>Référence</th><th>Date</th><th>Total</th><th>Payé</th><th>Reste</th><th>Statut</th></tr></thead><tbody>{sales.map(s=><tr key={s.id}><td><b>{s.numero||'—'}</b></td><td>{new Date(s.created_at).toLocaleDateString('fr-FR')}</td><td>{money(s.montant_total)}</td><td>{money(s.montant_paye)}</td><td>{money(s.reste_a_payer)}</td><td><span className={'status '+s.statut}>{s.statut||'—'}</span></td></tr>)}</tbody></table>{!sales.length&&<p className="empty">Aucune vente enregistrée pour le moment.</p>}</div></section>}
      {page==='depenses' && <section className="panel"><div className="panel-head"><div><h3>Dépenses</h3><p>Suivi des sorties d'argent</p></div><button className="primary" onClick={()=>setShowExpense(true)}><Plus size={17}/> Ajouter une dépense</button></div><div className="table-wrap"><table><thead><tr><th>Libellé</th><th>Date</th><th>Montant</th><th>Description</th></tr></thead><tbody>{expenses.map(d=><tr key={d.id}><td><b>{d.libelle||'Dépense'}</b></td><td>{new Date(d.created_at).toLocaleDateString('fr-FR')}</td><td>{money(d.montant)}</td><td>{d.description||'—'}</td></tr>)}</tbody></table>{!expenses.length&&<p className="empty">Aucune dépense enregistrée.</p>}</div></section>}
      {['clients','fournisseurs','rapports'].includes(page)&&<section className="panel placeholder"><div className="brand-mark">C</div><h3>{title}</h3><p>Ce module sera activé dans la prochaine étape de construction de DÉPÔT CHELA.</p></section>}
      </div>
    </main>
    {showProduct&&<div className="modal-backdrop"><form className="modal" onSubmit={saveProduct}><div className="modal-head"><h3>Nouveau produit</h3><button type="button" className="icon-btn" onClick={()=>setShowProduct(false)}><X/></button></div><label>Nom du produit<input required value={productForm.nom} onChange={e=>setProductForm({...productForm,nom:e.target.value})} placeholder="Ex. Madrier rouge"/></label><label>Unité<select value={productForm.unite} onChange={e=>setProductForm({...productForm,unite:e.target.value})}><option value="piece">Pièce</option><option value="m3">Mètre cube (m³)</option><option value="metre_lineaire">Mètre linéaire</option></select></label><div className="form-grid"><label>Prix d'achat (FC)<input type="number" min="0" required value={productForm.prix_achat} onChange={e=>setProductForm({...productForm,prix_achat:e.target.value})}/></label><label>Prix de vente (FC)<input type="number" min="0" required value={productForm.prix_vente} onChange={e=>setProductForm({...productForm,prix_vente:e.target.value})}/></label></div><label>Stock initial<input type="number" min="0" step="any" value={productForm.stock} onChange={e=>setProductForm({...productForm,stock:e.target.value})}/></label><button className="primary full" disabled={busy}>{busy?'Enregistrement…':'Enregistrer le produit'}</button></form></div>}
    {showExpense&&<div className="modal-backdrop"><form className="modal" onSubmit={saveExpense}><div className="modal-head"><h3>Nouvelle dépense</h3><button type="button" className="icon-btn" onClick={()=>setShowExpense(false)}><X/></button></div><label>Libellé<input required value={expenseForm.libelle} onChange={e=>setExpenseForm({...expenseForm,libelle:e.target.value})} placeholder="Ex. Transport"/></label><label>Montant (FC)<input type="number" min="1" required value={expenseForm.montant} onChange={e=>setExpenseForm({...expenseForm,montant:e.target.value})}/></label><label>Description<textarea value={expenseForm.description} onChange={e=>setExpenseForm({...expenseForm,description:e.target.value})}/></label><button className="primary full" disabled={busy}>{busy?'Enregistrement…':'Enregistrer la dépense'}</button></form></div>}
  </div>;
}