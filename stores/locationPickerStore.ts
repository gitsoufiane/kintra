import { create } from "zustand";

interface SelectedLocation {
  lat: number;
  lng: number;
  address: string;
}

interface LocationPickerState {
  selectedLocation: SelectedLocation | null;
  setSelectedLocation: (location: SelectedLocation) => void;
  clearSelectedLocation: () => void;
}

export const useLocationPickerStore = create<LocationPickerState>((set) => ({
  selectedLocation: null,
  setSelectedLocation: (location) => set({ selectedLocation: location }),
  clearSelectedLocation: () => set({ selectedLocation: null }),
}));
