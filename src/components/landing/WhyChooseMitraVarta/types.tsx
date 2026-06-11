export type ComparisonStatus = "yes" | "no" | "partial";

export type ComparisonFeature = {
  feature: string;
  mitraVarta: ComparisonStatus;
  traditionalChat: ComparisonStatus;
  basicLiveChat: ComparisonStatus;
};