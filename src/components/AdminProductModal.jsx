import React, { useState } from "react";
import { addDoc, collection, updateDoc, doc } from "firebase/firestore";
import { db } from "../firebase/firebase.config";
import { storage } from "../firebase/firebase.config";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const AdminProductModal = ({ show, onClose, product }) => {
  const [name, setName] = useState(product?.name || "");
  const [price, setPrice] = useState(product?.price || "");
  const [stock, setStock] = useState(product?.stock || "");
  const [category, setCategory] = useState(product?.category || "");
  const [images, setImages] = useState([]);

  if (!show) return null;

  const uploadImages = async () => {
    const urls = [];

    for (let img of images) {
      const imgRef = ref(storage, `products/${Date.now()}-${img.name}`);
      await uploadBytes(imgRef, img);
      const url = await getDownloadURL(imgRef);
      urls.push(url);
    }

    return urls;
  };

  const handleSubmit = async () => {
    const imageUrls = await uploadImages();

    const data = {
      name,
      price: Number(price),
      stock: Number(stock),
      category,
      images: imageUrls,
      status: "active",
      createdAt: new Date(),
    };

    if (product) {
      await updateDoc(doc(db, "products", product.id), data);
    } else {
      await addDoc(collection(db, "products"), data);
    }

    onClose();
  };

  return (
    <div className="modal fade show d-block bg-dark bg-opacity-50">
      <div className="modal-dialog modal-lg">
        <div className="modal-content rounded-4">
          <div className="modal-header">
            <h5 className="modal-title fw-bold">
              {product ? "Edit Product" : "Add Product"}
            </h5>
            <button className="btn-close" onClick={onClose} />
          </div>

          <div className="modal-body">
            <input className="form-control mb-3" placeholder="Product name"
              value={name} onChange={e => setName(e.target.value)} />

            <div className="row">
              <div className="col">
                <input className="form-control" placeholder="Price"
                  value={price} onChange={e => setPrice(e.target.value)} />
              </div>
              <div className="col">
                <input className="form-control" placeholder="Stock"
                  value={stock} onChange={e => setStock(e.target.value)} />
              </div>
            </div>

            <input className="form-control my-3" placeholder="Category"
              value={category} onChange={e => setCategory(e.target.value)} />

            <input type="file" multiple className="form-control"
              onChange={e => setImages([...e.target.files])} />
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn btn-warning fw-bold" onClick={handleSubmit}>
              Save Product
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProductModal;
