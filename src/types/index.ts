export type IssueType = "available" | "shortage" | "leakage" | "waterlogging";

export interface AreaStatus {
  id: string;
  name: string;
  zone: string;
  status: IssueType;
  lastUpdated: string;
  confirmations: number;
  activeNote: string;
}

export interface WaterReport {
  id: string;
  areaId: string;
  areaName: string;
  type: IssueType;
  note: string;
  landmark?: string;
  createdAt: string;
  confirmations: number;
  verified: boolean;
}
