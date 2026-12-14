"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Vendor {
    id: number;
    businessName: string;
    ownerName: string;
    email: string;
    phoneNumber: string;
    category: string;
    applicantType: string;
    businessAddress: string;
    location: string;
    yearEstablished: number | null;
    businessLogo: string | null;
    description: string;

    instagram: string | null;
    facebook: string | null;
    tiktok: string | null;
    website: string | null;

    ownerRole: string | null;
    alternativePhone: string | null;

    licenseNumber: string | null;
    licenseExpiryDate: string | null;
    licenseDocument: string | null;
    tinDocument: string | null;
    registrationDocument: string | null;
    verificationDocType: string | null;
    verificationDocument: string | null;

    serviceName: string;
    serviceDescription: string;
    minimumPrice: number | null;
    maximumPrice: number | null;
    pricingMethod: string;
    serviceAreas: string | null;

    portfolioTitle: string | null;
    portfolioDescription: string | null;
    portfolioImage: string | null;
    portfolioImages: string[] | null;
    portfolioUrl: string | null;
    yearsExperience: number | null;
    eventsCompleted: number | null;

    availabilityDays: string | null;
    availabilityHours: string | null;
    maxEventsPerDay: number | null;
    advanceBookingDays: number | null;
    cancellationPolicy: string | null;
    travelsOutsideCity: boolean | null;

    status: string;
    createdAt: string;
}

export default function AdminVendorPage() {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [showDetails, setShowDetails] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingVendorId, setUpdatingVendorId] = useState<number | null>(null);
    const [deletingVendorId, setDeletingVendorId] = useState<number | null>(null);
    const router = useRouter();

    useEffect(() => {
        async function fetchVendors() {
            const token = localStorage.getItem("everafterAdminToken");

            if (!token) {
                router.replace("/admin/login");
                return;
            }
            try {
                const response = await fetch("http://localhost:5000/api/admin/vendors", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });
                const data = await response.json();

                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem("everafterAdminToken");
                    router.replace("/admin/login");
                    return;
                }
                if (!response.ok) {
                    throw new Error(data.message || "Unable to load vendors.");
                }
                setVendors(data.vendors);
            } catch (error) {
                console.error("Failed to fetch vendors:", error);
                setError("Unable to load vendors. Please try again.");
            } finally {
                setLoading(false);
            }
        }
        fetchVendors();
    }, [router]);

    async function handleStatusChange(
        vendorId: number,
        status: "Approved" | "Rejected"
    ) {
        const token = localStorage.getItem("everafterAdminToken");
        if (!token) {
            router.replace("/admin/login");
            return;
        }
        setUpdatingVendorId(vendorId);
        setError("");

        try {
            const response = await fetch(`http://localhost:5000/api/admin/vendors/${vendorId}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status }),
            });
            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem("everafterAdminToken");
                router.replace("/admin/login");
                return;
            } 
            if (!response.ok) {
                throw new Error(data.message || "Unable to update vendor status.");
            }
            setVendors((previousVendors) =>
              previousVendors.map((vendor) =>
                 vendor.id === vendorId
                    ? { ...vendor, status: data.vendor.status }
                    : vendor));
        } catch (error) {
            console.error("Failed to update vendor status:", error);
            setError(
                error instanceof Error
                   ?error.message
                   : "Unable to update vendor status."
            );
        } finally {
            setUpdatingVendorId(null);
        }
    }

    async function handleDeleteVendor(vendorId: number) {
    const confirmed = window.confirm(
        "Are you sure you want to permanently delete this vendor account?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("everafterAdminToken");

    if (!token) {
        router.replace("/admin/login");
        return;
    }

    setDeletingVendorId(vendorId);
    setError("");

    try {
        const response = await fetch(
            `http://localhost:5000/api/admin/vendors/${vendorId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("everafterAdminToken");
            router.replace("/admin/login");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to delete vendor.");
        }

        setVendors((previousVendors) =>
            previousVendors.filter((vendor) => vendor.id !== vendorId)
        );

    } catch (error) {
        console.error("Failed to delete vendor:", error);

        setError(
            error instanceof Error
                ? error.message
                : "Unable to delete vendor."
        );
    } finally {
        setDeletingVendorId(null);
    }
}

async function openVendorDocument(
    vendorId: number,
    field:
        | "licenseDocument"
        | "tinDocument"
        | "registrationDocument"
        | "verificationDocument"
) {
    const token = localStorage.getItem("everafterAdminToken");

    if (!token) {
        router.replace("/admin/login");
        return;
    }

    const documentWindow = window.open("about:blank", "_blank");

    if (!documentWindow) {
        setError("Please allow pop-ups to open vendor documents.");
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/api/admin/vendors/${vendorId}/documents/${field}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        if (response.status === 401 || response.status === 403) {
            documentWindow.close();
            localStorage.removeItem("everafterAdminToken");
            router.replace("/admin/login");
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to open this document.");
        }

        const file = await response.blob();
        const fileUrl = URL.createObjectURL(file);

        documentWindow.location.href = fileUrl;
    } catch (error) {
        documentWindow.close();

        setError(
            error instanceof Error
                ? error.message
                : "Unable to open document."
        );
    }
}


    return (
        <main className="min-h-screen bg-[#F9F7F0] px-6 py-16">
            <div className="mx-auto max-w-6xl">
                <div className="text-center">
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#C9A227]">
                        Admin Panel
                    </p>
                    <h1 className="mt-4 text-4xl font-bold text-[#2B2B2B]">
                        Manage Vendors
                    </h1>
                    <p className="mx-auto mt-4 max-w-xl text-gray-600">
                        View and manage registered wedding vendors.
                    </p>
                </div>
                {error && (
                    <p className="mt-8 rounded-xl bg-red-50 p-4 text-center text-red-600">
                        {error}
                    </p>
                )}
                {loading ? (
                    <p className="mt-10 text-center text-gray-500">
                        Loading registered vendors...
                    </p>
                ) : vendors.length === 0 ? (
                    <div className="mt-10 rounded-2xl border border-[#E8E1CC] bg-white p-8 text-center shadow-sm">
                        <h2 className="text-xl font-bold text-[#2B2B2B]">
                            No Vendor Yet
                        </h2>
                        <p className="mt-2 text-gray-600">
                                Registered vendors will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-10 space-y-8">
                        {vendors.map((vendor) => (
                            <div
                               key={vendor.id}
                               className="rounded-2xl border border-[#E8E1CC] bg-white p-8 shadow-sm">
                                <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                                    <div className="w-full">
                                        <p className="text-sm font-semibold text-[#C9A227]">
                                            Registered Vendor
                                        </p>
                                        <h2 className="mt-2 text-2xl font-bold text-[#2B2B2B]">
                                            {vendor.businessName}
                                        </h2>
                                        <p className="mt-3 text-sm font-semibold">
                                            Status:{" "}
                                            <span className= {
                                               vendor.status === "Approved"
                                                  ? "text-green-600"
                                                  : vendor.status === "Rejected"
                                                  ? "text-red-600"
                                                  : "text-yellow-600"}>
                                                     {vendor.status}
                                            </span>
                                        </p>
                                        <div className="mt-4 space-y-2 text-gray-600">
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Owner:</span>{" "}
                                                {vendor.ownerName}
                                            </p>
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Email:</span>{" "}
                                                {vendor.email}
                                            </p>
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Phone:</span>{" "}
                                                {vendor.phoneNumber}
                                            </p>
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Category:</span>{" "}
                                                {vendor.category}
                                            </p>
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Location:</span>{" "}
                                                {vendor.location || "Not provided"}
                                            </p>
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Services:</span>{" "}
                                                {vendor.serviceName || "Not provided"}
                                            </p>
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Services Description:</span>{" "}
                                                {vendor.serviceDescription || "Not provided"}
                                            </p>
                                            <p>
                                                <span className="font-medium text-[#2B2B2B]">Service Price:</span>{" "}
                                                {vendor.minimumPrice || "Not provided"}
                                            </p>
                                        </div>
                                        <div className="mt-6 border-t border-[#E8E1CC] pt-6">
                                            <h3 className="text-lg font-semibold text-[#2B2B2B]">
                                                Portfolio
                                            </h3>
                                            <p className="mt-3 text-gray-600">
                                                <span className="font-medium text-[#2B2B2B]">Project:</span>{" "}
                                                {vendor.portfolioTitle || "Not provided"}
                                            </p>
                                            <p className="mt-2 text-gray-600">
                                                <span className="font-medium text-[#2B2B2B]">Description:</span>{" "}
                                                {vendor.portfolioDescription || "Not provided"}
                                            </p>
                                            {vendor.portfolioImage && (
                                                <div className="mt-4 overflow-hidden rounded-xl border border-[#E8E1CC]">
                                                    <img src={`http://localhost:5000/uploads/portfolio/${vendor.portfolioImage}`} alt= "Portfolio" className="h-32 w-32 rounded-lg object-cover" />
                                                </div>
                                            )}
                                            <button
                                               type="button"
                                               onClick={() =>
                                                 setShowDetails(
                                                    showDetails === vendor.id
                                                        ?null
                                                        :vendor.id
                                                 )
                                               }className="mt-6 rounded-full border border-[#C9A227] px-6 py-3 font-medium text-[#C9A227] hover:bg-[#FAF9F6]">
                                                 {showDetails === vendor.id
                                                    ? "Hide Vendor Details"
                                                    : "View Vendor Details"}
                                            </button>
                                            
{showDetails === vendor.id && (
    <div className="mt-6 rounded-2xl border border-[#E8E1CC] bg-[#F9F7F0] p-6">
        <h3 className="text-lg font-semibold text-[#2B2B2B]">
            Vendor Details
        </h3>

        {/* Applicant Information */}
        <div className="mt-5">
            <h4 className="font-semibold text-[#2B2B2B]">Applicant Information</h4>
            <div className="mt-3 space-y-2 text-gray-600">
                <p>Applicant Type: {vendor.applicantType || "Not provided"}</p>
                <p>Business Name: {vendor.businessName || "Not provided"}</p>
                <p>Owner Name: {vendor.ownerName || "Not provided"}</p>
                <p>Owner Role: {vendor.ownerRole || "Not provided"}</p>
                <p>Email: {vendor.email}</p>
                <p>Phone: {vendor.phoneNumber}</p>
                <p>Alternative Phone: {vendor.alternativePhone || "Not provided"}</p>
                <p>Category: {vendor.category}</p>
                <p>Business Address: {vendor.businessAddress || "Not provided"}</p>
                <p>Location: {vendor.location || "Not provided"}</p>
                <p>Year Established: {vendor.yearEstablished ?? "Not provided"}</p>
                <p>Description: {vendor.description || "Not provided"}</p>
                <div><p className="font-medium">Business Logo:</p>
                {vendor.businessLogo ? (
                <img
                  src={`http://localhost:5000/uploads/portfolio/${vendor.businessLogo}`}
                  alt={`${vendor.businessName} logo`}
                  className="mt-2 h-24 w-24 rounded-lg border border-[#E8E1CC] object-contain"
              />
              ) : (
               <p>Not uploaded</p>
              )}
             </div>
            </div>
        </div>

        {/* Social Media */}
        <div className="mt-6 border-t border-[#E8E1CC] pt-5">
            <h4 className="font-semibold text-[#2B2B2B]">Social Media & Website</h4>
            <div className="mt-3 space-y-2 text-gray-600">
                <p>Instagram: {vendor.instagram || "Not provided"}</p>
                <p>Facebook: {vendor.facebook || "Not provided"}</p>
                <p>TikTok: {vendor.tiktok || "Not provided"}</p>
                <p>Website: {vendor.website || "Not provided"}</p>
            </div>
        </div>

        {/* Legal Verification */}
        <div className="mt-6 border-t border-[#E8E1CC] pt-5">
            <h4 className="font-semibold text-[#2B2B2B]">Legal Verification</h4>
            <div className="mt-3 space-y-2 text-gray-600">
                <p>License Number: {vendor.licenseNumber || "Not provided"}</p>
                <p>License Expiry Date: {vendor.licenseExpiryDate || "Not provided"}</p>
                <p>Verification Document Type: {vendor.verificationDocType || "Not provided"}</p>
                <p>License Document: {vendor.licenseDocument || "Not uploaded"}</p>
                <div className="space-y-2">
                    {[
                        { label: "License Document", field: "licenseDocument" as const, file: vendor.licenseDocument },
                        { label: "TIN Document", field: "tinDocument" as const, file: vendor.tinDocument },
                        { label: "Registration Document", field: "registrationDocument" as const, file: vendor.registrationDocument },
                        { label:"Verification Document", field: "verificationDocument" as const, file: vendor.verificationDocument },
                    ].map((document) => (
                        <p key={document.field}>
                            {document.label}:{" "}
                            {document.file ? (
                                <button
                                   type="button"
                                   onClick={() =>
                                     openVendorDocument(vendor.id, document.field)
                                   }
                                   className="font-medium text-[#C9A227] underline hover:text-[#2B2B2B]">
                                    View Document
                                </button>
                            ) : (
                                "Not uploaded"
                            )}
                        </p>
                    ))}
                </div>
            </div>
        </div>

        {/* Services & Pricing */}
        <div className="mt-6 border-t border-[#E8E1CC] pt-5">
            <h4 className="font-semibold text-[#2B2B2B]">Services & Pricing</h4>
            <div className="mt-3 space-y-2 text-gray-600">
                <p>Service Name: {vendor.serviceName || "Not provided"}</p>
                <p>Service Description: {vendor.serviceDescription || "Not provided"}</p>
                <p>Pricing Method: {vendor.pricingMethod || "Not provided"}</p>
                <p>Minimum Price: {vendor.minimumPrice ?? "Not provided"}</p>
                <p>Maximum Price: {vendor.maximumPrice ?? "Not provided"}</p>
                <p>Service Areas: {vendor.serviceAreas || "Not provided"}</p>
            </div>
        </div>

        {/* Portfolio & Experience */}
        <div className="mt-6 border-t border-[#E8E1CC] pt-5">
            <h4 className="font-semibold text-[#2B2B2B]">Portfolio & Experience</h4>
            <div className="mt-3 space-y-2 text-gray-600">
                <p>Portfolio Title: {vendor.portfolioTitle || "Not provided"}</p>
                <p>Portfolio Description: {vendor.portfolioDescription || "Not provided"}</p>
                <div>
                    <p className="font-medium">Portfolio Images:</p>
                    {vendor.portfolioImages && vendor.portfolioImages.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-3">
                            {vendor.portfolioImages.map((image, index) => (
                                <img key={index} src={`http://localhost:5000/uploads/portfolio/${image}`} alt={`Portfolio image ${index + 1}`} className="h-32 w-32 rounded-lg border border-[#E8E1CC] object-cover"/>
                            ))}
                        </div>
                    ) : (
                        <p>Not uploaded</p>
                    )}
                </div>
                <p>Portfolio URL: {vendor.portfolioUrl || "Not provided"}</p>
                <p>Years of Experience: {vendor.yearsExperience ?? "Not provided"}</p>
                <p>Events Completed: {vendor.eventsCompleted ?? "Not provided"}</p>
            </div>
        </div>

        {/* Availability */}
        <div className="mt-6 border-t border-[#E8E1CC] pt-5">
            <h4 className="font-semibold text-[#2B2B2B]">Availability & Policies</h4>
            <div className="mt-3 space-y-2 text-gray-600">
                <p>Available Days: {vendor.availabilityDays || "Not provided"}</p>
                <p>Available Hours: {vendor.availabilityHours || "Not provided"}</p>
                <p>Maximum Events Per Day: {vendor.maxEventsPerDay ?? "Not provided"}</p>
                <p>Advance Booking Days: {vendor.advanceBookingDays ?? "Not provided"}</p>
                <p>Cancellation Policy: {vendor.cancellationPolicy || "Not provided"}</p>
                <p>Travels Outside City: {vendor.travelsOutsideCity === null ? "Not provided" : vendor.travelsOutsideCity ? "Yes" : "No"}</p>
            </div>
        </div>
    </div>
)}

                                        </div>
                                    </div>
                                    <div className="mt-4 flex flex-col gap-3 sm:flex-row md:flex-col">
                                       {vendor.status === "Pending" && (
                                          <>
                                             <button
                                                 type="button"
                                                 onClick={() => handleStatusChange(vendor.id, "Approved")}
                                                 disabled={updatingVendorId !== null || deletingVendorId !== null}
                                                 className="rounded-full bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                             >
                                                {updatingVendorId === vendor.id
                                                    ? "Updating..."
                                                    : "Approve Vendor"}
                                             </button>

                                             <button
                                                type="button"
                                                onClick={() => handleStatusChange(vendor.id, "Rejected")}
                                                disabled={updatingVendorId !== null || deletingVendorId !== null}
                                                className="rounded-full bg-red-600 px-6 py-3 font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                              >
                                                   Reject Vendor
                                              </button>
                                            </>
                                            )}

                                            <button
                                               type="button"
                                               onClick={() => handleDeleteVendor(vendor.id)}
                                               disabled={updatingVendorId !== null || deletingVendorId !== null}
                                               className="rounded-full border border-red-600 px-6 py-3 font-medium text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                                            >
                                               {deletingVendorId === vendor.id
                                                   ? "Deleting..."
                                                   : "Delete Vendor"}
                                            </button>
                                 </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}