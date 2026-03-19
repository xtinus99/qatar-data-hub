import { create } from 'zustand'

interface DatasetStore {
  selectedDatasetId: string | null
  isSlideOverOpen: boolean
  openDataset: (id: string) => void
  closeSlideOver: () => void
}

export const useDatasetStore = create<DatasetStore>((set) => ({
  selectedDatasetId: null,
  isSlideOverOpen: false,
  openDataset: (id) => set({ selectedDatasetId: id, isSlideOverOpen: true }),
  closeSlideOver: () => set({ isSlideOverOpen: false }),
}))
