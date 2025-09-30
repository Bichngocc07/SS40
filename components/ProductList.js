import React, { useEffect, useState } from 'react';
import API from '../api';
import ProductForm from './ProductForm';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await API.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      alert('Lấy danh sách sản phẩm lỗi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Xác nhận xóa sản phẩm này?')) return;
    try {
      await API.delete(`/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
      alert('Xóa thất bại');
    }
  };

  const handleCreate = (newProduct) => {
    setProducts(prev => [...prev, newProduct]);
  };

  const handleUpdate = (updatedProduct) => {
    setProducts(prev => prev.map(p => (p.id === updatedProduct.id ? updatedProduct : p)));
    setEditing(null);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2>Danh sách sản phẩm</h2>
        <button onClick={() => setEditing({})}>Thêm mới</button>
      </div>

      <div className="card-body">
        {loading ? <p>Loading...</p> : (
          <>
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên</th>
                  <th>Danh mục</th>
                  <th>Giá</th>
                  <th>Ảnh</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr><td colSpan="7" style={{textAlign:'center'}}>No data</td></tr>
                ) : products.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{p.price?.toLocaleString()}</td>
                    <td>
                      {p.image ? <img src={p.image} alt={p.name} style={{width:80}} /> : '—'}
                    </td>
                    <td>{p.status}</td>
                    <td>
                      <button onClick={() => setEditing(p)}>Sửa</button>
                      <button onClick={() => handleDelete(p.id)}>Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      {editing !== null && (
        <div className="modal">
          <div className="modal-content">
            <ProductForm
              product={editing}
              onCancel={() => setEditing(null)}
              onCreated={handleCreate}
              onUpdated={handleUpdate}
            />
          </div>
        </div>
      )}
    </div>
  );
}
