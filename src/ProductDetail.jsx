import React, { useState } from 'react';

function ProductDetail({ product, onAdd, onClose }) {
  const [selectedAttrs, setSelectedAttrs] = useState({});
  const [quantity, setQuantity] = useState(1);
  if (!product) return null;
  const handleSelect = (label, value) => {
    setSelectedAttrs({ ...selectedAttrs, [label]: value });
  };
  const handleAdd = () => {
    onAdd({ ...product, selectedAttrs, quantity });
  };
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#0008', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
      <div style={{ background: '#fff', padding: 24, borderRadius: 8, minWidth: 340, maxWidth: 500, boxShadow:'0 2px 16px #0003', display:'flex', flexDirection:'column', alignItems:'center' }}>
        <img src={product.image} alt={product.title} style={{ width: '100%', maxWidth: 320, maxHeight: 320, objectFit: 'contain', borderRadius:8, background:'#f5f5f5', marginBottom:16 }} />
        <h2 style={{textAlign:'center',color:'#111'}}>{product.title}</h2>
        <p style={{fontWeight:'bold',fontSize:20, color:'#1976d2', margin:0}}>${product.price}</p>
        {product.attributes && product.attributes.length > 0 && (
          <div style={{marginTop:8, width:'100%'}}>
            {product.attributes.map((attr, idx) => (
              <div key={idx} style={{marginBottom:8}}>
                <label>{attr.label}: </label>
                <select value={selectedAttrs[attr.label] || ''} onChange={e => handleSelect(attr.label, e.target.value)}>
                  <option value="">Selecciona</option>
                  {attr.options.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
        <div style={{margin:'16px 0', width:'100%', display:'flex', alignItems:'center', justifyContent:'center'}}>
          <label style={{marginRight:8,color:'#111'}}>Cantidad:</label>
          <input type="number" min={1} value={quantity} onChange={e => setQuantity(Number(e.target.value))} style={{width:60, padding:4, borderRadius:4, border:'1px solid #ccc'}} />
        </div>
        <div style={{ marginTop: 8, width:'100%', display:'flex', justifyContent:'center' }}>
          <button onClick={handleAdd} style={{padding:'8px 18px', borderRadius:6, background:'#1976d2', color:'#fff', border:'none', cursor:'pointer'}}>Agregar al carrito</button>
          <button onClick={onClose} style={{ marginLeft: 12, padding:'8px 18px', borderRadius:6, background:'#1976d2',color:'#fff', border:'none', cursor:'pointer' }}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
