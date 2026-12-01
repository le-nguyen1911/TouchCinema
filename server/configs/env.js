const REQUIRED_ENV_VARS = [
  "MONGODB_URI",
  "CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "CLIENT_URL",
  "TMDB_ACCESS_TOKEN",
  "VNPAY_TMN_CODE",
  "VNPAY_HASH_SECRET",
  "VNPAY_RETURN_URL",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASS",
];

const OPTIONAL_ENV_VARS = ["OPENAI_API_KEY", "VNPAY_HOST", "TMDB_BASE_URL", "PORT"];

/**
 * Validate required and optional environment variables at startup without logging secret values.
 */
export const validateEnv = () => {
  const missingRequired = REQUIRED_ENV_VARS.filter(
    (key) => !process.env[key] || !String(process.env[key]).trim()
  );

  if (missingRequired.length > 0) {
    console.warn(
      `[ENV] Missing required environment variables: ${missingRequired.join(", ")}`
    );
  }

  const missingOptional = OPTIONAL_ENV_VARS.filter(
    (key) => !process.env[key] || !String(process.env[key]).trim()
  );

  if (missingOptional.includes("OPENAI_API_KEY")) {
    console.warn(
      "[ENV] OPENAI_API_KEY is not set. AI chatbot responses will use fallback/disabled mode."
    );
  }
};
