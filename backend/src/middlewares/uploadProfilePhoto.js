
import multer from "multer";

// Allowed image types
const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    const error = new Error(
      "Only JPG, PNG, and WEBP images are allowed"
    );
    error.statusCode = 400;
    return callback(error);
  }

  callback(null, true);
};

const uploadProfilePhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
    files: 1,
  },
});

export default uploadProfilePhoto;
