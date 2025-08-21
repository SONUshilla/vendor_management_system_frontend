"use client";
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from "next/navigation";
import VendorForm from '@/components/VendorForm';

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
      vendor.vendor_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.total_amount.toString().includes(searchTerm);
    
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
       <title>Vendor List</title>
      <div className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h1 className="text-3xl font-bold text-white lg:flex items-center  ">
              <span className="whitespace-nowrap">Vendor List</span>
            </h1>

            <div className="flex flex-col justify-end md:flex-row w-full gap-3">
              {/* Search Input */}
              
 <div className='flex gap-4 justify-end'>
               {/* Filter Button */}
               <button
                onClick={() => setShowFilterPanel(!showFilterPanel)}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700 transition flex items-center border border-gray-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                <span className='hidden md:block'>Filter</span>
              </button>

              <button
                onClick={() => setShowVendorForm(true)}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg hover:from-cyan-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                    clipRule="evenodd"
                  />
                </svg>
                Add Vendor
              </button>
 </div>
              <div className="relative ">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                      clipRule="evenodd"
                    />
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

            </div>
          </div>

          {/* Filter Panel */}
          {showFilterPanel && (
            <div className="bg-gray-800 p-4 rounded-lg mb-6 border border-gray-700 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-white">
                  Filter Options
                </h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Clear Filters
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Status
                  </label>
                  <div className="flex space-x-2">
                    {["All", "Pending", "Paid", "Partial"].map((status) => (
                      <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                          statusFilter === status
                            ? "bg-cyan-600 text-white"
                            : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Min Amount
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">₹</span>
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
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Max Amount
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400">₹</span>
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
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Mobile
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Address
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800 divide-y divide-gray-700 ">
                  {filteredVendors.map((vendor, index) => (
                    <tr
                      key={vendor.vendor_id}
                      onClick={() =>
                        router.push(`/vendors/${vendor.vendor_id}`)
                      }
                      className={`hover:bg-gray-750 transition-colors duration-200 cursor-pointer hover:bg-gray-900 ${
                        index % 2 === 0 ? "bg-gray-800" : "bg-gray-800/50"
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                        {vendor.vendor_name.toUpperCase()}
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
                        <span className="font-mono">
                        ₹{vendor.total_amount?.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusStyle(
                            vendor.status
                          )}`}
                        >
                          {vendor.status?.charAt(0).toUpperCase() +
                            vendor.status?.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredVendors.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-16 w-16 mx-auto text-gray-500 mb-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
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
              <div className="bg-transparent p-6 rounded-xl shadow-2xl w-full max-w-4xl border border-none">
                <button
                  onClick={() => setShowVendorForm(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl transition-colors duration-200"
                >
                  ✖
                </button>
                <VendorForm
                  onClose={() => setShowVendorForm(false)}
                  onVendorAdded={() => {
                    const fetchVendors = async () => {
                      try {
                        const response = await axios.get(
                          "http://localhost:5000/api/vendors"
                        );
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



export default VendorList;