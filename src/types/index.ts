export interface Trip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  currency: string;
  notes?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  tripId: string;
  name: string;
  location: string;
  date: string;
  estimatedPrice: number;
  category: "sightseeing" | "food" | "shopping" | "transport" | "entertainment" | "other";
  status: "planned" | "done" | "cancelled";
  notes?: string;
}

export interface Expense {
  id: string;
  tripId: string;
  title: string;
  amount: number;
  category: "food" | "transport" | "hotel" | "activity" | "shopping" | "emergency" | "other";
  date: string;
  notes?: string;
}

export interface ChecklistItem {
  id: string;
  tripId: string;
  title: string;
  completed: boolean;
}
