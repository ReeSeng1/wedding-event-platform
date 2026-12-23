
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Vendor {
    id: number;
    businessName: string;
    category: string;
    location: string;
    description?: string;

    businessLogo?: string;
    yearEstablished?: number;
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    website?: string;

    serviceName?: string;
    serviceDescription?: string;
    minimumPrice?: string;
    maximumPrice?: string;
    pricingMethod?: string;
    serviceAreas?: string[];

    portfolioTitle?: string;
    portfolioDescription?: string;
    portfolioImage?: string;
    portfolioImages?: string[];
    workGalleryImages: string[];
    portfolioUrl?: string;

    yearsExperience?: number;
    eventsCompleted?: number;

    availabilityDays?: string[];
    availabilityHours?: string;
    cancellationPolicy?: string;
}

export default function CakeVendorDetailsPage() {
    const params = useParams();
    const router = useRouter();

    const id = params.id as string;

    const [vendor, setVendor] = useState<Vendor | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchVendor = async () => {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/vendors/public/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to fetch vendor.");
                }

                setVendor(data.vendor);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchVendor();
        }
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
                <p className="text-[#2B2B2B]">Loading vendor details...</p>
            </div>
        );
    }

    if (error || !vendor) {
        return (
            <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center gap-4">
                <p className="text-red-600">
                    {error || "Vendor not found."}
                </p>

                <button
                    onClick={() => router.back()}
                    className="rounded-full bg-[#C9A227] px-6 py-3 text-white"
                >
                    Go Back
                </button>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#FAF9F6] px-6 py-10">
            <div className="mx-auto max-w-5xl">

                <button
                    onClick={() => router.back()}
                    className="mb-8 text-[#C9A227] hover:underline"
                >
                    ← Back to Cakes
                </button>

                <div className="rounded-2xl border border-[#E8E1CC] bg-white p-8 shadow-sm">

                    <h1 className="text-3xl font-bold text-[#2B2B2B]">
                        {vendor.businessName}
                    </h1>

                    <p className="mt-2 text-gray-500">
                        {vendor.category} · {vendor.location}
                    </p>

                    <div className="mt-8">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            About the Business
                        </h2>

                        <p className="mt-3 text-gray-600">
                            {vendor.description || "No description provided."}
                        </p>

                        <p className="mt-3 text-gray-600">
                            Year Established: {vendor.yearEstablished ?? "Not provided"}
                        </p>
                    </div>

                    <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            Services & Pricing
                        </h2>

                        <p className="mt-3 text-gray-600">
                            Service: {vendor.serviceName || "Not provided"}
                        </p>

                        <p className="mt-2 text-gray-600">
                            {vendor.serviceDescription || "No service description provided."}
                        </p>

                        <p className="mt-3 text-gray-600">
                            Minimum Price: {vendor.minimumPrice || "Not provided"}
                        </p>

                        <p className="mt-2 text-gray-600">
                            Maximum Price: {vendor.maximumPrice || "Not provided"}
                        </p>

                        <p className="mt-2 text-gray-600">
                            Pricing Method: {vendor.pricingMethod || "Not provided"}
                        </p>
                    </div>

                    <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            Experience
                        </h2>

                        <p className="mt-3 text-gray-600">
                            Years of Experience: {vendor.yearsExperience ?? "Not provided"}
                        </p>

                        <p className="mt-2 text-gray-600">
                            Events Completed: {vendor.eventsCompleted ?? "Not provided"}
                        </p>
                    </div>
                    
                    <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            Our Portfolio
                        </h2>
                        <p className="mt-2 text-gray-500">
                            Explore our previous work and wedding cake designs.
                        </p>
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {(vendor.portfolioImages?.length
                                ? vendor.portfolioImages
                                : vendor.portfolioImage
                                ? [vendor.portfolioImage]
                                : []
                               ).map((image, index) => (
                               <div
                                    key={index}
                                    className="overflow-hidden rounded-xl border border-[#E8E1CC] bg-white"
                                >
                                    <img
                                        src={`http://localhost:5000/uploads/portfolio/${image}`}
                                        alt={`${vendor.businessName} portfolio image ${index + 1}`}
                                        className="h-64 w-full object-cover transition-transform duration-300 hover:scale-105"
                                    />
                                </div>
                            ))}
                        </div>
                        {!vendor.portfolioImages?.length && !vendor.portfolioImage && (
                            <p className="mt-5 text-gray-500">
                                This vendor has not uploaded portfolio images yet.
                            </p>
                        )}
                    </div>
                    <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            Our Work Gallery
                        </h2>
                        <p className="mt-2 text-gray-500">
                            Explore more examples of our previous work and designs.
                        </p>

                        {vendor.workGalleryImages?.length > 0 ? (
                            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {vendor.workGalleryImages.map((image, index) => (
                                    <div
                                        key={`${image}-${index}`}
                                        className="overflow-hidden rounded-xl border border-[#E8E1CC] bg-white"
                                    >
                                        <img
                                            src={`http://localhost:5000/uploads/portfolio/${image}`}
                                            alt={`${vendor.businessName} work gallery image ${index + 1}`}
                                            className="h-64 w-full object-contain"
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-5 text-gray-500">
                                This vendor has not uploaded work gallery images yet.
                            </p>
                        )}
                    </div>
                    <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                        <h2 className="text-xl font-semibold text-[#2B2B2B]">
                            Contact & Social Media
                        </h2>

                        <div className="mt-3 space-y-2 text-gray-600">
                            <p>Instagram: {vendor.instagram || "Not provided"}</p>
                            <p>Facebook: {vendor.facebook || "Not provided"}</p>
                            <p>TikTok: {vendor.tiktok || "Not provided"}</p>
                            <p>Website: {vendor.website || "Not provided"}</p>
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
}
