import { FormEvent, useState } from "react";
import { authJson } from "@/utils/authClient";
import { validateWebsiteName, validateDomain } from "@/utils/propertyValidation";
import { CreatePropertyResponse } from "./types";

const WEBSITE_NAME_REQUIRED_MESSAGE = "Website name is required";
const WEBSITE_NAME_MIN_MESSAGE = "Website name must be at least 2 characters";
const WEBSITE_NAME_MAX_MESSAGE = "Website name must not exceed 60 characters";
const WEBSITE_NAME_INVALID_MESSAGE = "Website name contains invalid characters";
const WEBSITE_NAME_EXISTS_MESSAGE = "Website name already exists";
const DOMAIN_INVALID_MESSAGE = "Enter a valid domain (example.com)";
const DOMAIN_MAX_MESSAGE = "Domain must not exceed 253 characters";
const DOMAIN_EXISTS_MESSAGE = "Domain already exists";

type FieldErrors = {
  name: string | null;
  domain: string | null;
};

export function usePropertySnippetPanel(onPropertyCreated?: () => void) {
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [snippet, setSnippet] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({
    name: null,
    domain: null,
  });
  const [copied, setCopied] = useState(false);

  const nameValidationError = validateWebsiteName(name);
  // Trim domain before validation to match backend behavior (validation doesn't trim)
  const domainValidationError = validateDomain(domain.trim() || null);
  const isFormInvalid = Boolean(nameValidationError || domainValidationError);

  const handleNameChange = (value: string) => {
    setName(value);
    setSubmitError(null);

    if (fieldErrors.name) {
      setFieldErrors((prev) => ({ ...prev, name: validateWebsiteName(value) }));
    }
  };

  const handleDomainChange = (value: string) => {
    setDomain(value);
    setSubmitError(null);

    if (fieldErrors.domain) {
      // Trim before validation to match backend behavior (validation doesn't trim)
      const trimmed = value.trim();
      setFieldErrors((prev) => ({ ...prev, domain: validateDomain(trimmed || null) }));
    }
  };

  const handleNameBlur = () => {
    setFieldErrors((prev) => ({ ...prev, name: validateWebsiteName(name) }));
  };

  const handleDomainBlur = () => {
    // Trim before validation to match backend behavior (validation doesn't trim)
    const trimmed = domain.trim();
    setFieldErrors((prev) => ({ ...prev, domain: validateDomain(trimmed || null) }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setCopied(false);

    // Trim domain before validation to match backend behavior (validation doesn't trim)
    const nextFieldErrors: FieldErrors = {
      name: validateWebsiteName(name),
      domain: validateDomain(domain.trim() || null),
    };

    setFieldErrors(nextFieldErrors);

    if (nextFieldErrors.name || nextFieldErrors.domain) {
      return;
    }

    try {
      setIsLoading(true);
      const result = await authJson<CreatePropertyResponse>(
        "/api/properties",
        "POST",
        {
          name: name.trim(),
          domain: domain.trim() || undefined,
        },
      );

      if (result.error || !result.data) {
        const errorMessage = result.error || "Failed to create property";
        const errorLower = errorMessage.toLowerCase();

        // Check for name-related errors (exact match or contains "name" but not "domain")
        if (
          errorMessage === WEBSITE_NAME_REQUIRED_MESSAGE ||
          errorMessage === WEBSITE_NAME_MIN_MESSAGE ||
          errorMessage === WEBSITE_NAME_MAX_MESSAGE ||
          errorMessage === WEBSITE_NAME_INVALID_MESSAGE ||
          errorMessage === WEBSITE_NAME_EXISTS_MESSAGE ||
          (errorLower.includes("name") && !errorLower.includes("domain"))
        ) {
          setFieldErrors((prev) => ({ ...prev, name: errorMessage }));
          return;
        }

        // Check for domain-related errors (exact match or contains "domain")
        if (
          errorMessage === DOMAIN_INVALID_MESSAGE ||
          errorMessage === DOMAIN_MAX_MESSAGE ||
          errorMessage === DOMAIN_EXISTS_MESSAGE ||
          errorLower.includes("domain")
        ) {
          setFieldErrors((prev) => ({ ...prev, domain: errorMessage }));
          return;
        }

        setSubmitError(errorMessage);
        return;
      }

      setSnippet(result.data.snippet);
      // Clear form fields after successful snippet generation
      setName("");
      setDomain("");
      setFieldErrors({ name: null, domain: null });
      // Call callback to refresh properties list
      if (onPropertyCreated) {
        onPropertyCreated();
      }
    } catch (err: any) {
      setSubmitError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!snippet) return;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return {
    name,
    domain,
    snippet,
    isLoading,
    submitError,
    fieldErrors,
    copied,
    isFormInvalid,
    handleNameChange,
    handleDomainChange,
    handleNameBlur,
    handleDomainBlur,
    handleSubmit,
    handleCopy,
  };
}

