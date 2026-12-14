import { uploadVendorApplication } from "../middleware/uploadMiddleware.js";
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { requireVendor } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/authMiddleware.js";
import path from "path";
import fs from "fs";

const router = Router();

router.post(
    "/vendors/register",
    uploadVendorApplication,
    async (req, res) => {
        const files = req.files as {
            [fieldname: string]: Express.Multer.File[];
        } | undefined;

        // Remove uploaded files if registration fails.
        const cleanupUploadedFiles = () => {
            Object.values(files || {}).flat().forEach((file) => {
                try {
                    if (fs.existsSync(file.path)) {
                        fs.unlinkSync(file.path);
                    }
                } catch (error) {
                    console.error("File cleanup failed:", error);
                }
            });
        };

        try {
            const {
                businessName,
                ownerName,
                email,
                phoneNumber,
                password,
                category,
                applicantType,
                businessAddress,
                yearEstablished,
                description,
                instagram,
                facebook,
                tiktok,
                website,
                ownerRole,
                alternativePhone,
                licenseNumber,
                licenseExpiryDate,
                verificationDocType,
                serviceName,
                serviceDescription,
                minimumPrice,
                maximumPrice,
                pricingMethod,
                serviceAreas,
                portfolioTitle,
                portfolioDescription,
                portfolioUrl,
                yearsExperience,
                eventsCompleted,
                availabilityDays,
                availabilityHours,
                maxEventsPerDay,
                advanceBookingDays,
                cancellationPolicy,
                travelsOutsideCity,
            } = req.body;

            const type = String(applicantType || "").trim();

            if (type !== "BUSINESS" && type !== "INDIVIDUAL") {
                cleanupUploadedFiles();
                res.status(400).json({
                    success: false,
                    message: "Invalid applicant type.",
                });
                return;
            }

            // Check required registration information.
            if (
                !String(businessName || "").trim() ||
                !String(ownerName || "").trim() ||
                !String(email || "").trim() ||
                !String(phoneNumber || "").trim() ||
                !String(password || "").trim() ||
                !String(category || "").trim()
            ) {
                cleanupUploadedFiles();
                res.status(400).json({
                    success: false,
                    message: "Please fill in all required fields.",
                });
                return;
            }
            const normalizedEmail = String(email).trim().toLowerCase();

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(normalizedEmail)) {
              cleanupUploadedFiles();
              res.status(400).json({
                success: false,
                message: "Please enter a valid email address.",
              });
            return;
            }
            if (String(password).length < 8) {
              cleanupUploadedFiles();
              res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long.",
              });
            return;
            }
            const normalizedPhone = String(phoneNumber).trim();

            if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
              cleanupUploadedFiles();
              res.status(400).json({
                success: false,
                message: "Please enter a valid international phone number.",
              });
            return;
            }

            // Check required verification documents.
            if (
                type === "BUSINESS" &&
                (!files?.licenseDocument?.[0] ||
                    !files?.registrationDocument?.[0])
            ) {
                cleanupUploadedFiles();
                res.status(400).json({
                    success: false,
                    message: "Business license and registration documents are required.",
                });
                return;
            }

            if (
                type === "INDIVIDUAL" &&
                (!verificationDocType ||
                    !files?.verificationDocument?.[0])
            ) {
                cleanupUploadedFiles();
                res.status(400).json({
                    success: false,
                    message: "Please select and upload an identity or professional verification document.",
                });
                return;
            }

            // Check whether the email is already registered.
            const existingVendor = await prisma.vendor.findUnique({
                where: {
                    email: normalizedEmail,
                },
            });

            if (existingVendor) {
                cleanupUploadedFiles();
                res.status(409).json({
                    success: false,
                    message: "A vendor with this email already exists.",
                });
                return;
            }

            // Get uploaded filenames.
            const getFileName = (fieldName: string): string => {
                return files?.[fieldName]?.[0]?.filename || "";
            };

            const portfolioImageNames =
                files?.portfolioImages?.map((file) => file.filename) || [];

            // Convert comma-separated service areas into an array.
            const parsedServiceAreas = String(serviceAreas || "")
                .split(",")
                .map((area) => area.trim())
                .filter(Boolean);

            // Convert availability days from JSON into an array.
            let parsedAvailabilityDays: string[] = [];

            try {
                parsedAvailabilityDays = availabilityDays
                    ? JSON.parse(availabilityDays)
                    : [];
            } catch {
                cleanupUploadedFiles();
                res.status(400).json({
                    success: false,
                    message: "Invalid availability days.",
                });
                return;
            }

            const allowedDays = [
               "Monday",
               "Tuesday",
               "Wednesday",
               "Thursday",
               "Friday",
               "Saturday",
               "Sunday",
            ];

            if (
               !Array.isArray(parsedAvailabilityDays) ||
               !parsedAvailabilityDays.every(
                (day) => allowedDays.includes(day)
               ) ||
            new Set(parsedAvailabilityDays).size !==
               parsedAvailabilityDays.length
            ) {
               cleanupUploadedFiles();
               res.status(400).json({
                success: false,
                message: "Invalid availability days.",
               });
            return;
            }

            // Convert optional numeric fields.
            const parseOptionalNumber = (value: string) => {
                if (value === undefined || value === null || value === "") {
                    return null;
                }

                const number = Number(value);

                return Number.isInteger(number) && number >= 0
                    ? number
                    : NaN;
            };

            const parsedYearEstablished =
                parseOptionalNumber(yearEstablished);

            const parsedYearsExperience =
                parseOptionalNumber(yearsExperience);

            const parsedEventsCompleted =
                parseOptionalNumber(eventsCompleted);

            const parsedMaxEventsPerDay =
                parseOptionalNumber(maxEventsPerDay);

            const parsedAdvanceBookingDays =
                parseOptionalNumber(advanceBookingDays);

            const numericValues = [
                parsedYearEstablished,
                parsedYearsExperience,
                parsedEventsCompleted,
                parsedMaxEventsPerDay,
                parsedAdvanceBookingDays,
            ];

            if (numericValues.some((value) => Number.isNaN(value))) {
                cleanupUploadedFiles();
                res.status(400).json({
                    success: false,
                    message: "Please enter valid non-negative whole numbers.",
                });
                return;
            }
            const allowedPricingMethods = [
              "Negotiable",
              "Fixed",
              "Price Range",
              "Starting From",
            ];

            if (!allowedPricingMethods.includes(pricingMethod)) {
              cleanupUploadedFiles();
              res.status(400).json({
                success: false,
                message: "Please select a valid pricing method.",
               });
            return;
            }
            if (!String(serviceName || "").trim()) {
              cleanupUploadedFiles();
              res.status(400).json({
               success: false,
               message: "Please enter your main service name.",
               });
            return;
            }
            if (
              pricingMethod !== "Negotiable" &&
              !String(minimumPrice || "").trim()
            ) {
                cleanupUploadedFiles();
                res.status(400).json({
                  success: false,
                  message: "Please enter your minimum price.",
                });
            return;
            }
            if (
              pricingMethod === "Price Range" &&
              !String(maximumPrice || "").trim()
            ) {
               cleanupUploadedFiles();
               res.status(400).json({
                success: false,
                message: "Please enter your maximum price.",
               });
            return;
            }
            // Check pricing range.
            const minPrice = minimumPrice === "" || minimumPrice == null
               ? null
               : Number(minimumPrice);

            const maxPrice = maximumPrice === "" || maximumPrice == null
               ? null
               : Number(maximumPrice);

            if (
               (minPrice !== null &&
               (!Number.isFinite(minPrice) || minPrice < 0)) ||
               (maxPrice !== null &&
               (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
               (minPrice !== null &&
                maxPrice !== null &&
                minPrice > maxPrice)
            ) {
                cleanupUploadedFiles();
                res.status(400).json({
                  success: false,
                  message: "Please enter a valid pricing range.",
                });
             return;
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            // Save the vendor application.
            const vendor = await prisma.vendor.create({
                data: {
                    businessName: String(businessName).trim(),
                    ownerName: String(ownerName).trim(),
                    email: normalizedEmail,
                    phoneNumber: normalizedPhone,
                    password: hashedPassword,
                    category: String(category).trim(),

                    applicantType: type,
                    businessAddress: businessAddress || "",
                    location: businessAddress || "",
                    yearEstablished: parsedYearEstablished,
                    businessLogo: getFileName("businessLogo"),
                    description: description || "",

                    instagram: instagram || "",
                    facebook: facebook || "",
                    tiktok: tiktok || "",
                    website: website || "",

                    ownerRole: ownerRole || "Owner",
                    alternativePhone: alternativePhone || "",

                    licenseNumber: licenseNumber || "",
                    licenseExpiryDate: licenseExpiryDate || "",
                    licenseDocument: getFileName("licenseDocument"),
                    tinDocument: getFileName("tinDocument"),
                    registrationDocument: getFileName("registrationDocument"),

                    verificationDocType: verificationDocType || "",
                    verificationDocument: getFileName("verificationDocument"),

                    serviceName: serviceName || "",
                    serviceDescription: serviceDescription || "",
                    minimumPrice: minimumPrice || "",
                    maximumPrice: maximumPrice || "",
                    pricingMethod: pricingMethod || "Negotiable",
                    serviceAreas: parsedServiceAreas,

                    portfolioTitle: portfolioTitle || "",
                    portfolioDescription: portfolioDescription || "",
                    portfolioImage: portfolioImageNames[0] || "",
                    portfolioImages: portfolioImageNames,
                    portfolioUrl: portfolioUrl || "",
                    yearsExperience: parsedYearsExperience,
                    eventsCompleted: parsedEventsCompleted,

                    availabilityDays: parsedAvailabilityDays,
                    availabilityHours: availabilityHours || "",
                    maxEventsPerDay: parsedMaxEventsPerDay,
                    advanceBookingDays: parsedAdvanceBookingDays,
                    cancellationPolicy: cancellationPolicy || "",
                    travelsOutsideCity:
                        String(travelsOutsideCity) === "true",
                },
            });

            res.status(201).json({
                success: true,
                message: "Vendor application submitted successfully.",
                vendor: {
                    id: vendor.id,
                    businessName: vendor.businessName,
                    ownerName: vendor.ownerName,
                    email: vendor.email,
                    phoneNumber: vendor.phoneNumber,
                    category: vendor.category,
                    status: vendor.status,
                },
            });
        } catch (error) {
            cleanupUploadedFiles();

            console.error("Vendor registration failed:", error);

            res.status(500).json({
                success: false,
                message: "Unable to register vendor.",
            });
        }
    }
);

router.post("/vendors/login", async (req, res) => {
    try {
        const { email, password } =req.body;
        if (!email || !password) {
            res.status(400).json({
                success: false,
                message: "Email and password are required.",
            });
            return;
        }
        const vendor = await prisma.vendor.findUnique({
            where: { email:email.trim() },
        });
        if (!vendor) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
            return;
        }
        const passwordMatches = await bcrypt.compare(
            password,
            vendor.password
        );
        if (!passwordMatches) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
            return;
        }
        if (vendor.status !== "Approved") {
            res.status(403).json({
                success: false,
                message: 
                  vendor.status === "Rejected"
                     ? "Your vendor application has been rejected. Please contact the administrator."
                     : "Your vendor account is waiting for admin approval.",
            });
            return;
        }
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            res.status(500).json({
                success: false,
                message: "Server authentication is not configured.",
            });
            return;
        }
        const token = jwt.sign(
            {
                vendorId: vendor.id,
                role: "VENDOR",
            },
            secret,
            { expiresIn: "1h" }
        );
        res.status(200).json({
            success: true,
            message: "Vendor login successful.",
            token,
            vendor: {
                id: vendor.id,
                businessName: vendor.businessName,
                ownerName: vendor.ownerName,
                email: vendor.email,
                phoneNumber: vendor.phoneNumber,
                category: vendor.category,
                location: vendor.location,
                description: vendor.description,
                status: vendor.status,
            },
        });
    } catch (error) {
        console.error("Vendor login failed:", error);
        res.status(500).json({
            success: false,
            message: "Unable to log in. Please try again.",
        });
    }
});
router.get("/vendors/me", requireVendor, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader!.split(" ")[1];
        const secret = process.env.JWT_SECRET!;
        const decoded = jwt.verify(token, secret) as {
            vendorId: number;
            role: string;
        };
        const vendor = await prisma.vendor.findUnique({
            where: { id: decoded.vendorId },
            select: {
                id: true,
                businessName: true,
                ownerName: true,
                email: true,
                phoneNumber: true,
                category: true,
                location: true,
                description: true,
                serviceName: true,
                serviceDescription: true,
                servicePrice: true,
                portfolioTitle: true,
                portfolioDescription: true,
                portfolioImage: true,
                status: true,
            },
        });
        
        if (!vendor) {
            res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
            return;
        } 
        res.status(200).json({
            success: true,
            vendor,
        });
    } catch (error) {
        console.error("Failed to fetch vendor profile:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch vendor profile.",
        });
    }
});
router.put("/vendors/me", requireVendor, async (req, res) => {
    try {
        const authHeader = req.headers.authorization!;
        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_SECRET!;
        const decoded = jwt.verify(token, secret) as {
            vendorId: number;
            role: string;
        };
        const {
            businessName,
            ownerName,
            email,
            phoneNumber,
            category,
            location,
            description,
            serviceName,
            serviceDescription,
            servicePrice,
        } = req.body;
        if (
            !businessName?.trim() ||
            !ownerName?.trim() ||
            !email?.trim() ||
            !phoneNumber?.trim() ||
            !category?.trim()
        ) {
            res.status(400).json({
                success: false,
                message: "Please fill in all required fields.",
            });
            return;
        }
        const updatedVendor = await prisma.vendor.update({
            where: { id: decoded.vendorId },
            data: {
                businessName: businessName.trim(),
                ownerName: ownerName.trim(),
                email: email.trim(),
                phoneNumber: phoneNumber.trim(),
                category: category.trim(),
                location: location.trim() || "",
                description: description?.trim() || "",
                serviceName: serviceName?.trim() || "",
                serviceDescription: serviceDescription?.trim() || "",
                servicePrice: servicePrice?.trim() || "",
            },
            select: {
               id: true,
               businessName: true,
               ownerName: true,
               email: true,
               phoneNumber: true,
               category: true,
               location: true,
               description: true,
               serviceName: true,
               serviceDescription: true,
               servicePrice: true,
               status: true, 
            },
        });
        res.status(200).json({
            success: true,
            message: "Vendor profile updated successfully.",
            vendor: updatedVendor,
        });
    } catch (error) {
        console.error("Failed to update vendor profile:", error);
        res.status(500).json({
            success: false,
            message: "Unable to update vendor profile.",
        });
    }
});
router.put("/vendors/me/services", requireVendor, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader!.split(" ")[1];
        const secret = process.env.JWT_SECRET!;
        const decoded = jwt.verify(token, secret) as {
            vendorId: number;
            role: string;
        };
        const { serviceName, serviceDescription, servicePrice } = req.body;
        const vendor = await prisma.vendor.update({
            where: { id: decoded.vendorId },
            data: {
                serviceName: serviceName?.trim() || "",
                serviceDescription: serviceDescription?.trim() || "",
                servicePrice: servicePrice?.toString().trim() || "",
            },
            select: {
                id: true,
                serviceName: true,
                serviceDescription: true,
                servicePrice: true,
            },
        });
        res.status(200).json({
            success: true,
            message: "Services saved successfully.",
            vendor,
        });
    } catch (error) {
        console.error("Failed to save vendor services:", error);
        res.status(500).json({
            success: false,
            message: "Unable to save services.",
        });
    }
});
router.put("/vendors/me/portfolio", requireVendor, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader!.split(" ")[1];
        const secret = process.env.JWT_SECRET!;
        const decoded = jwt.verify(token, secret) as {
            vendorId:number;
            role: string;
        };
        const { portfolioTitle, portfolioDescription, portfolioImage} = req.body;
        const vendor = await prisma.vendor.update({
            where: { id: decoded.vendorId },
            data: {
                portfolioTitle: portfolioTitle?.trim() || "",
                portfolioDescription: portfolioDescription?.trim() || "",
                portfolioImage: portfolioImage?.trim() || "",
            },
            select: {
                id: true,
                portfolioTitle: true,
                portfolioDescription: true,
                portfolioImage: true,
            },
        });
        res.status(200).json({
            success: true,
            message: "Portfolio saved successfully.",
            vendor,
        });
    } catch (error) {
        console.error("Failed to save vendor portfolio:", error);
        res.status(500).json({
            success: false,
            message: "Unable to save portfolio.",
        });
    }
});
router.post("/requests", async (req, res) => {
    try {
        const {
            clientName,
            clientEmail,
            phoneNumber,
            eventType,
            eventDate,
            eventLocation,
            guestCount,
            budget,
            message,
            selectedVendors,
        } = req.body;

        if (
            !clientName ||
            !phoneNumber ||
            !eventType ||
            !eventDate ||
            !Array.isArray(selectedVendors) ||
            selectedVendors.length === 0
        ) {
            res.status(400).json({
                success: false,
                message: "Please provide event details and select at least one vendor.",
            });
            return;
        }
        const vendorConnections = [];
        for (const selected of selectedVendors) {
            const vendor = await prisma.vendor.findFirst({
                where: {
                    businessName: selected.businessName,
                    category: selected.category,
                },
                select: {
                    id: true,
                },
            });
            if (!vendor) {
                res.status(404).json({
                    success: false,
                    message: `Selected vendor ${selected.businessName} was not found.`,
                });
                return;
            }
            vendorConnections.push({
                vendorId: vendor.id,
                category: selected.category,
            });
        }
        const request = await prisma.eventRequest.create({
            data: {
                clientName,
                clientEmail,
                phoneNumber,
                eventType,
                eventDate,
                eventLocation: eventLocation || "",
                guestCount: String(guestCount || ""),
                budget: String(budget || ""),
                message: message || "",
                SelectedVendors: {
                    create: vendorConnections.map((vendor) => ({
                        category: vendor.category,
                        vendor: {
                            connect: {
                                id: vendor.vendorId,
                            },
                        },
                    })),
                },
            },
        });
        res.status(201).json({
            success: true,
            message: "Booking request submitted successfully.",
            request,
        });
    } catch (error) {
        console.error("Failed to create booking request:", error);
        res.status(500).json({
            success: false,
            message: "Unable to submit booking request.",
        });
    }
});
router.get("/vendors/requests", requireVendor, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader!.split(" ")[1];
        const secret = process.env.JWT_SECRET!;
        const decoded = jwt.verify(token, secret) as {
            vendorId: number;
            role: string;
        };
        const VendorRequests = await prisma.selectedVendor.findMany({
            where: {
                vendorId: decoded.vendorId,
            },
            include: {
                eventRequest: true,
            },
            orderBy: {
                eventRequest: {
                    createdAt: "desc",
                },
            },
        });
        const requests = VendorRequests.map((item: (typeof VendorRequests)[number]) => {
            const {
                phoneNumber,
                clientEmail,
                ...requestDetails
            } = item.eventRequest;
            return {
                ...requestDetails,
                category: item.category,

                ...(item.eventRequest.status === "Approved"
                    ? {
                        phoneNumber,
                        clientEmail,
                    }
                : {}),
            };
        });
             
        
        res.status(200).json({
            success: true,
            requests,
        });
    } catch (error) {
        console.error("Failed to fetch vendor requests:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch vendor requests.",        
        });
    }
});
router.put("/vendors/me/settings", requireVendor, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader!.split(" ")[1];
        const secret = process.env.JWT_SECRET!;
        const decoded = jwt.verify(token, secret) as {
            vendorId: number;
            role: string;
        };
        const {
            email,
            currentPassword,
            newPassword,
            confirmPassword,
        } = req.body;
        if (!email || !email.trim()) {
            res.status(400).json({
                success: false,
                message: "Email address is required.",
            });
            return;
        }
        const vendor = await prisma.vendor.findUnique({
            where: { id: decoded.vendorId },
        });
        if (!vendor) {
            res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
            return;
        }
        const existingEmail = await prisma.vendor.findUnique({
            where: { email: email.trim() },
        });
        if (existingEmail && existingEmail.id !== vendor.id) {
            res.status(409).json({
                success: false,
                message: "This email address is already in use.",
            });
            return;
        }
        const updateData: {
            email: string;
            password?: string;
        } = {
            email: email.trim(),
        };
        if (currentPassword || newPassword || confirmPassword) {
            if (!currentPassword || !newPassword || !confirmPassword) {
                res.status(400).json({
                    success: false,
                    message: "Please complete all password fields.",
                });
                return;
            }
            if (newPassword !== confirmPassword) {
                res.status(400).json({
                    success: false,
                    message: "New password and confirmation do not match.",
                });
                return;
            }
            if (newPassword.length < 8) {
                res.status(400).json({
                    success: false,
                    message: "New password must be at least 8 characters.",
                });
                return;
            }
            const passwordMatches = await bcrypt.compare(
                currentPassword,
                vendor.password
            );
            if (!passwordMatches) {
                res.status(400).json({
                    success: false,
                    message: "Current password is incorrect.",
                });
                return;
            }
            updateData.password = await bcrypt.hash(newPassword, 10);
        }
        const updatedVendor = await prisma.vendor.update({
            where: {
                id: decoded.vendorId
            },
            data: updateData,
            select: {
                id: true,
                businessName: true,
                ownerName: true,
                email: true,
                phoneNumber: true,
                category: true,
                location: true,
                description: true,
                status: true,
            },
        });
        res.status(200).json({
            success: true,
            message: "Settings updated successfully.",
            vendor: updatedVendor,
        });    
    } catch (error) {
        console.error("Failed to update vendor settings:", error);
        res.status(500).json({
            success: false,
            message: "Unable to update settings.",
        });
    }
});
router.delete("/vendors/me", requireVendor, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader!.split(" ")[1];

        const secret = process.env.JWT_SECRET!;

        const decoded = jwt.verify(token, secret) as {
            vendorId: number;
            role: string;
        };

        const { currentPassword } = req.body;

        if (!currentPassword) {
            res.status(400).json({
                success: false,
                message: "Current password is required.",
            });
            return;
        }

        const vendor = await prisma.vendor.findUnique({
            where: { id: decoded.vendorId },
        });

        if (!vendor) {
            res.status(404).json({
                success: false,
                message: "Vendor account not found.",
            });
            return;
        }

        const passwordMatches = await bcrypt.compare(
            currentPassword,
            vendor.password
        );

        if (!passwordMatches) {
            res.status(400).json({
                success: false,
                message: "Incorrect password. Account deletion cancelled.",
            });
            return;
        }

        await prisma.vendor.delete({
            where: { id: decoded.vendorId },
        });

        res.status(200).json({
            success: true,
            message: "Your vendor account has been permanently deleted.",
        });

    } catch (error) {
        console.error("Failed to delete vendor account:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete your account.",
        });
    }
});
router.get("/vendors/public", async (req, res) => {
    try {
        const vendors = await prisma.vendor.findMany({
            where: {
                status: "Approved",
            },
            select: {
                id: true,
                businessName: true,
                category: true,
                location: true,
                description: true,
                serviceName: true,
                serviceDescription: true,
                servicePrice: true,
                portfolioTitle: true,
                portfolioDescription: true,
                portfolioImage: true,
            },
            orderBy: {
                businessName: "asc",
            },
        });
        res.status(200).json({
            success: true,
            vendors,
        });
    } catch (error) {
        console.error("Failed to fetch approved vendors:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch vendors.",
        });
    }
});
router.get("/vendors/public/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <=0) {
            res.status(400).json({
                success: false,
                message: "Invalid vendor ID.",
            });
            return;
        }
        const vendor = await prisma.vendor.findFirst({
            where: {
                id,
                status: "Approved",
            },
            select: {
                id: true,
                businessName: true,
                category: true,
                location: true,
                description: true,
                serviceName: true,
                serviceDescription: true,
                servicePrice: true,
                portfolioTitle: true,
                portfolioDescription: true,
                portfolioImage: true,
            },
        });
        if (!vendor) {
            res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
            return;
        }
        res.status(200).json({
            success: true,
            vendor,
        });
    } catch (error) {
        console.error("Failed to fetch vendor:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch vendor.",
        });
    }
});
router.get("/admin/vendors", requireAdmin, async (req, res) => {
    try {
        const vendors = await prisma.vendor.findMany({
            select: {
              id: true,
              businessName: true,
              ownerName: true,
              email: true,
              phoneNumber: true,
              category: true,
              applicantType: true,
              businessAddress: true,
              location: true,
              yearEstablished: true,
              businessLogo: true,
              description: true,

              instagram: true,
              facebook: true,
              tiktok: true,
              website: true,

              ownerRole: true,
              alternativePhone: true,

              licenseNumber: true,
              licenseExpiryDate: true,
              licenseDocument: true,
              tinDocument: true,
              registrationDocument: true,
              verificationDocType: true,
              verificationDocument: true,

              serviceName: true,
              serviceDescription: true,
              minimumPrice: true,
              maximumPrice: true,
              pricingMethod: true,
              serviceAreas: true,

              portfolioTitle: true,
              portfolioDescription: true,
              portfolioImage: true,
              portfolioImages: true,
              portfolioUrl: true,
              yearsExperience: true,
              eventsCompleted: true,

              availabilityDays: true,
              availabilityHours: true,
              maxEventsPerDay: true,
              advanceBookingDays: true,
              cancellationPolicy: true,
              travelsOutsideCity: true,

              status: true,
              createdAt: true,
            },
             orderBy: {
                createdAt: "desc",
             },
        });
        res.status(200).json({
          success: true,
          vendors,
        });
    } catch (error) {
        console.error("Failed to fetch admin vendors:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch vendors.",
        });
    }
});

router.get("/admin/vendors/:vendorId/documents/:field",
    requireAdmin,
    async (req, res) => {
        try {
            const vendorId = Number(req.params.vendorId);
            const field = req.params.field;

            if (!Number.isInteger(vendorId) || vendorId <= 0) {
                res.status(400).json({
                    success: false,
                    message: "Invalid vendor ID.",
                });
                return;
            }

            const allowedFields = [
                "licenseDocument",
                "tinDocument",
                "registrationDocument",
                "verificationDocument",
            ] as const;

            if (!allowedFields.includes(field as typeof allowedFields[number])) {
                res.status(400).json({
                    success: false,
                    message: "Invalid document type.",
                });
                return;
            }

            const vendor = await prisma.vendor.findUnique({
                where: { id: vendorId },
                select: {
                    licenseDocument: true,
                    tinDocument: true,
                    registrationDocument: true,
                    verificationDocument: true,
                },
            });

            if (!vendor) {
                res.status(404).json({
                    success: false,
                    message: "Vendor not found.",
                });
                return;
            }

            const filename = vendor[field as typeof allowedFields[number]];

            if (!filename) {
                res.status(404).json({
                    success: false,
                    message: "Document not found.",
                });
                return;
            }

            const safeFilename = path.basename(filename);

            const filePath = path.join(
                process.cwd(),
                "uploads",
                "private",
                safeFilename
            );

            if (!fs.existsSync(filePath)) {
                res.status(404).json({
                    success: false,
                    message: "Document file is missing.",
                });
                return;
            }

            res.sendFile(filePath, {
                headers: {
                    "Content-Disposition": `inline; filename="${safeFilename}"`,
                },
            });
        } catch (error) {
            console.error("Failed to open vendor document:", error);

            res.status(500).json({
                success: false,
                message: "Unable to open document.",
            });
        }
});
router.put("/admin/vendors/:id/status", requireAdmin, async (req, res) => {
        try {
            const id = Number(req.params.id);
            const { status } = req.body;

            if (!Number.isInteger(id) || id<=0) {
                res.status(400).json({
                    success: false,
                    message: "Invalid vendor ID.",
                });
                return;
            }
            if (status !== "Approved" && status !== "Rejected") {
                res.status(400).json({
                    success: false,
                    message: "Invalid vendor status.",
                });
                return;
            }
            const existingVendor = await prisma.vendor.findUnique({
                where: { id },  
            });
            if (!existingVendor) {
                res.status(404).json({
                    success: false,
                    message: "Vendor not found.",
                });
                return;
            }
            const vendor = await prisma.vendor.update({
                where: { id },
                data: { status },
                select: {
                    id: true,
                    businessName: true,
                    status: true,
                },
            });
            res.status(200).json({
                success: true,
                message: `Vendor ${status.toLowerCase()} successfully.`,
                vendor,
            });
        } catch (error) {
            console.error("Failed to update vendor status:", error);
            res.status(500).json({
                success: false,
                message: "Unable to update vendor status.",
            });
        }
    });
    router.delete("/admin/vendors/:id", requireAdmin, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid vendor ID.",
            });
            return;
        }

        const existingVendor = await prisma.vendor.findUnique({
            where: { id },
        });

        if (!existingVendor) {
            res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
            return;
        }

        await prisma.vendor.delete({
            where: { id },
        });

        res.status(200).json({
            success: true,
            message: "Vendor account deleted successfully.",
        });
    } catch (error) {
        console.error("Failed to delete vendor:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete vendor.",
        });
    }
});
router.get("/admin/statistics", requireAdmin, async (req, res) => {
    try {
        const [
            totalRequests,
            pendingRequests,
            approvedRequests,
            rejectedRequests,
            totalVendors,
            pendingVendors,
            approvedVendors,
            rejectedVendors,
        ] = await Promise.all([
            prisma.eventRequest.count(),
            prisma.eventRequest.count({ where: { status: "Pending" } }),
            prisma.eventRequest.count({ where: { status: "Approved" } }),
            prisma.eventRequest.count({ where: { status: "Rejected" } }),

            prisma.vendor.count(),
            prisma.vendor.count({ where: { status: "Pending" } }),
            prisma.vendor.count({ where: { status: "Approved" } }),
            prisma.vendor.count({ where: { status: "Rejected" } }),
        ]);

        res.status(200).json({
            success: true,
            statistics: {
                requests: {
                    total: totalRequests,
                    pending: pendingRequests,
                    approved: approvedRequests,
                    rejected: rejectedRequests,
                },
                vendors: {
                    total: totalVendors,
                    pending: pendingVendors,
                    approved: approvedVendors,
                    rejected: rejectedVendors,
                },
            },
        });
    } catch (error) {
        console.error("Failed to fetch admin statistics:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch admin statistics.",
        });
    }
});
    router.get("/admin/requests", requireAdmin, async (req, res) => {
        try {
            const requests = await prisma.eventRequest.findMany({
                include: {
                    SelectedVendors: {
                        include: {
                            vendor: {
                                select: {
                                    id: true,
                                    businessName: true,
                                    category: true,
                                    location: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
            });
            res.status(200).json({
                success: true,
                requests,
            });
        } catch (error) {
            console.error("Failed to fetch client requests:", error);

            res.status(500).json({
                success: false,
                message: "Unable to fetch client requests.",
            });
        }
    });
    router.put("/admin/requests/:id/status", requireAdmin, async (req, res) => {
        try {
            const id = String(req.params.id);
            const { status } = req.body;

            if (status !== "Approved" && status !== "Rejected") {
                res.status(400).json({
                    success: false,
                    message: "Invalid request status.",
                });
                return;
            }
            const existingRequest = await prisma.eventRequest.findUnique({
                where: { id },
            });
            if (!existingRequest) {
                res.status(404).json({
                    success: false,
                    message: "Booking request not found.",
                });
                return;
            }
            const request = await prisma.eventRequest.update({
                where: { id },
                data: { status },
            });
            res.status(200).json({
                success: true,
                message: `Booking request ${status.toLowerCase()} successfully.`,
                request,
            });
        } catch (error) {
            console.error("Failed to update client request:", error);
            res.status(500).json({
                success: false,
                message: "Unable to update booking request status.",
            });
        }
    });
router.post("/requests/track", async (req, res) => {
    try {
        const { bookingId, phoneNumber } = req.body;

        if (!bookingId || !phoneNumber) {
            res.status(400).json({
                success: false,
                message: "Booking reference and phone number are required.",
            });
            return;
        }
        const request = await prisma.eventRequest.findUnique({
            where: {
                id: bookingId,
            },
            select: {
                id: true,
                phoneNumber: true,
                eventType: true,
                eventDate: true,
                status: true,
                createdAt: true,
            },
        });
        if (!request || request.phoneNumber !== phoneNumber.trim()) {
            res.status(404).json({
                success: false,
                message: "Booking not found. Please check your details.",
            });
            return;
        }
        res.status(200).json({
            success: true,
            booking: request,
        });

    } catch (error) {
        console.error("Failed to track booking:", error);

        res.status(500).json({
            success: false,
            message: "Unable to check booking status.",
        });
    }
});
const privateUploadPath = path.join(
    process.cwd(),
    "uploads",
    "private"
);
router.get("/admin/vendors/:id/documents/:documentType",requireAdmin, async (req,res) => {
    try {
        const vendorId = Number(req.params.id);
        const documentType = String(req.params.documentType);
        const allowedDocuments = [
            "licenseDocument",
            "tinDocument",
            "registrationDocument",
            "verificationDocument",
        ];
        if (
            !Number.isInteger(vendorId) ||
            vendorId <=0 ||
            !allowedDocuments.includes(documentType)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid vendor or document type.",
            });
            return;
        }
        const vendor = await prisma.vendor.findUnique({
            where: {id: vendorId},
            select: {
                licenseDocument: true,
                tinDocument: true,
                registrationDocument: true,
                verificationDocument: true,
            },
        });
        if (!vendor) {
            res.status(404).json({
                success: false,
                message: "Vendor not found.",
            });
            return;
        }
        const documentFiles: Record<string, string> = {
            licenseDocument: vendor.licenseDocument,
            tinDocument: vendor.tinDocument,
            registrationDocument: vendor.registrationDocument,
            verificationDocument: vendor.verificationDocument,
        };
        const filename = documentFiles[documentType];

        if (!filename) {
            res.status(404).json({
                success: false,
                message: "Document not found.",
            });
            return;
        }
        const safeFilename = path.basename(filename);

        if (safeFilename !== filename) {
            res.status(400).json({
                success: false,
                message: "Invalid document filename.",
            });
            return;
        }
        const filePath = path.join(
            privateUploadPath,
            safeFilename
        );
        if (!fs.existsSync(filePath)) {
            res.status(404).json({
                success: false,
                message: "Document file does not exist.",
            });
            return;
        }
        res.sendFile(safeFilename, {
            root: privateUploadPath,
        });
    } catch (error) {
        console.error("Document access failed:", error);

        res.status(500).json({
            success: false,
            message: "Unable to access document.",
        });
    }
});
export default router;