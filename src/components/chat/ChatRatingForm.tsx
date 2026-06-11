"use client";

import { useState, FormEvent } from "react";
import { BACKEND_URL } from "./constants";

type RatingValue = "POOR" | "FAIR" | "GOOD" | "VERY_GOOD" | "EXCELLENT";

interface ChatRatingFormProps {
  chatId: string;
  sessionId: string;
  submitted?: boolean;
  onSubmitted?: () => void;
  primaryColor?: string;
}

const RATING_OPTIONS: { value: RatingValue; label: string; stars: number }[] = [
  { value: "POOR", label: "Poor", stars: 1 },
  { value: "FAIR", label: "Fair", stars: 2 },
  { value: "GOOD", label: "Good", stars: 3 },
  { value: "VERY_GOOD", label: "Very Good", stars: 4 },
  { value: "EXCELLENT", label: "Excellent", stars: 5 },
];

export function ChatRatingForm({
  chatId,
  sessionId,
  submitted = false,
  onSubmitted,
  primaryColor = "#292555",
}: ChatRatingFormProps) {
  const [selectedRating, setSelectedRating] = useState<RatingValue | null>(null);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(submitted);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedRating) {
      setError("Please select a rating");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/widget/chats/${chatId}/rating`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          sessionId,
          rating: selectedRating,
          comment: null,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit rating. Please try again.");
      }

      setIsSubmitted(true);
      setIsSubmitting(false);
      onSubmitted?.();
    } catch (err: any) {
      setError(err?.message || "Failed to submit rating. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (isSubmitted || submitted) {
    return (
      <div
        className="mx-3 mb-3 rounded-2xl border bg-white p-5 shadow-sm sm:mx-4 sm:mb-4 sm:p-6"
        style={{
          borderColor: `${primaryColor}20`,
          boxShadow: `0 1px 3px 0 ${primaryColor}10, 0 1px 2px -1px ${primaryColor}10`,
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: primaryColor }}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-gray-900">
              Thanks for your rating
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Your rating was submitted successfully. You can start a new chat whenever you need more help.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="mx-3 mb-3 rounded-2xl border bg-white p-5 shadow-sm sm:mx-4 sm:mb-4 sm:p-6"
      style={{ 
        borderColor: `${primaryColor}20`,
        boxShadow: `0 1px 3px 0 ${primaryColor}10, 0 1px 2px -1px ${primaryColor}10`
      }}
    >
          {/* Header */}
          <div className="mb-5">
            <div className="mb-3 flex items-center gap-2">
              <div 
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: primaryColor }}
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-gray-900 sm:text-lg">
                Rate your experience
              </h3>
            </div>
            {/* <p className="text-sm text-gray-600">
              Your conversation has ended. Help us improve by rating your experience.
            </p> */}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div 
                className="rounded-lg border bg-red-50 px-4 py-3"
                style={{ borderColor: '#fecaca' }}
              >
                <div className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 shrink-0 text-red-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-sm font-medium text-red-700">{error}</p>
                </div>
              </div>
            )}

            {/* Star Rating */}
            <div className="space-y-3">
              {/* <label className="block text-sm font-medium text-gray-900">
                Rating <span className="text-red-500">*</span>
              </label> */}
              <div className="flex items-center gap-2">
                {RATING_OPTIONS.map((option, index) => {
                  const starNumber = index + 1;
                  const selectedStars = selectedRating ? RATING_OPTIONS.find(o => o.value === selectedRating)?.stars || 0 : 0;
                  const isSelected = starNumber <= selectedStars;
                  const isHovered = hoveredRating !== null && starNumber <= hoveredRating;
                  const shouldHighlight = isSelected || isHovered;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSelectedRating(option.value)}
                      onMouseEnter={() => setHoveredRating(starNumber)}
                      onMouseLeave={() => setHoveredRating(null)}
                      disabled={isSubmitting}
                      className={`transition-all duration-200 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 rounded ${
                        shouldHighlight
                          ? "text-yellow-400"
                          : "text-gray-300 hover:text-yellow-300"
                      } ${isSubmitting ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                      style={shouldHighlight ? {} : {}}
                      aria-label={`Rate ${option.stars} star${option.stars > 1 ? "s" : ""} - ${option.label}`}
                    >
                      <svg
                        className="h-9 w-9 sm:h-10 sm:w-10"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    </button>
                  );
                })}
              </div>
              {selectedRating && (
                <p className="text-sm font-medium text-gray-700">
                  {RATING_OPTIONS.find((o) => o.value === selectedRating)?.label}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting || !selectedRating}
                className="w-full rounded-lg px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                style={{
                  backgroundColor: primaryColor,
                }}
                onFocus={(e) => {
                  e.currentTarget.style.boxShadow = `0 0 0 2px ${primaryColor}40`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.boxShadow = '';
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting && selectedRating) {
                    e.currentTarget.style.opacity = '0.9';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSubmitting && selectedRating) {
                    e.currentTarget.style.opacity = '1';
                  }
                }}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  "Submit rating"
                )}
              </button>
            </div>
          </form>
    </div>
  );
}

