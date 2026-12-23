
import multer from "multer";
import path from "path";
import fs from "fs";

const privateUploadPath = path.join(
    process.cwd(),
    "uploads",
    "private"
);

const portfolioUploadPath = path.join(
    process.cwd(),
    "uploads",
    "portfolio"
);

const paymentUploadPath = path.join(
    process.cwd(),
    "uploads",
    "payment-proofs"
);

fs.mkdirSync(privateUploadPath, { recursive: true });
fs.mkdirSync(portfolioUploadPath, { recursive: true });
fs.mkdirSync(paymentUploadPath, { recursive: true });

const privateFields = [
    "licenseDocument",
    "tinDocument",
    "registrationDocument",
    "verificationDocument",
];

const portfolioFields = [
    "businessLogo",
    "portfolioImages",
    "workGalleryImages",
];

const createFilename = (
    _req: Express.Request,
    file: Express.Multer.File,
    callback: (error: Error | null, filename: string) => void
) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;

    callback(null, filename);
};

const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        if (privateFields.includes(file.fieldname)) {
            callback(null, privateUploadPath);
        } else if (portfolioFields.includes(file.fieldname)) {
            callback(null, portfolioUploadPath);
        } else {
            callback(new Error("Unexpected file field."), "");
        }
    },
    filename: createFilename,
});

const fileFilter: multer.Options["fileFilter"] = (
    _req,
    file,
    callback
) => {
    const isPrivateDocument = privateFields.includes(file.fieldname);
    const isPortfolioImage = portfolioFields.includes(file.fieldname);

    const allowedPrivateTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
    ];

    const allowedImageTypes = [
        "image/jpeg",
        "image/png",
    ];

    if (
        isPrivateDocument &&
        allowedPrivateTypes.includes(file.mimetype)
    ) {
        callback(null, true);
    } else if (
        isPortfolioImage &&
        allowedImageTypes.includes(file.mimetype)
    ) {
        callback(null, true);
    } else {
        callback(new Error("Invalid file type or file field."));
    }
};

export const uploadVendorApplication = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 35,
    },
}).fields([
    { name: "licenseDocument", maxCount: 1 },
    { name: "tinDocument", maxCount: 1 },
    { name: "registrationDocument", maxCount: 1 },
    { name: "verificationDocument", maxCount: 1 },
    { name: "businessLogo", maxCount: 1 },
    { name: "portfolioImages", maxCount: 10 },
    { name: "workGalleryImages", maxCount: 20 },
]);
export const uploadWorkGalleryImages = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 20,
    },
}).array("workGalleryImages", 20);

// Keep these exports temporarily for compatibility with existing routes.
export const uploadPrivateDocuments = multer({
    storage: multer.diskStorage({
        destination: (_req, _file, callback) =>
            callback(null, privateUploadPath),
        filename: createFilename,
    }),
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 4,
    },
});

export const uploadPortfolioImages = multer({
    storage: multer.diskStorage({
        destination: (_req, _file, callback) =>
            callback(null, portfolioUploadPath),
        filename: createFilename,
    }),
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 10,
    },
});
export const uploadPaymentScreenshot = multer({
    storage: multer.diskStorage({
        destination: (_req, _file, callback) =>
            callback(null, paymentUploadPath),
        filename: createFilename,
    }),
    fileFilter: (_req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
        ];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(new Error("Only JPG and PNG images are allowed."));
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },
}).single("paymentScreenshot");