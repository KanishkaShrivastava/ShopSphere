import { useNavigate } from "react-router-dom";
import ProductForm from "../components/ProductForm";
import { useProducts } from "../context/ProductContext";

function AddProduct() {
  const { addProduct } = useProducts();
  const navigate = useNavigate();

  function handleAddProduct(formData) {
    addProduct(formData);
    navigate("/admin/products");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Add New Product</h1>
      <p className="text-slate-500 mb-6">
        Fill in the details below to add a new product to your store.
      </p>

      <ProductForm onSubmit={handleAddProduct} buttonText="Add Product" />
    </div>
  );
}

export default AddProduct;
