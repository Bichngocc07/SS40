import React, { useEffect, useState } from 'react';
import API from '../api';
import axios from 'axios';

const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/YOUR_CLOUDINARY_CLOUD_NAME/image/upload';
const UPLOAD_PRESET = 'YOUR_CLOUDINARY_UPLOAD_PRESET';

export default function ProductForm({ product = {}, onCancel, onCreated, onUpdated }) {
  const [name, setName] = useState(product.name || '');
  const [category, setCategory] = useState(product.category || '');
  const [price, setPrice] = useState(product.price || '');
  const [status, setStatus] = useState(product.status || 'active');
  const [imageUrl, setImageUrl] = useState(product.image || '');
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // load categories
    API.get('/categories').then(r => setCategories(r.data)).catch(e => console.error(e));
  }, []);

  const uploadImage = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', UPLOAD_PRESET);
    const res = await axios.post(CLOUDINARY_URL, fd);
    return res.data.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name, category, price: Number(price), status, image: imageUrl };
      if (!product.id) {
        const res = await API.post('/products', payload);
        onCreated(res.data);
      } else {
        const res = await API.put(`/products/${product.id}`, payload);
        onUpdated(res.data);
      }
    } catch (err) {
      console.error(err);
      alert('Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
    } catch (err) {
      console.error(err);
      alert('Upload ảnh thất bại');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <h3>{product.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h3>

      <label>Tên</label>
      <input value={name} onChange={e => setName(e.target.value)} required />

      <label>Danh mục</label>
      <select value={category} onChange={e => setCategory(e.target.value)} required>
        <option value="">--Chọn--</option>
        {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
      </select>

      <label>Giá</label>
      <input type="number" value={price} onChange={e => setPrice(e.target.value)} required />

      <label>Ảnh</label>
      {imageUrl && <img src={imageUrl} alt="preview" style={{width:120, display:'block', marginBottom:8}} />}
      <input type="file" accept="image/*" onChange={handleFile} />

      <label>Trạng thái</label>
      <select value={status} onChange={e => setStatus(e.target.value)}>
        <option value="active">active</option>
        <option value="inactive">inactive</option>
      </select>

      <div className="form-actions">
        <button type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</button>
        <button type="button" onClick={onCancel}>Hủy</button>
      </div>
    </form>
  );
}
