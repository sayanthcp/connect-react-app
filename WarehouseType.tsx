export type CoreInfoProps = {
  handleCoreSave: () => Promise<void>;
  values: any;
  handleChange: any;
  handleBlur: any;
  touched: any;
  errors: any;
  setFieldValue: any;
};

export type PowerFeatureValue = "" | "yes" | "no" | "partial";
export type AmenitiesFeatureValue = "" | "yes" | "no" | "partial";
export type LogisticsFeatureValue = "" | "yes" | "no" | "partial";

export type FormValues = {
  wareHouseName: string;
  warehouseStatus?:any;
  wareHouseAddress: string;
  district: {
    regionName: string;
    locationName: string;
    latitude: string;
    longitude: string;
    locationId?: any;
  };
  stateId?: any;
  stateName: string;
  pincode: string;
  userSize: string;
  userRent: string;
  commodities: any;
  commodityInformation: string;
  userPeriodicity: string;
  userUom: string;
  flooringType?: string;
  loadCapacity?: string;
  powerSupply?: boolean;
  powerFeatures?: {
    cctv: PowerFeatureValue;
    refrigeration: PowerFeatureValue;
    temperatureControl: PowerFeatureValue;
    backupPower: PowerFeatureValue;
  }
  amenities?: {
    fireSafety: AmenitiesFeatureValue,
    security: AmenitiesFeatureValue,
    drainage: AmenitiesFeatureValue,
    waterSupply: AmenitiesFeatureValue,
    waterDisposal: AmenitiesFeatureValue
  }
  logistics?: {
    parking: LogisticsFeatureValue,
    racking: LogisticsFeatureValue,
  }
  connectivity?: string;
};

export interface WarehouseMasterData {
  warehouseMasterId: any;
  warehouseProviderId: any;
  wareHouseName: string;
  wareHouseAddress: string;
  district: string;
  state: string;
  pincode: string;
  userSize: string;
  userRent: string;
  userPeriodicity: string;
  commodityInformation: string;
  commodities: Commodity[];
};

export interface Commodity {
  commodityId: number;
  commodityName: string;
}

export interface WarehouseCoreInfo {
  warehouseMasterId?: number;
  warehouseProviderId?: number;
  wareHouseName?: string;
  wareHouseAddress?: string;
  district?: string;
  state?: string;
  pincode?: string;
  userSize?: string;
  userRent?: string;
  userPeriodicity?: string;
  commodityInformation?: string;
  commodities?: Commodity[];
  warehouseStatus?: number;
}

export interface DetailsInfo {
  flooringType?: string;
  loadCapacity?: number | null;
  powerSupply?: boolean | null;
  powerFeatures?: Array<{
    powerFeatureName?: string;
    powerFeatureValue?: string;
  }> | null;
}

export interface WarehouseData {
  warehouseCoreInfo?: WarehouseCoreInfo | null;
  detailsInfo?: DetailsInfo | null;
  amenitiesInfo?: Array<{ amenityName?: string; amenityValue?: string }> | null;
  logisticsInfo?: Array<{
    logisticsName?: string;
    logisticsValue?: string;
  }> | null;
}

export interface CardCommodity {
  commodityId?: number;
  commodityName?: string;
}

export interface CardWarehouseData {
  warehouseMasterId: number;
  warehouseProviderId: number;
  wareHouseName: string;
  wareHouseAddress: string;
  district: string;
  state: string;
  pincode: string;
  userSize: string;
  userRent: string;
  userPeriodicity: string;
  commodityInformation: string;
  commodities: CardCommodity[];
  warehouseStatus: string;
  defaultPicture: string;
}
export type RegionDetails = {
  regionName: string;
  locationName: string;
  latitude: string;
  longitude: string;
  locationId?: any;
};

export type Filters = {
  stateId?: string | null;
  stateName?: string | null;
  region?: RegionDetails | null;
  proximity: number;
  area: [number, number];
  price: [number, number];
  additional?:any;
  sortBy?: string | null;
};
