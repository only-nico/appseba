import React, { useState } from 'react';

function Cart({ cart, onRemove, onClose, onBuy }) {
  const [showForm, setShowForm] = useState(false);
  const [buyer, setBuyer] = useState({ name: '', phone: '' });
  const total = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);

  const handleBuyClick = () => {
    setShowForm(true);
  };
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onBuy(buyer);
    setShowForm(false);
    setBuyer({ name: '', phone: '' });
  };

  return (
    <div style={{ position: 'fixed', top: 40, right: 40, background: '#fff', border: '1px solid #ccc', padding: 20, borderRadius: 10, minWidth: 160, maxWidth: 220, zIndex: 30, boxShadow:'0 2px 16px #0002' }}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h3 style={{margin:0,color:'#111'}}>Carrito</h3>
        <button onClick={onClose} style={{background:'none',color:'#111', border:'none', fontSize:20, cursor:'pointer'}}>✕</button>
      </div>
      {cart.length === 0 ? <p>Vacío</p> : (
        <ul style={{listStyle:'none', padding:0, margin:0, maxHeight:220, overflowY:'auto'}}>
          {cart.map((item, idx) => (
            <li key={idx} style={{ marginBottom: 12, display:'flex', alignItems:'center', gap:10 }}>
              <img src={item.image} alt={item.title} style={{width:48, height:48, objectFit:'contain', borderRadius:6, background:'#f5f5f5'}} />
              <div style={{flex:1}}>
                <div style={{fontWeight:'bold',color:'#111'}}>{item.title}</div>
                <div style={{fontSize:13, color:'#555'}}>Cantidad: {item.quantity || 1}</div>
                <div style={{fontSize:13, color:'#1976d2'}}>${item.price.toLocaleString()}</div>
              </div>
              <button onClick={() => onRemove(idx)} style={{marginLeft:8, background:'none', color:'#ff5252', border:'none', borderRadius:4, padding:'4px', cursor:'pointer', fontSize:20}} title="Eliminar">
                <span role="img" aria-label="Eliminar">🗑️</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p style={{fontWeight:'bold', fontSize:16, marginTop:16, color:'#111'}}><b>Total:</b> ${total.toLocaleString()}</p>
      {!showForm && (
        <>
          {cart.length > 0 && (
            <button onClick={handleBuyClick} style={{marginTop:10, width:'100%', padding:'8px 0', borderRadius:6, background:'#1976d2', color:'#fff', border:'none', cursor:'pointer'}}>Comprar</button>
          )}
          <button onClick={()=>window.open('http://localhost:5000/api/export_all', '_blank')} style={{marginTop:10, width:'100%', padding:'8px 0', borderRadius:6, background:'#333', color:'#fff', border:'none', cursor:'pointer'}}>Exportar Excel (todas las compras)</button>
        </>
      )}
      {showForm && (
        <form onSubmit={handleFormSubmit} style={{marginTop:10, display:'flex', flexDirection:'column', gap:8}}>
          <input type="text" required placeholder="Nombre" value={buyer.name} onChange={e=>setBuyer({...buyer, name: e.target.value})} style={{padding:6, borderRadius:4, border:'1px solid #ccc'}} />
          <input type="tel" required placeholder="Teléfono" value={buyer.phone} onChange={e=>setBuyer({...buyer, phone: e.target.value})} style={{padding:6, borderRadius:4, border:'1px solid #ccc'}} />
          <button type="submit" style={{padding:'8px 0', borderRadius:6, background:'#1976d2', color:'#fff', border:'none', cursor:'pointer'}}>Confirmar compra</button>
        </form>
      )}
    </div>
  );
}

export default Cart;
