import { create } from 'zustand'

const MAX_SELECTED_DATASETS = 5

interface DatasetStore {
  // Phase 1 state — unchanged
  selectedDatasetId: string | null
  isSlideOverOpen: boolean
  openDataset: (id: string) => void
  closeSlideOver: () => void

  // Phase 2 — multi-dataset selection
  selectedDatasets: string[]
  toggleDatasetSelection: (id: string) => void
  clearSelectedDatasets: () => void

  // Phase 2 — chat panel visibility
  isChatPanelOpen: boolean
  openChatPanel: () => void
  closeChatPanel: () => void
}

export const useDatasetStore = create<DatasetStore>((set, get) => ({
  // Phase 1
  selectedDatasetId: null,
  isSlideOverOpen: false,
  openDataset: (id) => set({ selectedDatasetId: id, isSlideOverOpen: true }),
  closeSlideOver: () => set({ isSlideOverOpen: false }),

  // Phase 2 — multi-select
  selectedDatasets: [],
  toggleDatasetSelection: (id) => {
    const current = get().selectedDatasets
    if (current.includes(id)) {
      // Deselect
      set({ selectedDatasets: current.filter((d) => d !== id) })
    } else if (current.length < MAX_SELECTED_DATASETS) {
      // Select (enforce max 5)
      set({ selectedDatasets: [...current, id] })
    }
    // If at max limit and trying to add new: silently ignore (UI shows limit message)
  },
  clearSelectedDatasets: () => set({ selectedDatasets: [] }),

  // Phase 2 — chat panel
  isChatPanelOpen: false,
  openChatPanel: () => set({ isChatPanelOpen: true }),
  closeChatPanel: () => set({ isChatPanelOpen: false }),
}))
