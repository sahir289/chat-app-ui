export type ComparisonStatus = "yes" | "no" | "partial";

export type ComparisonFeature = {
  feature: string;
  queriesResolve: ComparisonStatus;
  traditionalChat: ComparisonStatus;
  basicLiveChat: ComparisonStatus;
};