const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');

dotenv.config();

let isCloudinaryConfigured = false;

if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  isCloudinaryConfigured = true;
} else {
  console.log('Cloudinary credentials missing. Running in Mock Upload Mode.');
}

/**
 * Uploads a file buffer to Cloudinary or falls back to a mock URL.
 * @param {Buffer} fileBuffer - The file buffer from multer.
 * @param {string} folder - Target folder on Cloudinary.
 * @returns {Promise<string>} The uploaded image secure URL.
 */
const uploadImage = async (fileBuffer, folder = 'serveu_complaints') => {
  if (!isCloudinaryConfigured) {
    // If not configured, return a nice default mock placeholder image
    return 'https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg';
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

module.exports = { uploadImage };
