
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
    yearsExperience?: number;
    eventsCompleted?: number;

    serviceName?: string;
    serviceDescription?: string;
    minimumPrice?: number | string;
    maximumPrice?: number | string;
    pricingMethod?: string;
    serviceAreas?: string[] | string;

    portfolioTitle?: string;
    portfolioDescription?: string;
    portfolioImage?: string;
    portfolioImages?: string[];
    portfolioUrl?: string;
    workGalleryImages: string[];

    instagram?: string;
    facebook?: string;
    tiktok?: string;
    website?: string;

    availabilityDays?: string[] | string;
    availabilityHours?: string;
    maxEventsPerDay?: number;
    advanceBookingDays?: number;
    cancellationPolicy?: string;
    travelsOutsideCity?: boolean;
}

export default function MakeupVendorDetailsPage() {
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
                        : "Something went wrong while loading vendor details."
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
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-lg text-[#2B2B2B]">
                    Loading vendor details...
                </p>
            </div>
        );
    }

    if (error || !vendor) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4">
                <p className="text-red-600">
                    {error || "Vendor not found."}
                </p>

                <button
                    onClick={() => router.back()}
                    className="rounded-lg bg-[#C9A227] px-6 py-2 text-white"
                >
                    ← Back to Makeup & Hair
                </button>
            </div>
        );
    }

    const portfolioImages =
        vendor.portfolioImages?.length
            ? vendor.portfolioImages
            : vendor.portfolioImage
                ? [vendor.portfolioImage]
                : [];

    return (
        <div className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-8">
            <div className="mx-auto max-w-6xl">

                <button
                    onClick={() => router.back()}
                    className="mb-8 font-medium text-[#2B2B2B] hover:text-[#C9A227]"
                >
                    ← Back to Makeup & Hair
                </button>

                {/* Business Header */}
                <div className="mb-10 overflow-hidden rounded-2xl border border-[#E8E1CC] bg-white shadow-sm">
                    {vendor.businessLogo && (
                        <img
                            src={`http://localhost:5000/uploads/portfolio/${vendor.businessLogo}`}
                            alt={`${vendor.businessName} logo`}
                            className="h-72 w-full object-cover"
                        />
                    )}

                    <div className="p-6 sm:p-8">
                        <h1 className="text-3xl font-bold text-[#2B2B2B]">
                            {vendor.businessName}
                        </h1>

                        <p className="mt-2 text-gray-600">
                            {vendor.category}
                        </p>

                        <p className="mt-2 text-gray-500">
                            📍 {vendor.location}
                        </p>
                    </div>
                </div>

                {/* About the Business */}
                <section className="mb-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-xl font-semibold text-[#2B2B2B]">
                        About the Business
                    </h2>

                    <p className="leading-7 text-gray-600">
                        {vendor.description || "No business description provided yet."}
                    </p>
                </section>

                {/* Services & Pricing */}
                <section className="mb-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-xl font-semibold text-[#2B2B2B]">
                        Services & Pricing
                    </h2>

                    {vendor.serviceName && (
                        <h3 className="mb-2 font-semibold text-[#2B2B2B]">
                            {vendor.serviceName}
                        </h3>
                    )}

                    <p className="mb-4 leading-7 text-gray-600">
                        {vendor.serviceDescription || "No service description provided yet."}
                    </p>

                    {vendor.pricingMethod && (
                        <p className="text-gray-600">
                            **Pricing Method:** {vendor.pricingMethod}
                        </p>
                    )}

                    {vendor.minimumPrice !== undefined && (
                        <p className="mt-2 text-gray-600">
                            **Minimum Price:** {vendor.minimumPrice} ETB
                        </p>
                    )}

                    {vendor.maximumPrice !== undefined && (
                        <p className="mt-2 text-gray-600">
                            **Maximum Price:** {vendor.maximumPrice} ETB
                        </p>
                    )}

                    {vendor.serviceAreas && (
                        <p className="mt-4 text-gray-600">
                            **Service Areas:**{" "}
                            {Array.isArray(vendor.serviceAreas)
                                ? vendor.serviceAreas.join(", ")
                                : vendor.serviceAreas}
                        </p>
                    )}
                </section>

                {/* Experience */}
                <section className="mb-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-xl font-semibold text-[#2B2B2B]">
                        Experience
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-3">
                        {vendor.yearEstablished && (
                            <div>
                                <p className="text-sm text-gray-500">
                                    Established
                                </p>
                                <p className="font-semibold text-[#2B2B2B]">
                                    {vendor.yearEstablished}
                                </p>
                            </div>
                        )}

                        {vendor.yearsExperience !== undefined && (
                            <div>
                                <p className="text-sm text-gray-500">
                                    Years of Experience
                                </p>
                                <p className="font-semibold text-[#2B2B2B]">
                                    {vendor.yearsExperience}
                                </p>
                            </div>
                        )}

                        {vendor.eventsCompleted !== undefined && (
                            <div>
                                <p className="text-sm text-gray-500">
                                    Events Completed
                                </p>
                                <p className="font-semibold text-[#2B2B2B]">
                                    {vendor.eventsCompleted}
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Portfolio */}
                <section className="mb-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-xl font-semibold text-[#2B2B2B]">
                        Our Portfolio
                    </h2>

                    {vendor.portfolioTitle && (
                        <h3 className="mb-2 font-semibold text-[#2B2B2B]">
                            {vendor.portfolioTitle}
                        </h3>
                    )}

                    {vendor.portfolioDescription && (
                        <p className="mb-5 leading-7 text-gray-600">
                            {vendor.portfolioDescription}
                        </p>
                    )}

                    {portfolioImages.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {portfolioImages.map((image, index) => (
                                <img
                                    key={index}
                                    src={`http://localhost:5000/uploads/portfolio/${image}`}
                                    alt={`${vendor.businessName} portfolio image ${index + 1}`}
                                    className="h-64 w-full rounded-xl border border-[#E8E1CC] object-cover"
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500">
                            This vendor has not uploaded portfolio images yet.
                        </p>
                    )}

                    {vendor.portfolioUrl && (
                        <a
                            href={vendor.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-5 inline-block text-[#C9A227] hover:underline"
                        >
                            View More Portfolio
                        </a>
                    )}
                </section>

                {/* Work Gallery */}
                <section className="mb-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-xl font-semibold text-[#2B2B2B]">
                        Our Work Gallery
                    </h2>

                    {vendor.workGalleryImages?.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {vendor.workGalleryImages.map((image, index) => (
                                <img
                                    key={index}
                                    src={`http://localhost:5000/uploads/portfolio/${image}`}
                                    alt={`${vendor.businessName} work gallery image ${index + 1}`}
                                    className="h-64 w-full rounded-xl border border-[#E8E1CC] object-contain"
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500">
                            This vendor has not uploaded work gallery images yet.
                        </p>
                    )}
                </section>

                {/* Contact & Social Media */}
                <section className="mb-8 rounded-2xl border border-[#E8E1CC] bg-white p-6 shadow-sm">
                    <h2 className="mb-4 text-xl font-semibold text-[#2B2B2B]">
                        Contact & Social Media
                    </h2>

                    <div className="flex flex-wrap gap-5">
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
                    </div>
                </section>

            </div>
        </div>
    );
}
