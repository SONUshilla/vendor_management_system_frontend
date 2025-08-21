"use client";
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from "next/navigation";

const VendorList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [vendors, setVendorData] = useState([]);
  const [showVendorForm, setShowVendorForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState();
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const router = useRouter();

  const filteredVendors = vendors.filter(vendor => {
    // Search term filtering
    const searchMatch = 
      vendor.vendor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.vendor_contact_number.includes(searchTerm) ||
      vendor.vendor.total_amount?.toLocaleString().includes(searchTerm);
    
    // Status filtering
    const statusMatch = statusFilter === 'All' || vendor.status === statusFilter;
    
    // Amount range filtering
    const amount = parseFloat(vendor.total_amount);
    const minAmountMatch = minAmount === '' || amount >= parseFloat(minAmount);
    const maxAmountMatch = maxAmount === '' || amount <= parseFloat(maxAmount);
    
    return searchMatch && statusMatch && minAmountMatch && maxAmountMatch;
  });

  const getStatusStyle = (status) => {
    switch(status?.toLowerCase()) {
      case 'paid':
        return 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20';
      case 'pending':
        return 'bg-rose-500/10 text-rose-700 border border-rose-500/20';
      case 'partial':
        return 'bg-amber-500/10 text-amber-700 border border-amber-500/20';
      default:
        return 'bg-gray-500/10 text-gray-700 border border-gray-500/20';
    }
  };

  useEffect(() => {
    const fetchVendors = async () => {
      setLoading(true);
      try {
        const response = await axios.get("http://localhost:5000/api/vendors");
        setVendorData(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching vendor data:", err);
        setError("Failed to load vendors. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, []);

  const clearFilters = () => {
    setStatusFilter('All');
    setMinAmount('');
    setMaxAmount('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950">
      {/* Modern Header */}
      <header className="bg-gradient-to-r from-gray-800 to-gray-900 border-b border-gray-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-4 text-2xl font-bold text-white">VendorHub</div>
            </div>
            <div className="flex items-center">
              <div className="relative">
                <button className="p-2 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h1 className="text-3xl font-bold text-white flex items-center">
              Vendor Management
            </h1>

            <div className="flex flex-col md:flex-row w-full md:w-auto gap-3">
              {/* Search Input */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search by name, mobile, address, or amount..."
                  className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              {/* Filter Button */}
              <button
                onClick={() => setShowFilterPanel(!showFilterPanel)}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition flex items-center border border-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filters
              </button>

              <button
                onClick={() => setShowVendorForm(true)}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
                Add Vendor
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilterPanel && (
            <div className="bg-gray-800 p-4 rounded-lg mb-6 border border-gray-700 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-white">Filter Options</h3>
                <button 
                  onClick={clearFilters}
                  className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Clear Filters
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                  <div className="flex space-x-2">
                    {['All', 'Pending', 'Paid', 'Partial'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition ${statusFilter === status 
                          ? 'bg-cyan-600 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Min Amount</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">$</span>
                    </div>
                    <input
                      type="number"
                      placeholder="Min"
                      className="pl-8 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent w-full"
                      value={minAmount}
                      onChange={(e) => setMinAmount(e.target.value)}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Max Amount</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">$</span>
                    </div>
                    <input
                      type="number"
                      placeholder="Max"
                      className="pl-8 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent w-full"
                      value={maxAmount}
                      onChange={(e) => setMaxAmount(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-400 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cyan-500"></div>
              <p className="mt-4 text-gray-400">Loading vendors...</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-gray-800 rounded-xl shadow-2xl border border-gray-700">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-750">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Mobile</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Address</th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Total Amount</th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700">
                  {filteredVendors.map((vendor, index) => (
                    <tr 
                      key={vendor.vendor_id} 
                      onClick={() => router.push(`/vendors/${vendor.vendor_id}`)}
                      className={`hover:bg-gray-750 transition-colors duration-200 cursor-pointer ${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-800/50'}`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                        {vendor.vendor_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {vendor.vendor_contact_number}
                      </td>
                      <td className="px-6 py-4 max-w-xs text-sm text-gray-300">
                        <div className="truncate" title={vendor.vendor_address}>
                          {vendor.vendor_address}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-white">
                        <span className="font-mono">{vendor.total_amount?.toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusStyle(vendor.status)}`}>
                          {vendor.status?.charAt(0).toUpperCase() + vendor.status?.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredVendors.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {vendors.length === 0 
                    ? "No vendors available. Add your first vendor!" 
                    : "No vendors found. Try adjusting your filters."}
                </div>
              )}
            </div>
          )}

          {showVendorForm && (
            <div className="fixed inset-0 backdrop-blur-sm bg-black/70 flex items-center justify-center z-50 p-4">
              <div className="bg-gray-800 p-6 rounded-xl shadow-2xl w-full max-w-4xl border border-gray-700">
                <button
                  onClick={() => setShowVendorForm(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl transition-colors duration-200"
                >
                  ✖
                </button>
                <AddVendor 
                  onClose={() => setShowVendorForm(false)} 
                  onVendorAdded={() => {
                    const fetchVendors = async () => {
                      try {
                        const response = await axios.get("http://localhost:5000/api/vendors");
                        setVendorData(response.data);
                      } catch (err) {
                        console.error("Error fetching vendor data:", err);
                      }
                    };
                    fetchVendors();
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AddVendor = ({ onClose, onVendorAdded }) => {
  const [formData, setFormData] = useState({
    vendor_name: "",
    vendor_contact_number: "",
    vendor_address: "",
    total_amount: "",
    paid_amount: "",
    vendor_bill: null,
  });
  const [billPreview, setBillPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      vendor_bill: file,
    }));

    // Create preview for images
    if (file.type.includes('image')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setBillPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
      setBillPreview('pdf');
    } else {
      setBillPreview('unknown');
    }
  };

  const removeBill = () => {
    setFormData((prev) => ({
      ...prev,
      vendor_bill: null,
    }));
    setBillPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.vendor_name || !formData.vendor_contact_number || !formData.total_amount) {
      alert("Please fill in all required fields");
      return;
    }

    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(formData.vendor_contact_number)) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }

    setIsUploading(true);
    
    try {
      // Calculate status based on amounts
      const total = parseFloat(formData.total_amount);
      const paid = formData.paid_amount ? parseFloat(formData.paid_amount) : 0;
      let status = 'pending';
      
      if (paid >= total) {
        status = 'paid';
      } else if (paid > 0) {
        status = 'partial';
      }

      // Create FormData for file upload
      const submitData = new FormData();
      submitData.append('vendor_name', formData.vendor_name);
      submitData.append('vendor_contact_number', formData.vendor_contact_number);
      submitData.append('vendor_address', formData.vendor_address);
      submitData.append('total_amount', total);
      submitData.append('paid_amount', paid);
      submitData.append('status', status);
      if (formData.vendor_bill) {
        submitData.append('vendor_bill', formData.vendor_bill);
      }

      const response = await axios.post("http://localhost:5000/api/vendors", submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log(response.data);
      
      // Reset form
      setFormData({
        vendor_name: "",
        vendor_contact_number: "",
        vendor_address: "",
        total_amount: "",
        paid_amount: "",
        vendor_bill: null,
      });
      setBillPreview(null);
      
      if (onVendorAdded) onVendorAdded();
      if (onClose) onClose();
    } catch (error) {
      console.error("Error adding vendor:", error);
      alert("Failed to add vendor. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 rounded-2xl shadow-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700">
      <h1 className="text-2xl font-bold mb-6 text-white">Add New Vendor</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vendor_name" className="block text-sm font-medium text-gray-300">
              Vendor Name *
            </label>
            <input
              type="text"
              id="vendor_name"
              name="vendor_name"
              value={formData.vendor_name}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white shadow-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              required
            />
          </div>

          <div>
            <label htmlFor="vendor_contact_number" className="block text-sm font-medium text-gray-300">
              Mobile Number *
            </label>
            <input
              type="text"
              id="vendor_contact_number"
              name="vendor_contact_number"
              value={formData.vendor_contact_number}
              onChange={handleChange}
              className="mt-1 block w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white shadow-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              required
              maxLength={10}
              placeholder="10-digit number"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="vendor_address" className="block text-sm font-medium text-gray-300">
              Address
            </label>
            <textarea
              id="vendor_address"
              name="vendor_address"
              value={formData.vendor_address}
              onChange={handleChange}
              rows="2"
              className="mt-1 block w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white shadow-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            ></textarea>
          </div>

          <div>
            <label htmlFor="total_amount" className="block text-sm font-medium text-gray-300">
              Total Amount ($) *
            </label>
            <input
              type="number"
              id="total_amount"
              name="total_amount"
              value={formData.total_amount}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="mt-1 block w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white shadow-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
              required
            />
          </div>

          <div>
            <label htmlFor="paid_amount" className="block text-sm font-medium text-gray-300">
              Paid Amount ($)
            </label>
            <input
              type="number"
              id="paid_amount"
              name="paid_amount"
              value={formData.paid_amount}
              onChange={handleChange}
              min="0"
              step="0.01"
              className="mt-1 block w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-white shadow-sm focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="vendor_bill" className="block text-sm font-medium text-gray-300 mb-2">
              Bill (PDF or Image)
            </label>

            <label
              htmlFor="vendor_bill"
              className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-cyan-500 rounded-lg cursor-pointer bg-gray-700/50 hover:bg-gray-700 transition"
            >
              <svg
                className="w-12 h-12 text-cyan-500 mb-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 20 16"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                />
              </svg>
              <p className="mb-1 text-sm text-cyan-400">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-cyan-500">PDF, PNG, JPG (MAX. 5MB)</p>
              <input
                id="vendor_bill"
                type="file"
                name="vendor_bill"
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
              />
            </label>
            
            {/* Bill Preview */}
            {billPreview && (
              <div className="mt-4 p-4 border border-gray-600 rounded-lg bg-gray-700">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium text-gray-300">Bill Preview</h3>
                  <button 
                    type="button"
                    onClick={removeBill}
                    className="text-rose-500 hover:text-rose-400 text-sm"
                  >
                    Remove
                  </button>
                </div>
                
                {billPreview === 'pdf' ? (
                  <div className="flex items-center justify-center p-4 border border-gray-600 rounded bg-gray-600">
                    <div className="text-center">
                      <svg className="w-12 h-12 mx-auto text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                      </svg>
                      <p className="mt-2 text-sm text-gray-400">PDF file uploaded</p>
                      <p className="text-xs text-gray-500">{formData.vendor_bill.name}</p>
                    </div>
                  </div>
                ) : billPreview === 'unknown' ? (
                  <div className="text-center p-4 border border-gray-600 rounded bg-gray-600">
                    <p className="text-sm text-gray-400">File format not supported for preview</p>
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <img 
                      src={billPreview} 
                      alt="Bill preview" 
                      className="max-h-64 rounded border border-gray-600"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isUploading}
            className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? 'Uploading...' : 'Add Vendor'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VendorList;