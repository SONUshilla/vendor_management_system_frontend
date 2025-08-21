import { useState, useEffect,useRef } from "react";
import axios from "axios";
import { X } from "lucide-react"; // icon import
const VendorForm = ({ vendor = null, onSave,onClose,onVendorAdded }) => {
  const [formData, setFormData] = useState({
    vendor_name: "",
    vendor_contact_number: "",
    vendor_address: "",
    total_amount: "",
    vendor_bill: null,
  });
  const inputRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (vendor) {
      setFormData({
        vendor_name: vendor.vendor_name || "",
        vendor_contact_number: vendor.vendor_contact_number || "",
        vendor_address: vendor.vendor_address || "",
        total_amount: vendor.total_amount || "",
        vendor_bill: null,
      });
    }
  }, [vendor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData((prev) => ({ ...prev, vendor_bill: file }));

    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.vendor_name ||
      !formData.vendor_contact_number ||
      !formData.total_amount
    ) {
      alert("Please fill in all required fields");
      return;
    }

    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(formData.vendor_contact_number)) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }

    try {
      const data = new FormData();
      data.append("vendor_name", formData.vendor_name);
      data.append("vendor_contact_number", formData.vendor_contact_number);
      data.append("vendor_address", formData.vendor_address);
      data.append("total_amount", formData.total_amount);
      if (formData.vendor_bill)
        data.append("vendor_bill", formData.vendor_bill);

      let response;
      if (vendor && vendor.vendor_id) {
        response = await axios.put(
          `http://localhost:5000/api/vendors/${vendor.vendor_id}`,
          data,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
      } else {
        response = await axios.post("http://localhost:5000/api/vendors", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      onClose();
      onVendorAdded();
      onSave && onSave(response.data);

      if (!vendor) {
        setFormData({
          vendor_name: "",
          vendor_contact_number: "",
          vendor_address: "",
          total_amount: "",
          vendor_bill: null,
        });
        setImagePreview(null);
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred. Please try again.");
    }
  };
  const handleRemove = () => {
    // revoke object URL and clear state
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    // clear file input so user can re-upload same file if needed
    if (inputRef.current) inputRef.current.value = "";
  };
  return (
    <div className="max-w-4xl mx-auto p-6 rounded-2xl shadow-xl bg-gradient-to-br from-blue-50 to-purple-100 backdrop-blur-md border border-blue-200">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">
        {vendor ? "Edit Vendor" : "Add New Vendor"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {/* Vendor Name */}
          <div>
            <label className="block text-sm font-medium text-gray-800">
              Vendor Name *
            </label>
            <input
              type="text"
              name="vendor_name"
              value={formData.vendor_name}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-blue-300 rounded-md bg-white shadow-sm focus:ring-2 focus:ring-blue-400"
              required
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="block text-sm font-medium text-gray-800">
              Mobile Number *
            </label>
            <input
              type="text"
              name="vendor_contact_number"
              value={formData.vendor_contact_number}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-blue-300 rounded-md bg-white shadow-sm focus:ring-2 focus:ring-blue-400"
              required
              maxLength={10}
              placeholder="10-digit number"
            />
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-800">
              Address
            </label>
            <textarea
              name="vendor_address"
              value={formData.vendor_address}
              onChange={handleChange}
              rows={2}
              className="mt-1 block w-full p-2 border border-blue-300 rounded-md bg-white shadow-sm focus:ring-2 focus:ring-blue-400"
            ></textarea>
          </div>

          {/* Total Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-800">
              Total Amount (₹) *
            </label>
            <input
              type="number"
              name="total_amount"
              value={formData.total_amount}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="mt-1 block w-full p-2 border border-blue-300 rounded-md bg-white shadow-sm focus:ring-2 focus:ring-blue-400"
              required
            />
          </div>

          {/* Bill Upload */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Bill (PDF or Image)
            </label>
            
            {imagePreview ? (
        <div className="flex flex-col items-start">
          {/* wrapper must be relative so the button can be positioned on top-right */}
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="Bill preview"
              className="max-h-40 w-40 rounded-lg object-cover block"
            />

            {/* top-right remove button */}
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Remove image"
              title="Remove"
              className="absolute top-2 right-2 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white/90 dark:bg-gray-800 text-gray-700 shadow hover:bg-red-600 hover:text-white transition ring-1 ring-white"
            >
              {/* simple X svg (no external icon lib required) */}
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* choose another below image (looks like standard button) */}
          <div className="mt-2 flex gap-2 items-center">
            <label
              htmlFor="vendor_bill"
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg shadow hover:bg-blue-700 cursor-pointer transition text-center"
            >
              Choose Another
            </label>
            <input
              id="vendor_bill"
              ref={inputRef}
              type="file"
              name="vendor_bill"
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png"
            />
          </div>
        </div>
      ): (
              <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-blue-400 rounded-lg cursor-pointer bg-white/70 backdrop-blur-md hover:bg-blue-50 transition">
                <svg
                  className="w-12 h-12 text-blue-500 mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 20 16"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                  />
                </svg>
                <p className="mb-1 text-sm text-blue-600">
                  <span className="font-semibold">Click to upload</span> 
                </p>
                <p className="text-xs text-blue-400">PDF, PNG, JPG (MAX. 5MB)</p>
                <input
                  type="file"
                  name="vendor_bill"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </label>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition shadow-md"
          >
            {vendor ? "Update Vendor" : "Add Vendor"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VendorForm;