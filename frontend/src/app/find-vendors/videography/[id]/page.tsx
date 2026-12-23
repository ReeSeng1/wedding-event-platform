"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Vendor {
    id: number;
    businessName: string;
    category: string;
    location: string;
    description?: string | null;
    businessLogo?: string;
    yearEstablished?: number;
    yearsExperience?: number;
    eventsCompleted?: number;
    serviceName?: string | null;
    serviceDescription?: string | null;
    minimumPrice?: number | string;
    maximumPrice?: number | string;
    pricingMethod?: string;
    serviceAreas?: string[] | string;
    portfolioTitle?: string;
    portfolioDescription?: string;
    portfolioImage?: string | null;
    portfolioImages?: string[];
    portfolioUrl?: string;
    workGalleryImages: string[];
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    website?: string;
}

export default function VideographyVendorDetailsPage() {
    const params = useParams();
    const router = useRouter();

    const id = params.id as string;

    const [vendor, setVendor] = useState<Vendor | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchVendor() {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/vendors/public/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load vendor details."
                    );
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
        }

        if (id) {
            fetchVendor();
        }
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-[#2B2B2B]">Loading vendor details...</p>
            </div>
        );
    }

    if (error || !vendor) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <p className="text-red-600">
                    {error || "Vendor not found."}
                </p>

                <button
                    onClick={() => router.back()}
                    className="rounded-lg bg-[#C9A227] px-5 py-2 text-white"
                >
                    Go Back
                </button>
            </div>
        );
    }

    const portfolioImages = vendor.portfolioImages?.length
        ? vendor.portfolioImages
        : vendor.portfolioImage
            ? [vendor.portfolioImage]
            : [];

    const serviceAreas = Array.isArray(vendor.serviceAreas)
        ? vendor.serviceAreas
        : vendor.serviceAreas
            ? [vendor.serviceAreas]
            : [];

    return (
        <main className="min-h-screen bg-[#FAF9F6] px-4 py-10 md:px-10">

            <div className="mx-auto max-w-6xl">

                <button
                    onClick={() =>
                        router.push("/find-vendors/videography")
                    }
                    className="mb-8 text-[#2B2B2B] hover:text-[#C9A227]"
                >
                    ← Back to Videography
                </button>

                {/* Business Header */}
                <section className="mb-10 overflow-hidden rounded-2xl bg-white shadow-sm">

                    {vendor.businessLogo && (
                        <img
                            src={`http://localhost:5000/uploads/portfolio/${vendor.businessLogo}`}
                            alt={vendor.businessName}
                            className="h-72 w-full object-cover"
                        />
                    )}

                    <div className="p-6 md:p-8">

                        <h1 className="text-3xl font-bold text-[#2B2B2B]">
                            {vendor.businessName}
                        </h1>

                        <p className="mt-3 text-[#C9A227]">
                            {vendor.category}
                        </p>

                        <p className="mt-2 text-sm text-gray-600">
                            📍 {vendor.location}
                        </p>

                    </div>
                </section>

                {/* About the Business */}
                <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-xl font-bold text-[#2B2B2B]">
                        About the Business
                    </h2>

                    <p className="leading-7 text-gray-700">
                        {vendor.description || "No business description available."}
                    </p>

                </section>

                {/* Services and Pricing */}
                <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-xl font-bold text-[#2B2B2B]">
                        Services & Pricing
                    </h2>

                    <p className="font-semibold text-[#2B2B2B]">
                        {vendor.serviceName || "Videography Services"}
                    </p>

                    <p className="mt-2 leading-7 text-gray-700">
                        {vendor.serviceDescription || "No service description available."}
                    </p>

                    {vendor.pricingMethod && (
                        <p className="mt-4 text-gray-700">
                            Pricing Method: {vendor.pricingMethod}
                        </p>
                    )}

                    {vendor.minimumPrice !== undefined && (
                        <p className="mt-2 text-gray-700">
                            Minimum Price: {vendor.minimumPrice} ETB
                        </p>
                    )}

                    {vendor.maximumPrice !== undefined && (
                        <p className="mt-2 text-gray-700">
                            Maximum Price: {vendor.maximumPrice} ETB
                        </p>
                    )}

                    {serviceAreas.length > 0 && (
                        <div className="mt-4">
                            <p className="font-semibold text-[#2B2B2B]">
                                Service Areas
                            </p>

                            <p className="mt-2 text-gray-700">
                                {serviceAreas.join(", ")}
                            </p>
                        </div>
                    )}

                </section>

                {/* Experience */}
                <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-xl font-bold text-[#2B2B2B]">
                        Experience
                    </h2>

                    {vendor.yearEstablished && (
                        <p className="mb-2 text-gray-700">
                            Year Established: {vendor.yearEstablished}
                        </p>
                    )}

                    {vendor.yearsExperience !== undefined && (
                        <p className="mb-2 text-gray-700">
                            Years of Experience: {vendor.yearsExperience}
                        </p>
                    )}

                    {vendor.eventsCompleted !== undefined && (
                        <p className="text-gray-700">
                            Events Completed: {vendor.eventsCompleted}
                        </p>
                    )}

                </section>

                {/* Portfolio */}
                <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-xl font-bold text-[#2B2B2B]">
                        Our Portfolio
                    </h2>

                    {portfolioImages.length > 0 ? (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">

                            {portfolioImages.map((image, index) => (
                                <img
                                    key={index}
                                    src={`http://localhost:5000/uploads/portfolio/${image}`}
                                    alt={`Portfolio ${index + 1}`}
                                    className="h-64 w-full rounded-xl border border-[#E8E1CC] object-contain"
                                />
                            ))}

                        </div>
                    ) : (
                        <p className="text-gray-500">
                            No portfolio images available.
                        </p>
                    )}

                    {vendor.portfolioTitle && (
                        <h3 className="mt-6 font-semibold text-[#2B2B2B]">
                            {vendor.portfolioTitle}
                        </h3>
                    )}

                    {vendor.portfolioDescription && (
                        <p className="mt-2 text-gray-700">
                            {vendor.portfolioDescription}
                        </p>
                    )}

                    {vendor.portfolioUrl && (
                        <a
                            href={vendor.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-block text-[#C9A227] hover:underline"
                        >
                            View Portfolio
                        </a>
                    )}

                </section>

                {/* Work Gallery */}
                <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-xl font-bold text-[#2B2B2B]">
                        Our Work Gallery
                    </h2>

                    {vendor.workGalleryImages?.length > 0 ? (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">

                            {vendor.workGalleryImages.map((image, index) => (
                                <img
                                    key={index}
                                    src={`http://localhost:5000/uploads/portfolio/${image}`}
                                    alt={`Work Gallery ${index + 1}`}
                                    className="h-64 w-full rounded-xl border border-[#E8E1CC] object-contain"
                                />
                            ))}

                        </div>
                    ) : (
                        <p className="text-gray-500">
                            No work gallery images available.
                        </p>
                    )}

                </section>

                {/* Contact and Social Media */}
                <section className="rounded-2xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-xl font-bold text-[#2B2B2B]">
                        Contact & Social Media
                    </h2>

                    <div className="flex flex-col gap-3">

                        {vendor.instagram && (
                            <a
                                href={vendor.instagram}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#C9A227] hover:underline"
                            >
                                Instagram
                            </a>
                        )}

                        {vendor.facebook && (
                            <a
                                href={vendor.facebook}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#C9A227] hover:underline"
                            >
                                Facebook
                            </a>
                        )}

                        {vendor.tiktok && (
                            <a
                                href={vendor.tiktok}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#C9A227] hover:underline"
                            >
                                TikTok
                            </a>
                        )}

                        {vendor.website && (
                            <a
                                href={vendor.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#C9A227] hover:underline"
                            >
                                Website
                            </a>
                        )}

                        {!vendor.instagram &&
                            !vendor.facebook &&
                            !vendor.tiktok &&
                            !vendor.website && (
                                <p className="text-gray-500">
                                    No social media links available.
                                </p>
                            )}

                    </div>

                </section>

            </div>

        </main>
    );
}