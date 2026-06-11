const WEBSITE_NAME_REQUIRED_MESSAGE = "Website name is required";
const WEBSITE_NAME_MIN_MESSAGE = "Website name must be at least 2 characters";
const WEBSITE_NAME_MAX_MESSAGE = "Website name must not exceed 60 characters";
const WEBSITE_NAME_INVALID_MESSAGE = "Website name contains invalid characters";
const DOMAIN_INVALID_MESSAGE = "Enter a valid domain (example.com)";
const DOMAIN_MAX_MESSAGE = "Domain must not exceed 253 characters";

// Match backend regex exactly (escaped hyphen)
const WEBSITE_NAME_REGEX = /^[A-Za-z0-9 .,_&()\-]+$/;
const DOMAIN_REGEX =
  /^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

export function validateWebsiteName(value: string): string | null {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return WEBSITE_NAME_REQUIRED_MESSAGE;
  }

  if (trimmedValue.length < 2) {
    return WEBSITE_NAME_MIN_MESSAGE;
  }

  if (trimmedValue.length > 60) {
    return WEBSITE_NAME_MAX_MESSAGE;
  }

  if (!WEBSITE_NAME_REGEX.test(trimmedValue)) {
    return WEBSITE_NAME_INVALID_MESSAGE;
  }

  return null;
}

// Match backend validation exactly (no trim in validation function)
// Note: Domain should be trimmed before calling this function if needed
export function validateDomain(value: string | null | undefined): string | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (value.length > 253) {
    return DOMAIN_MAX_MESSAGE;
  }

  if (/\s/.test(value) || !value.includes(".") || value.includes("..")) {
    return DOMAIN_INVALID_MESSAGE;
  }

  if (!DOMAIN_REGEX.test(value)) {
    return DOMAIN_INVALID_MESSAGE;
  }

  return null;
}

