import React from 'react';

function ProductList({ products, onSelect, rows = 10, cols = 3 }) {
  // Divide los productos en filas de 3 columnas
  const grid = [];
  for (let i = 0; i < rows; i++) {
    grid.push(products.slice(i * cols, i * cols + cols));
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {grid.map((row, i) => (
        <div key={i} style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
          {row.map(product => (
            <div key={product.id} style={{ border: '1px solid #ccc', padding: 16, width: 320, background:'#fafafa', borderRadius:10, boxShadow:'0 2px 8px #0001' }}>
              <img src={product.image} alt={product.title} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius:8 }} />
              <h3 style={{fontSize:18,margin:'12px 0 4px',color:'#111'}}>{product.title}</h3>
              <p style={{fontWeight:'bold',color:'#1976d2',fontSize:17}}>${product.price.toLocaleString()}</p>
              <button onClick={() => onSelect(product)} style={{marginTop:8,padding:'6px 14px',borderRadius:6,border:'none',background:'#1976d2',color:'#fff',cursor:'pointer'}}>Ver detalles</button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default ProductList;
