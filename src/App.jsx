import { useState, useEffect } from 'react'
import ProductList from './ProductList'
import ProductDetail from './ProductDetail'
import Cart from './Cart'
import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [selected, setSelected] = useState(null)
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const itemsPerPage = 30

  const API_URL = 'http://localhost:5000/api';
  useEffect(() => {
    const cached = localStorage.getItem('ml_products');
    if (cached && JSON.parse(cached).length > 0)  {
      setProducts(JSON.parse(cached));
      setLoading(false);
    } else {
      setLoading(true);
      fetch(`${API_URL}/products`)
        .then(res => res.json())
        .then(data => {
          setProducts(data);
          localStorage.setItem('ml_products', JSON.stringify(data));
          setLoading(false);
        })
        .catch(e => {
          setError('Error al cargar productos');
          setLoading(false);
        });
    }
  }, [])

  const handleAddToCart = (product) => {
    // Si ya existe el producto con los mismos atributos, suma la cantidad
    const idx = cart.findIndex(item => item.id === product.id && JSON.stringify(item.selectedAttrs) === JSON.stringify(product.selectedAttrs))
    if (idx !== -1) {
      const newCart = [...cart]
      newCart[idx].quantity = (newCart[idx].quantity || 1) + (product.quantity || 1)
      setCart(newCart)
    } else {
      setCart([...cart, product])
    }
    setSelected(null)
  }
  const handleRemoveFromCart = (idx) => {
    setCart(cart.filter((_, i) => i !== idx))
  }
  const handleBuy = async (buyer) => {
    await fetch(`${API_URL}/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cart, buyer })
    });
    setCart([]);
    setShowCart(false);
  }

  // Filtro de búsqueda
  const filtered = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()))
  // Paginación
  const totalPages = Math.ceil(filtered.length / itemsPerPage)
  const paginated = filtered.slice((page-1)*itemsPerPage, page*itemsPerPage)

  return (
    <div style={{ padding: 32, maxWidth: 1200, margin: '0 auto' }}>
      <h1 style={{textAlign:'center'}}>Tienda Mercado Libre</h1>
      <div style={{display:'flex',justifyContent:'center',marginBottom:24}}>
        <input
          type="text"
          placeholder="Buscar producto..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          style={{padding:8, width:300, borderRadius:6, border:'1px solid #ccc'}}
        />
        <button onClick={()=>setShowCart(true)} style={{marginLeft:16, padding:'8px 18px', borderRadius:6, background:'#1976d2', color:'#fff', border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:8}}>
          🛒 Carrito ({cart.reduce((sum, item) => sum + (item.quantity || 1), 0)})
        </button>
      </div>
      {loading && <div style={{textAlign:'center',fontSize:22}}>Cargando productos...</div>}
      {error && <div style={{color:'red',textAlign:'center'}}>{error}</div>}
      {!loading && !error && filtered.length === 0 && <div style={{textAlign:'center'}}>No hay productos para mostrar.</div>}
      {!loading && !error && filtered.length > 0 && (
        <ProductList products={paginated} onSelect={setSelected} rows={10} cols={3} />
      )}
      <div style={{display:'flex',justifyContent:'center',margin:24}}>
        <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>Anterior</button>
        <span style={{margin:'0 16px'}}>Página {page} de {totalPages}</span>
        <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}>Siguiente</button>
      </div>
      <ProductDetail product={selected} onAdd={handleAddToCart} onClose={() => setSelected(null)} />
      {showCart && <Cart cart={cart} onRemove={handleRemoveFromCart} onClose={()=>setShowCart(false)} onBuy={handleBuy} />}
      {downloading && <div style={{position:'fixed',top:0,left:0,width:'100vw',height:'100vh',background:'#0006',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:24}}>Descargando Excel...</div>}
    </div>
  )
}

export default App
