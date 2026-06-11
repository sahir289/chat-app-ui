import { CountryCodeItem, countryCodes } from "@/services/data/countryCodes";

export default function ParsePhoneNumber(phone: string | null): { country: CountryCodeItem | null; number: string } {
    if (!phone || !phone.trim()) {
      return { country: countryCodes.find((c) => c.code === "US") || countryCodes[0] || null, number: "" };
    }
  
    // Remove all whitespace
    const cleanPhone = phone.trim().replace(/\s+/g, "");
  
    // Try to find matching country code
    // Sort by dial code length (longest first) to match longer codes first (e.g., +1 before +12)
    const sortedCodes = [...countryCodes].sort((a, b) => b.dial_code.length - a.dial_code.length);
    
    for (const country of sortedCodes) {
      const dialCode = country.dial_code.replace(/\+/g, "");
      if (cleanPhone.startsWith(country.dial_code)) {
        const number = cleanPhone.slice(country.dial_code.length);
        return { country, number };
      }
      // Also check without + prefix
      if (cleanPhone.startsWith(dialCode)) {
        const number = cleanPhone.slice(dialCode.length);
        return { country, number };
      }
    }
  
      // If no country code found, default to US and return the whole number
    return { country: countryCodes.find((c) => c.code === "US") || countryCodes[0] || null, number: cleanPhone.startsWith("+") ? cleanPhone.slice(1) : cleanPhone };
  }