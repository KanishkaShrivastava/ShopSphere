
import { useNavigate, useParams, Link } from "react-router-dom";
import ProductForm from "../components/ProductForm";
import { useProducts } from "../context/ProductContext";

function EditProduct() {
  const { id } = useParams();
  const { products, updateProduct } = useProducts();
  const navigate = useNavigate();

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  if (!product) {
    return (
      <div className="bg-white rounded-xl p-8">
        <h1 className="text-xl font-bold mb-3">
          Product not found
        </h1>

        <Link
          to="/admin/products"
          className="text-blue-600 hover:underline"
        >
          Back to products
        </Link>
      </div>
    );
  }

  function handleUpdateProduct(formData) {
    updateProduct(id, formData);
    navigate("/admin/products");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">
        Edit Product
      </h1>

      <p className="text-slate-500 mb-6">
        Update the information for {product.name}.
      </p>

      <ProductForm
        initialData={product}
        onSubmit={handleUpdateProduct}
        buttonText="Save Changes"
      />
    </div>
  );
}

export default EditProduct;
