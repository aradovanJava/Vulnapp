import React, { useEffect, useState } from 'react'
import { getProducts, createProduct, deleteProduct } from '../services/api'

export default function ProductsPage() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', stock: '' })
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchProducts() }, [])

  const fetchProducts = async () => {
    const res = await getProducts()
    setProducts(res.data)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await createProduct({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) })
      setMsg('Product created!')
      setForm({ name: '', description: '', price: '', category: '', stock: '' })
      fetchProducts()
    } catch { setMsg('Error creating product') }
  }

  const handleDelete = async (id) => {
    await deleteProduct(id)
    fetchProducts()
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 20, marginBottom: 4 }}>📦 Products</h1>
        <p style={{ color: '#8892a4', fontSize: 12 }}>No authentication required to create or delete products (A01: Broken Access Control).</p>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Description</th><th>Price</th><th>Category</th><th>Stock</th><th></th></tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td><strong>{p.name}</strong></td>
                <td style={{ color: '#8892a4' }}>{p.description}</td>
                <td>${p.price?.toFixed(2)}</td>
                <td><span className="badge blue">{p.category}</span></td>
                <td>{p.stock}</td>
                <td>
                  <button className="danger" style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ borderLeft: '3px solid #3498db' }}>
        <div style={{ fontSize: 12, color: '#3498db', marginBottom: 10 }}>
          ⚠ <strong>VULN: No Auth Required</strong> — anyone can add/delete products
        </div>
        <h3 style={{ fontSize: 14, marginBottom: 12 }}>Add Product</h3>
        {msg && <p style={{ fontSize: 12, color: '#2ecc71', marginBottom: 10 }}>{msg}</p>}
        <form onSubmit={handleCreate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            <input placeholder="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} />
            <input placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            <input placeholder="Price" type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
            <input placeholder="Stock" type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} />
          </div>
          <button type="submit" style={{ marginTop: 10 }}>Create Product</button>
        </form>
      </div>
    </div>
  )
}
