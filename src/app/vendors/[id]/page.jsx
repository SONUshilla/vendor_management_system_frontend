// src/app/vendors/[id]/page.jsx
import VendorDetails from "../../../components/VendorDetails";
export default async function VendorPage({ params }) {
    const { id } = await params;
  
    const res = await fetch(`http://localhost:5000/api/vendors/${id}`, {
        cache: "no-store",
      });
    const vendor = await res.json();
    console.log(vendor);
  
    return (
      <div>
        <VendorDetails vendor={vendor} />
      </div>
    );
  }
  