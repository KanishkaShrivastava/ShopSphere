import { useState } from "react";
import { useProducts } from "../context/ProductContext";

const emptyProduct = {
  name: "",
  price: "",
  oldPrice: "",
  category: "",
  rating: "0",
  ratingCount: "0",
  description: "",
  image: "",
};

function ProductForm({ initialData, onSubmit, buttonText }) {
  const { categories } = useProducts();
  const [formData, setFormData] = useState(() => ({
  ...emptyProduct,
  ...initialData,
  price: initialData?.price ?? "",
  oldPrice: initialData?.oldPrice ?? "",
  rating: initialData?.rating ?? "0",
  ratingCount: initialData?.ratingCount ?? "0",
  category: initialData?.category?._id ?? initialData?.category ?? "",
}));

  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = "Enter a valid price greater than zero.";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required.";
    }

    if (!formData.image.trim()) {
      newErrors.image = "Product image URL is required.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (
      formData.oldPrice !== "" &&
      Number(formData.oldPrice) < Number(formData.price)
    ) {
      newErrors.oldPrice =
        "Old price should not be less than the current price.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    onSubmit({
      ...formData,
      name: formData.name.trim(),
      category: formData.category.trim(),
      description: formData.description.trim(),
      image: formData.image.trim(),
    });
  }

  const fields = [
    { name: "name", label: "Product Name", type: "text" },
    { name: "price", label: "Selling Price (₹)", type: "number" },
    { name: "oldPrice", label: "Old Price (₹)", type: "number" },
    { name: "rating", label: "Rating", type: "number" },
    { name: "ratingCount", label: "Rating Count", type: "number" },
    { name: "image", label: "Image URL", type: "url" },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {fields.map((field) => (
          <div key={field.name}>
            <label className="block text-sm font-medium mb-2">
              {field.label}
            </label>

            <input
              type={field.type}
              name={field.name}
              value={formData[field.name]}
              onChange={handleChange}
              min={field.type === "number" ? "0" : undefined}
              step={
                field.name === "rating"
                  ? "0.1"
                  : field.type === "number"
                    ? "1"
                    : undefined
              }
              max={field.name === "rating" ? "5" : undefined}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

            {errors[field.name] && (
              <p className="text-red-500 text-sm mt-1">
                {errors[field.name]}
              </p>
            )}
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium mb-2">
            Category
          </label>

          <select
            name="category"
            value={formData.category ?? ""}
            onChange={handleChange}
            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Select a category</option>

           {(categories ?? []).map((category) => (
              <option key={category?._id} value={category?._id}>
                {category?.name ?? "Unknown Category"}
              </option>
            ))}
          </select>

          {errors.category && (
            <p className="text-red-500 text-sm mt-1">
              {errors.category}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">
          Product Description
        </label>

        <textarea
          name="description"
          rows="5"
          value={formData.description}
          onChange={handleChange}
          className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
        />

        {errors.description && (
          <p className="text-red-500 text-sm mt-1">
            {errors.description}
          </p>
        )}
      </div>

      {formData.image && (
        <div>
          <p className="text-sm font-medium mb-2">Image Preview</p>
          <img
            src={formData.image}
            alt="Product preview"
            className="w-32 h-32 object-cover rounded-lg border"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}

      <button
        type="submit"
        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
      >
        {buttonText}
      </button>
    </form>
  );
}

export default ProductForm;
