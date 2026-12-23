"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";
import { parsePhoneNumberFromString } from "libphonenumber-js";

export default function VendorRegisterPage() {
    const router = useRouter();
    const [businessName, setBusinessName] = useState("");
    const [ownerName, setOwnerName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [category, setCategory] =useState("");
    const [categoryOpen, setCategoryOpen] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [applicantType, setApplicantType] = useState("");
    const [businessAddress, setBusinessAddress] = useState("");
    const [yearEstablished, setYearEstablished] = useState("");
    const [businessLogo, setBusinessLogo] = useState<File | null>(null);
    const [description, setDescription] = useState("");
    const [instagram, setInstagram] = useState("");
    const [facebook, setFacebook] = useState("");
    const [tiktok, setTiktok] = useState("");
    const [website, setWebsite] = useState("");
    const [ownerRole, setOwnerRole] = useState("Owner");
    const [alternativePhone, setAlternativePhone] = useState("");
    const [licenseNumber, setLicenseNumber] = useState("");
    const [licenseExpiryDate, setLicenseExpiryDate] = useState("");
    const [licenseDocument, setLicenseDocument] = useState<File | null>(null);
    const [tinDocument, setTinDocument] = useState<File | null>(null);
    const [registrationDocument, setRegistrationDocument] = useState<File | null>(null);
    const [verificationDocType, setVerificationDocType] = useState("");
    const [verificationDocument, setVerificationDocument] = useState<File | null>(null);
    const [serviceName, setServiceName] = useState("");
    const [serviceDescription, setServiceDescription] = useState("");
    const [minimumPrice, setMinimumPrice] = useState("");
    const [maximumPrice, setMaximumPrice] = useState("");
    const [pricingMethod, setPricingMethod] = useState("Negotiable");
    const [serviceAreas, setServiceAreas] = useState("");
    const [portfolioTitle, setPortfolioTitle] = useState("");
    const [portfolioDescription, setPortfolioDescription] = useState("");
    const [portfolioImages, setPortfolioImages] = useState<File[]>([]);
    const [workGalleryImages, setWorkGalleryImages] = useState<File[]>([]);
    const [portfolioUrl, setPortfolioUrl] = useState("");
    const [yearsExperience, setYearsExperience] = useState("");
    const [eventsCompleted, setEventsCompleted] = useState("");
    const [availabilityDays, setAvailabilityDays] = useState<string[]>([]);
    const [availabilityHours, setAvailabilityHours] = useState("");
    const [maxEventsPerDay, setMaxEventsPerDay] = useState("");
    const [advanceBookingDays, setAdvanceBookingDays] = useState("");
    const [cancellationPolicy, setCancellationPolicy] = useState("");
    const [travelsOutsideCity, setTravelsOutsideCity] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [termsAccepted, setTermsAccepted] = useState(false);
     const [currentStep, setCurrentStep] = useState(1);

    
async function handleRegister() {
    if (
        !businessName.trim() ||
        !ownerName.trim() ||
        !email.trim() ||
        !phoneNumber.trim() ||
        !category.trim() ||
        !password.trim()
    ) {
        setError("Please fill in all required fields.");
        return;
    }

    const namePattern = /^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u;

    if (!namePattern.test(ownerName.trim())) {
        setError("Owner name must contain letters only.");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
        setError("Please enter a valid email address.");
        return;
    }

    const parsedPhone = parsePhoneNumberFromString(phoneNumber);

    if (!parsedPhone || !parsedPhone.isValid()) {
        setError("Please enter a valid phone number.");
        return;
    }

    if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
    }

    if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
    }

    if (!termsAccepted) {
        setError("Please accept the terms and conditions.");
        return;
    }

    // Check the required verification documents.
    if (
        applicantType === "BUSINESS" &&
        (!licenseDocument || !registrationDocument)
    ) {
        setError("Please upload your business license and registration certificate.");
        return;
    }

    if (
        applicantType === "INDIVIDUAL" &&
        (!verificationDocType || !verificationDocument)
    ) {
        setError("Please select and upload your verification document.");
        return;
    }

    // Check portfolio image count.
    if (portfolioImages.length > 10) {
        setError("You can upload a maximum of 10 portfolio images.");
        return;
    }
    
    if (workGalleryImages.length > 20) {
        setError("You can upload a maximum of 20 work gallery images.");
        return;
    }
    // Check that every uploaded file is within the 5 MB limit.
    const selectedFiles = [
        businessLogo,
        licenseDocument,
        tinDocument,
        registrationDocument,
        verificationDocument,
        ...portfolioImages,
        ...workGalleryImages,
    ].filter((file): file is File => file !== null);

    if (selectedFiles.some((file) => file.size > 5 * 1024 * 1024)) {
        setError("Each uploaded file must be smaller than 5 MB.");
        return;
    }

    if (
        minimumPrice &&
        maximumPrice &&
        Number(minimumPrice) > Number(maximumPrice)
    ) {
        setError("Maximum price cannot be lower than minimum price.");
        return;
    }

    setError("");
    setIsSubmitting(true);

    try {
        const formData = new FormData();

        // Basic information
        formData.append("businessName", businessName.trim());
        formData.append("ownerName", ownerName.trim());
        formData.append("email", email.trim());
        formData.append("phoneNumber", phoneNumber.trim());
        formData.append("password", password);
        formData.append("category", category);
        formData.append("applicantType", applicantType);

        // Business information
        formData.append("businessAddress", businessAddress);
        formData.append("yearEstablished", yearEstablished);
        formData.append("description", description);
        formData.append("instagram", instagram);
        formData.append("facebook", facebook);
        formData.append("tiktok", tiktok);
        formData.append("website", website);

        // Owner information
        formData.append("ownerRole", ownerRole);
        formData.append("alternativePhone", alternativePhone);

        // Legal verification
        formData.append("licenseNumber", licenseNumber);
        formData.append("licenseExpiryDate", licenseExpiryDate);
        formData.append("verificationDocType", verificationDocType);

        // Services and pricing
        formData.append("serviceName", serviceName);
        formData.append("serviceDescription", serviceDescription);
        formData.append("minimumPrice", minimumPrice);
        formData.append("maximumPrice", maximumPrice);
        formData.append("pricingMethod", pricingMethod);
        formData.append("serviceAreas", serviceAreas);

        // Portfolio and experience
        formData.append("portfolioTitle", portfolioTitle);
        formData.append("portfolioDescription", portfolioDescription);
        formData.append("portfolioUrl", portfolioUrl);
        formData.append("yearsExperience", yearsExperience);
        formData.append("eventsCompleted", eventsCompleted);

        // Availability
        formData.append("availabilityDays", JSON.stringify(availabilityDays));
        formData.append("availabilityHours", availabilityHours);
        formData.append("maxEventsPerDay", maxEventsPerDay);
        formData.append("advanceBookingDays", advanceBookingDays);
        formData.append("cancellationPolicy", cancellationPolicy);
        formData.append("travelsOutsideCity", String(travelsOutsideCity));

        // Uploaded documents and images
        if (businessLogo) {
            formData.append("businessLogo", businessLogo);
        }

        if (licenseDocument) {
            formData.append("licenseDocument", licenseDocument);
        }

        if (tinDocument) {
            formData.append("tinDocument", tinDocument);
        }

        if (registrationDocument) {
            formData.append("registrationDocument", registrationDocument);
        }

        if (verificationDocument) {
            formData.append("verificationDocument", verificationDocument);
        }

        portfolioImages.forEach((image) => {
            formData.append("portfolioImages", image);
        });

        const response = await fetch(
            "http://localhost:5000/api/vendors/register",
            {
                method: "POST",
                body: formData,
            }
        );

        const data = await response.json();

        if (!response.ok) {
            setError(data.message || "Vendor registration failed.");
            return;
        }

        router.push("/vendors/login");
    } catch (error) {
        console.error("Vendor registration error:", error);
        setError("Unable to connect to the server. Please try again.");
    } finally {
        setIsSubmitting(false);
    }
}


    return (
        <main className="min-h-screen bg-[#F9F7F0] px-6 py-16">
            <div className="mx-auto max-w-2xl">
                <div className="text-center">
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#C9A227]">
                        Vendor Registration
                    </p>
                    <h1 className="mt-4 text-4xl font-bold text-[#2B2B2B]">
                        Join EverAfter
                    </h1>
                    <p className="mx-auto mt-4 max-w-xl text-gray-600">
                        Create your vendor account and start showcasing your services to clients.
                    </p>
                </div>
                {currentStep === 1 && (
                  <div>
                    <h2 className="text-xl font-semibold text-[#2B2B2B]">
                       What type of vendor are you?
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                       Choose how you provide your services.
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                       <button
                          type="button"
                          onClick={() => setApplicantType("BUSINESS")}
                          className={`rounded-xl border p-6 text-left transition ${
                            applicantType === "BUSINESS"
                              ? "border-[#C9A227] bg-[#FAF9F6]"
                              : "border-[#E8E1CC] bg-white"
                            }`}
                            >
                            <span className="font-semibold text-[#2B2B2B]">
                               Registered Business
                            </span>
                            <p className="mt-2 text-sm text-gray-500">
                               A company or registered business.
                            </p>
                        </button>

                        <button
                           type="button"
                           onClick={() => setApplicantType("INDIVIDUAL")}
                           className={`rounded-xl border p-6 text-left transition ${
                              applicantType === "INDIVIDUAL"
                                ? "border-[#C9A227] bg-[#FAF9F6]"
                                : "border-[#E8E1CC] bg-white"
                            }`}
                           >
                           <h3 className="font-semibold text-[#2B2B2B]">
                              Individual Professional
                           </h3>
                           <p className="mt-2 text-sm text-gray-500">
                              An independent photographer, artist, or service provider.
                           </p>
                        </button>
                    </div>

                    <button
                       type="button"
                       onClick={() => {
                        if (!applicantType) {
                            setError("Please select Business or Individual.");
                            return;
                        }
                        setError("");
                        setCurrentStep(2);
                    }}
                        disabled={!applicantType}
                       className="mt-8 w-full rounded-full bg-[#C9A227] px-6 py-3 font-medium text-white hover:bg-[#B08D20]"
                       >
                         Continue
                    </button>
                    </div>
                    )}

                    {currentStep === 2 && (
                      <>
                      <div>
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            {applicantType === "BUSINESS" ? "Business Name" : "Professional / Brand Name"}
                        </label>
                        <input 
                           type="text"
                           value={businessName}
                           onChange={(e) => setBusinessName(e.target.value)}
                           placeholder="Enter your business name"
                           className="mt-2 w-full rounded-xl border border-[#E8E1CC] bg-white px-4 py-3 text-[#2B2B2B] outline-none focus:border-[#C9A227]" />
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Business Address
                        </label>
                        <input 
                           type="text"
                           value={businessAddress}
                           onChange={(e) => setBusinessAddress(e.target.value)}
                           placeholder="Enter your business address"
                           className="mt-2 w-full rounded-xl border border-[#E8E1CC] px-4 py-3 outline-none text-[#2B2B2B] focus:border-[#C9A227]" />
                    </div>
                    <div className="mt-5">
                      <label className="text-sm font-medium text-[#2B2B2B]">
                          Year Established
                      </label>
                      <input
                         type="number"
                         value={yearEstablished}
                         onChange={(e) => setYearEstablished(e.target.value)}
                         placeholder="e.g. 2020"
                         className="mt-2 w-full rounded-xl border border-[#E8E1CC] px-4 py-3 outline-none text-[#2B2B2B] focus:border-[#C9A227]"
                         />
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                             Business Description
                        </label>
                        <textarea
                           value={description}
                           onChange={(e) => setDescription(e.target.value)}
                           placeholder="Tell clients about your business or professional services..."
                           rows={4}
                           className="mt-2 w-full rounded-xl border border-[#E8E1CC] px-4 py-3 outline-none text-[#2B2B2B] focus:border-[#C9A227]"
                        />
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Business Logo
                        </label>
                        <input
                           type="file"
                           accept="image/png,image/jpeg"
                           onChange={(e) => setBusinessLogo(e.target.files?.[0] || null)}
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] p-3"/>
                        <p className="mt-1 text-xs text-gray-500">
                            PNG or JPG image.
                        </p>   
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Instagram Link
                        </label>
                        <input
                           type="url"
                           value={instagram}
                           onChange={(e) => setInstagram(e.target.value)}
                           placeholder="https://instagram.com/yourbusiness"
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"/>
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Facebook Link
                        </label>
                        <input
                           type="url"
                           value={facebook}
                           onChange={(e) => setFacebook(e.target.value)}
                           placeholder="https://facebook.com/yourbusiness"
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                           />
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            TikTok Link
                        </label>
                        <input
                           type="url"
                           value={tiktok}
                           onChange={(e) => setTiktok(e.target.value)}
                           placeholder="https://tiktok.com/@yourbusiness"
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                           />
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Website (Optional)
                        </label>
                        <input
                           type="url"
                           value={website}
                           onChange={(e) => setWebsite(e.target.value)}
                           placeholder="https://yourbusiness.com"
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                           />
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Owner Name
                        </label>
                        <input 
                           type="text"
                           value={ownerName}
                           onChange={(e) => setOwnerName(e.target.value.replace(/[^\p{L}\p{M}\s.'’-]/gu, ""))}
                           placeholder="Enter your name"
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] bg-white px-4 py-3 text-[#2B2B2B] outline-none focus:border-[#C9A227]" /> 
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Owner / Applicant Role
                        </label>
                        <select
                          value={ownerRole}
                          onChange={(e) => setOwnerRole(e.target.value)}
                          className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] bg-white px-4 py-3 text-[#2B2B2B] outline-none focus:border-[#C9A227]"
                          >
                            <option value="Owner">Owner</option>
                            <option value="Co-owner">Co-owner</option>
                            <option value="Manager">Manager</option>
                            <option value="Founder">Founder</option>
                            <option value="Independent Professional">Independent Professional</option>
                            <option value="Authorized Representative">Authorized Representative</option>
                        </select>
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Phone Number
                        </label>
                        <PhoneInput 
                           defaultCountry="et"
                           value={phoneNumber}
                           onChange={(phone) => setPhoneNumber(phone)}
                            inputStyle={{
                                    width: "100%",
                                    height: "48px",
                                    border: "1px solid #E8E1CC",
                                    borderRadius: "0 12px 12px 0",
                                    color: "#2B2B2B",
                                    fontSize: "14px",
                                }}
                            /> 
                            <p className="mt-2 text-xs text-gray-500">
                                Select your country and enter your phone number.
                            </p>
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Alternative Phone Number (Optional)
                        </label>
                        <PhoneInput
                           defaultCountry="et"
                           value={alternativePhone}
                           onChange={(phone) => setAlternativePhone(phone)}
                           inputStyle={{
                            width: "100%",
                            height: "48px",
                            border: "1px solid #E8E1CC",
                            borderRadius: "0 12px 12px 0",
                            color: "#2B2B2B",
                            fontSize: "14px",
                            }}
                            />
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Vendor Category
                        </label>
                        <div className="relative mt-2">
                        <button
                           type="button"
                           onClick={() =>setCategoryOpen(!categoryOpen)}
                           className="flex w-full items-center justify-between rounded-xl border border-[#E8E1CC] bg-white px-4 py-3 text-left text-[#2B2B2B] outline-none hover:border-[#C9A227]" >
                            <span>
                                {category || "Select your category"}
                            </span>
                        </button>
                        {categoryOpen && (
                            <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-[#E8E1CC] bg-white shadow-lg">
                                {[
                                    "Photography",
                                    "Videography",
                                    "Decoration",
                                    "Venues",
                                    "Wedding Dresses",
                                    "Makeup & Hair",
                                    "Music & DJ",
                                    "Cakes",
                                ].map((item) => (
                                    <button
                                       key={item}
                                       type="button"
                                       onClick={() => {
                                        setCategory(item);
                                        setCategoryOpen(false);
                                       }}
                                       className="block w-full px-4 py-3 text-left text-[#2B2B2B] hover:bg-[#C9A227] hover:text-white">
                                        {item}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                   </div>
                   <div className="mt-8 flex gap-4">
                     <button
                       type="button"
                       onClick={() => setCurrentStep(1)}
                       className="w-full rounded-full border border-[#C9A227] px-6 py-3 font-medium text-[#2B2B2B] hover:bg-[#E8E1CC]"
                     >
                       Back
                    </button>
                    <button
                       type="button"
                       onClick={() => {
                        if (
                            !businessName.trim() ||
                            !ownerName.trim() ||
                            !phoneNumber.trim() ||
                            !category.trim()
                        ) {
                            setError("Please complete all required fields.");
                            return;
                        }
                        setError("");
                        setCurrentStep(3)
                    }}
                       className="w-full rounded-full bg-[#C9A227] px-6 py-3 font-medium text-white hover:bg-[#B08D20]"
                    >
                        Continue
                    </button>
                   </div>
                   </>
                    )}
                    {currentStep === 3 && (
                     <>
                     {error && (
                       <p className="mt-4 text-sm text-red-600">{error}</p>
                     )}
                   <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                      <h2 className="text-xl font-semibold text-[#2B2B2B]">
                        Legal Verification
                      </h2>
                      <p className="mt-2 text-sm text-gray-500">
                        Upload documents to help EverAfter verify your application.
                      </p>
                      {applicantType === "BUSINESS" && (
                        <>
                          <div className="mt-5">
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Business License Number
                            </label>
                            <input
                               type="text"
                               value={licenseNumber}
                               onChange={(e) => setLicenseNumber(e.target.value)}
                               placeholder="Enter your license number"
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                               />
                          </div>
                          <div className="mt-5">
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                License Expiry Date
                            </label>
                            <input
                               type="date"
                               value={licenseExpiryDate}
                               onChange={(e) => setLicenseExpiryDate(e.target.value)}
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                            />
                          </div>
                          <div className="mt-5">
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Business License Document
                            </label>
                            <input
                               type="file"
                               accept=".pdf,.jpg,.jpeg,.png"
                               onChange={(e) =>
                                setLicenseDocument(e.target.files?.[0] || null)
                               }
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] p-3"
                            />
                          </div>
                          <div className="mt-5">
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Business Registration Certificate
                            </label>
                            <input
                               type="file"
                               accept=".pdf,.jpg,.jpeg,.png"
                               onChange={(e) =>
                                setRegistrationDocument(e.target.files?.[0] || null)
                               }
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] p-3"
                            />
                          </div>
                        </>
                    )}
                   <div className="mt-5">
                     <label className="text-sm font-medium text-[#2B2B2B]">
                        TIN Document (If Applicable)
                     </label>
                     <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) =>
                            setTinDocument(e.target.files?.[0] || null)
                        }
                        className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] p-3"
                      />    
                   </div>
                   {applicantType === "INDIVIDUAL" && (    
                       <>
                         <div className="mt-5">
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Verification Document Type
                            </label>
                            <select
                               value={verificationDocType}
                               onChange={(e) => setVerificationDocType(e.target.value)}
                               className="mt-2 w-full rounded-xl border border-[#E8E1CC] bg-white px-4 py-3 outline-none focus:border-[#C9A227]"
                            >
                                <option value="">Select a document</option>
                                <option value="National ID">National ID</option>
                                <option value="Passport">Passport</option>
                                <option value="Professional Certificate">Professional Certificate</option>
                                <option value="Other">Other</option>
                            </select>
                         </div>
                         <div className="mt-5">
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Verification Document
                            </label>
                            <input
                               type="file"
                               accept=".pdf,.jpg,.jpeg,.png"
                               onChange={(e) =>
                                setVerificationDocument(e.target.files?.[0] || null)
                               }
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] p-3"
                            />
                         </div>
                       </> 
                   )}
                      <p className="mt-4 text-xs text-gray-500">
                          Accepted formats: PDF, JPG, JPEG, PNG. Maximum file size: 5 MB per document.
                          Your verification documents are private and should only be accessible to authorized administrators.
                      </p>
                   </div>
                   <div className="mt-8 flex gap-4">
                      <button
                        type="button"
                        onClick={() =>  setCurrentStep(2)}
                        className="w-full rounded-full text-[#2B2B2B] border border-[#C9A227] px-6 py-3 font-medium text-[#2B2B2B] hover:bg-[#E8E1CC]"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                            if (
                                applicantType === "BUSINESS" &&
                                (!licenseDocument || !registrationDocument)
                            ) {
                                setError("Please upload your business license and registration certifiate.");
                                return;
                            }
                            if (
                                applicantType === "INDIVISUAL" &&
                                (!verificationDocType || !verificationDocument)
                            ) {
                                setError("Please select and upload your verification document.");
                                return;
                            }
                            setError("");
                            setCurrentStep(4)}}
                        className="w-full rounded-full bg-[#C9A227] px-6 py-3 font-medium text-white hover:bg-[#B08D20]"
                       >
                          Continue
                       </button>
                   </div>
                   </>
                )}
                {currentStep === 4 && (
                    <>
                   <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                       <h2 className="text-xl font-semibold text-[#2B2B2B]">
                           Service & Pricing
                       </h2>
                       <p className="mt-2 text-sm text-gray-500">
                           Tell clients what you offer and how much your services cost.
                       </p>
                       <div className="mt-5">
                          <label className="text-sm font-medium text-[#2B2B2B]">
                             Main Service Name
                          </label>
                          <input
                             type="text"
                             value={serviceName}
                             onChange={(e) => setServiceName(e.target.value)}
                             placeholder="e.g. Wedding Photography"
                             className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                          />
                       </div>
                       <div className="mt-5">
                          <label className="text-sm font-medium text-[#2B2B2B]">
                             Service Description
                          </label>
                          <textarea
                              value={serviceDescription}
                              onChange={(e) => setServiceDescription(e.target.value)}
                              placeholder="Describe the services and packages you provide..."
                              rows={4}
                              className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                           />
                       </div>
                       <div className="mt-5">
                          <label className="text-sm font-medium text-[#2B2B2B]">
                              Pricing Method
                          </label>
                          <select
                             value={pricingMethod}
                             onChange={(e) => {
                                setPricingMethod(e.target.value); 
                                setMinimumPrice(""); 
                                setMaximumPrice("");

                             }}
                             className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] bg-white px-4 py-3 outline-none focus:border-[#C9A227]"
                          >
                            <option value="Negotiable">Negotiable</option>
                            <option value="Fixed">Fixed Price</option>
                            <option value="Price Range">Price Range</option>
                            <option value="Starting From">Starting From</option>
                          </select>
                       </div>
                       {pricingMethod === "Price Range" ? (
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                             <label className="text-sm font-medium text-[#2B2B2B]">
                                Minimum Price (ETB)
                             </label>
                             <input
                                type="number"
                                min="0"
                                value={minimumPrice}
                                onChange={(e) => setMinimumPrice(e.target.value)}
                                placeholder="e.g. 5000"
                                className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                             />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Maximum Price (ETB)
                            </label>
                            <input
                               type="number"
                               min="0"
                               value={maximumPrice}
                               onChange={(e) => setMaximumPrice(e.target.value)}
                               placeholder="e.g. 20000"
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                            />
                          </div>
                       </div>
                       ) : (
                        <div className="mt-5">
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                {pricingMethod === "Starting From"
                                    ? "Starting Price (ETB)"
                                    : "Price(ETB)"}
                            </label>
                            <input 
                               type="text"
                               min="0"
                               value={minimumPrice}
                               onChange={(e) => setMinimumPrice(e.target.value)}
                               placeholder="e.g. 5000"
                               className="mt-2 w-full rounded-xl border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227] text-[#2B2B2B]"
                                />
                        </div>
                       )}
                       
                       <div className="mt-5">
                          <label className="text-sm font-medium text-[#2B2B2B]">
                             Service Areas
                          </label>
                          <input
                             type="text"
                             value={serviceAreas}
                             onChange={(e) => setServiceAreas(e.target.value)}
                             placeholder="e.g. Addis Ababa, Adama, Bishoftu"
                             className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                          />
                          <p className="mt-1 text-xs text-gray-500">
                            Separate locations with commas.
                          </p>
                       </div>
                   </div>
                   <div className="mt-8 flex gap-4">
                     <button
                        type="button"
                        onClick={() => setCurrentStep(3)}
                        className="w-1/2 rounded-full border border-[#C9A227] px-6 py-3 font-medium text-[#2B2B2B]"
                     >
                        Back
                     </button>
                     <button
                        type="button"
                        onClick={() => {
                            if (!serviceName.trim()) {
                                setError("Please enter your main service name.");
                                return;
                            }
                            if (
                                pricingMethod != "Negotiable" && 
                                !minimumPrice.trim()
                            ) {
                                setError("Please enter your minimum price.");
                                return;
                            }
                            if (
                                pricingMethod === "Price Range" &&
                                !maximumPrice.trim()
                            ) {
                                setError("Please enter your maximum price.");
                                return;
                            }
                            if (
                                minimumPrice &&
                                maximumPrice &&
                                Number(minimumPrice) > Number(maximumPrice)
                            ) {
                                setError("Maximum price cannot be lower than minimum price.");
                                return;
                            }
                            setError("");
                            setCurrentStep(5)}}
                        className="w-1/2 rounded-full bg-[#C9A227] px-6 py-3 font-medium text-white hover:bg-[#B08D20]"
                     >
                        Continue
                     </button>
                   </div>
                  </>
                  )}
                  {currentStep === 5 && (
                    <>
                    {error && (
                      <p className="mt-4 text-sm text-red-600">{error}</p>
                    )}
                   <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                      <h2 className="text-xl font-semibold text-[#2B2B2B]">
                         Portfolio & Experience
                      </h2>
                      <p className="mt-2 text-sm text-gray-500">
                         Show clients examples of your previous work and experience.
                      </p>
                      <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Portfolio Title
                        </label>
                        <input
                           type="text"
                           value={portfolioTitle}
                           onChange={(e) => setPortfolioTitle(e.target.value)}
                           placeholder="e.g. Wedding Photography Collection"
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                        />
                      </div>
                      <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Portfolio Description
                        </label>
                        <textarea
                           value={portfolioDescription}
                           onChange={(e) => setPortfolioDescription(e.target.value)}
                           placeholder="Describe your previous work..."
                           rows={3}
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                        />
                      </div>
                      <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                             Portfolio Images
                        </label>
                        <input
                           type="file"
                           accept="image/png,image/jpeg"
                           multiple
                           onChange={(e) =>
                            setPortfolioImages(Array.from(e.target.files || []))
                           } 
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] p-3"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            Upload up to 10 JPG or PNG images, maximum 5 MB each.
                        </p>
                      </div>
                      <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Work Gallery
                        </label>
                        <input
                            type="file"
                            accept="image/png,image/jpeg"
                            multiple
                            onChange={(e) =>
                                setWorkGalleryImages(Array.from(e.target.files || []))
                            }
                            className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] p-3"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            Upload up to 20 JPG or PNG images showcasing your actual work,
                            maximum 5 MB each.
                        </p>
                      </div>
                      <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Portfolio Website / Link (Optional)
                        </label>
                        <input
                           type="url"
                           value={portfolioUrl}
                           onChange={(e) => setPortfolioUrl(e.target.value)}
                           placeholder="https://yourportfolio.com"
                           className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                        />
                      </div>
                      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Years of Experience
                            </label>
                            <input
                               type="number"
                               min="0"
                               value={yearsExperience}
                               onChange={(e) => setYearsExperience(e.target.value)}
                               placeholder="e.g. 5"
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                            />
                        </div>
                        
                        <div>
                            <label className="text-sm font-medium text-[#2B2B2B]">
                                Events Completed
                            </label>
                            <input
                               type="number"
                               min="0"
                               value={eventsCompleted}
                               onChange={(e) => setEventsCompleted(e.target.value)}
                               placeholder="e.g. 30"
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                            />
                        </div>
                      </div>
                   </div>
                   <div className="mt-8 flex gap-4">
                     <button
                       type="button"
                       onClick={() => setCurrentStep(4)}
                       className="w-1/2 rounded-full border border-[#C9A227] px-6 py-3 font-medium text-[#2B2B2B]"
                     >
                        Back
                     </button>
                     <button
                       type="button"
                       onClick={() => {
                        setError("");
                        setCurrentStep(6)}}
                       className="w-1/2 rounded-full bg-[#C9A227] px-6 py-3 font-medium text-white hover:bg-[#B08D20]"
                     >
                        Continue
                     </button>
                   </div>
                   </>
                )} 
                {currentStep === 6 && (
                    <>
                    {error && (
                      <p className="mt-4 text-sm text-red-600">{error}</p>
                    )}
                   <div className="mt-8 border-t border-[#E8E1CC] pt-6">
                            <h2 className="text-xl font-semibold text-[#2B2B2B]">
                                Availability & Booking
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Let clients know when and how you provide your services.
                            </p>
                            <div className="mt-5">
                                <label className="text-sm font-medium text-[#2B2B2B]">
                                    Available Days
                                </label>
                                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                  {[
                                    "Monday",
                                    "Tuesday",
                                    "Wednesday",
                                    "Thursday",
                                    "Friday",
                                    "Saturday",
                                    "Sunday",
                                   ].map((day) => (
                                    <label
                                       key={day}
                                       className="flex items-center gap-2 rounded-lg border border-[#E8E1CC] p-3 text-sm text-[#2B2B2B]"
                                    >
                                        <input
                                           type="checkbox"
                                           checked={availabilityDays.includes(day)}
                                           onChange={(e) => {
                                            if (e.target.checked) {
                                             setAvailabilityDays([...availabilityDays, day]);
                                            } else {
                                               setAvailabilityDays(
                                               availabilityDays.filter((item) => item !== day)
                                               );
                                              }
                                            }}
                                           className="accent-[#C9A227]"
                                           />
                                          {day}
                                    </label>
                                   ))}
                            </div>
                        </div>
                        <div className="mt-5">
                          <label className="text-sm font-medium text-[#2B2B2B]">
                            Working Hours
                          </label>
                          <input
                            type="text"
                            value={availabilityHours}
                            onChange={(e) => setAvailabilityHours(e.target.value)}
                            placeholder="e.g. 8:00 AM - 6:00 PM"
                            className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                            />
                        </div>
                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label className="text-sm font-medium text-[#2B2B2B]">
                              Maximum Events Per Day
                            </label>
                            <input
                               type="number"
                               min="1"
                               value={maxEventsPerDay}
                               onChange={(e) => setMaxEventsPerDay(e.target.value)}
                               placeholder="e.g. 2"
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                               />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-[#2B2B2B]">
                               Advance Booking (Days)
                            </label>
                            <input
                               type="number"
                               min="0"
                               value={advanceBookingDays}
                               onChange={(e) => setAdvanceBookingDays(e.target.value)}
                               placeholder="e.g. 14"
                               className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                               />
                          </div>
                        </div>
                        <div className="mt-5">
                           <label className="text-sm font-medium text-[#2B2B2B]">
                              Cancellation Policy
                           </label>
                           <textarea
                              value={cancellationPolicy}
                              onChange={(e) => setCancellationPolicy(e.target.value)}
                              placeholder="Explain your cancellation and refund policy..."
                              rows={3}
                              className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                              />
                        </div>

                        <label className="mt-5 flex items-center gap-3 text-sm text-[#2B2B2B]">
                           <input
                              type="checkbox"
                              checked={travelsOutsideCity}
                              onChange={(e) => setTravelsOutsideCity(e.target.checked)}
                              className="h-4 w-4 accent-[#C9A227]"
                            />
                               I provide services outside my city.
                        </label>
                    </div>
                    <div className="mt-5">
                        <label className="text-sm font-medium text-[#2B2B2B]">
                            Email Address
                        </label>
                        <input 
                            type="text"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] bg-white px-4 py-3 text-[#2B2B2B] outline-none focus:border-[#C9A227]" /> 
                    </div>
                   <div className="mt-5">
                    <label className="text-sm font-medium text-[#2B2B2B]">
                        Password
                    </label>
                    <input
                       type="password"
                       value={password}
                       onChange={(e) => setPassword(e.target.value)}
                       placeholder="Create a password"
                       className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] bg-white px-4 py-3 text-[#2B2B2B] outline-none focus:border-[#C9A227]"
                    />
                   </div>
                   <div className="mt-5">
                      <label className="text-sm font-medium text-[#2B2B2B]">
                         Confirm Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="mt-2 w-full rounded-xl text-[#2B2B2B] border border-[#E8E1CC] px-4 py-3 outline-none focus:border-[#C9A227]"
                       />
                    </div>

                    <label className="mt-6 flex items-start gap-3 text-sm text-[#2B2B2B]">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#C9A227]"
                       />
                       <span>
                         I confirm that the information and documents I provided are
                         accurate, and I agree to EverAfter's terms and privacy policy.
                        </span>
                    </label>
                   {error && (
                    <p className="mt-4 text-sm text-red-600" role="alert">
                        {error}
                    </p>
                   )}
                   <button
                      type="button"
                      onClick={handleRegister}
                      disabled={
                        isSubmitting ||
                        businessName.trim() === "" ||
                        ownerName.trim() === "" ||
                        email.trim() === "" ||
                        phoneNumber.trim() === "" ||
                        category === "" ||
                        password.trim() === ""  
                      }
                      className="mt-8 w-full rounded-full bg-[#C9A227] px-6 py-3 font-medium text-white hover:bg-[#B08D20] disabled:cursor-not-allowed disabled:bg-gray-300">
                    {isSubmitting ? "Creating Account..." : "Create Vendor Account"}
                   </button>
                   <div className="mt-8">
                     <button
                       type="button"
                       onClick={() => setCurrentStep(5)}
                       className="w-full rounded-full border border-[#C9A227] px-6 py-3 font-medium text-[#2B2B2B]"
                     >
                       Back
                     </button>
                   </div>
                    </>
                )}
            </div>
        </main>
    );
}