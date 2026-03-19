export interface OdsCatalogResponse {
  total_count: number
  results: OdsDataset[]
  facets?: OdsFacetResponse
}

export interface OdsDataset {
  dataset_id: string
  dataset_uid: string
  has_records: boolean
  data_visible: boolean
  features: string[]
  metas: {
    default: {
      title: string
      description: string | null
      theme: string[]
      publisher: string
      records_count: number
      modified: string       // ISO 8601
      license: string        // "CC BY 4.0"
      language: string
    }
  }
  fields: OdsField[]
}

export interface OdsField {
  name: string
  label: string
  type: string              // "integer" | "double" | "date" | "datetime" | "text" | "geo_point_2d" | ...
  description: string | null
  annotations?: Record<string, unknown>
}

export interface OdsRecordsResponse {
  total_count: number
  results: Record<string, unknown>[]
}

export interface OdsFacetValue {
  value: string
  count: number
}

export interface OdsFacetResponse {
  theme?: OdsFacetValue[]
  publisher?: OdsFacetValue[]
}
