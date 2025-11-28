import secureLocalStorage from "react-secure-storage";
import { createAxiosInstance } from "./axiosInterceptor";
import axios from "axios";

const baseURL = import.meta.env.VITE_BACKEND_URL_ADMIN || "";
const adminAxios = createAxiosInstance(baseURL);

class WarehousesServices {
  private getAuthData() {
    return {
      tenantId: secureLocalStorage.getItem("tenantId"),
      userId: secureLocalStorage.getItem("userId"),
      keycloakId: secureLocalStorage.getItem("keycloakUserId"),
      userStatus: secureLocalStorage.getItem("userStatus"),
      keycloakUserType: secureLocalStorage.getItem("keycloakUserType"),
      userType: secureLocalStorage.getItem("userType"),
    };
  }

  //-------------- get warehouse card data API ----------------------
  async GetWarehouseCardData(
    page: any,
    pageSize: any,
    search: any,
    statusToSend: any,
    statusToSort: any
  ): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const response = await adminAxios.get(
        `/warehouse/GetAllWarehouses?warehouseProviderId=${tenantId}&searchParam=${search}&status=${statusToSend}&skip=${page}&take=${pageSize}&sortParam=${statusToSort}`
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  //save warehouse core information
  async saveCoreInformation(body: any, masterId: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();

      const requestBody = {
        warehouseMasterId: Number(masterId) || 0,
        warehouseProviderId: tenantId,
        wareHouseName: body?.wareHouseName,
        wareHouseAddress: body?.wareHouseAddress,
        region: body?.district?.locationName,
        latitude: body?.district?.latitude,
        longitude: body?.district?.longitude,
        state: body?.stateName,
        pincode: body?.pincode,
        userSize: body?.userSize,
        userRent: body?.userRent,
        userPeriodicity: body?.userPeriodicity,
        userUom: body?.userUom,
        commodityInformation: body?.commodityInformation,
        commodities: body?.commodities,
        userCurrency: "INR",
        stateId: body?.stateId,
        regionId: body?.district?.locationId,
        warehouseStatus: body?.warehouseStatus || 0,
      };
      const response = await adminAxios.post(
        `/warehouse/CreateOrEditWarehouse`,
        requestBody
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  // get warehouse information for edit
  async GetWarehouseMasterInfo(masterId: any): Promise<any> {
    try {
      const response = await adminAxios.get(
        `/warehouse/GetWarehouseMasterInfo?warehouseMasterId=${masterId}`
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async saveInfrastructure(body: any, masterId: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const requestBody = {
        warehouseMasterId: masterId,
        warehouseProviderId: tenantId,
        flooringType: body?.flooringType,
        loadCapacity: body?.loadCapacity,
        powerSupply: body?.powerSupply,
        powerFeatures: body?.powerFeatures,
      };

      const response = await adminAxios.post(
        `/warehouse/SaveOrEditWarehouseDetails`,
        requestBody
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  async UpdateWarehouseStatus(body: any): Promise<any> {
    try {
      const requestBody = {
        warehousemasterId: body?.warehouseMasterIdIs,
        warehouseProviderId: body?.warehouseProviderIdIs,
        warehouseStatus: Number(body?.status),
      };
      const response = await adminAxios.post(
        `/warehouse/UpdateWarehouseMasterStatus`,
        requestBody
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async saveAmenitiesstructure(body: any, masterId: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const requestBody = {
        warehouseMasterId: masterId,
        warehouseProviderId: tenantId,
        amenities: body?.amenities,
      };

      const response = await adminAxios.post(
        `/warehouse/SaveOrEditAmenitites`,
        requestBody
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async saveLogisticsstructure(body: any, masterId: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const requestBody = {
        warehouseMasterId: masterId,
        warehouseProviderId: tenantId,
        logistics: body?.logistics,
        connectivity: body?.connectivity,
      };

      const response = await adminAxios.post(
        `/warehouse/SaveOrEditLogistics`,
        requestBody
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async UploadWarehouseImage(form: any, masterId: any): Promise<any> {
    try {
      const { tenantId, userId } = this.getAuthData();

      const token = secureLocalStorage.getItem("accessToken");
      const response = await axios.post(
        `${baseURL}/warehouse/UploadWarehouseImage?warehouseMasterId=${masterId}&warehouseProviderId=${tenantId}&userId=${userId}`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async UploadWarehouseDocuments(
    form: any,
    masterId: any,
    type: any
  ): Promise<any> {
    try {
      const { tenantId, userId } = this.getAuthData();

      const token = secureLocalStorage.getItem("accessToken");
      const response = await axios.post(
        `${baseURL}/warehouse/UploadWarehouseDocument?warehouseMasterId=${masterId}&warehouseProviderId=${tenantId}&userId=${userId}&fileType=${type}`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async GetWarehouseImages(masterId: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const response = await adminAxios.get(
        `/warehouse/GetWarehouseImages?warehouseMasterId=${masterId}&warehouseProviderId=${tenantId}`
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async GetWarehouseDocuments(masterId: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const response = await adminAxios.get(
        `/warehouse/GetWarehouseDocuments?warehouseMasterId=${masterId}&warehouseProviderId=${tenantId}`
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  async SaveWarehouseInfo(body: any, masterId: any): Promise<any> {
    try {
      console.log(body, "sss");

      const { tenantId } = this.getAuthData();
      const requestBody = {
        warehouseMaster: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          wareHouseName: body?.warehouseCoreInfo?.wareHouseName,
          wareHouseAddress: body?.warehouseCoreInfo?.wareHouseAddress,
          state: body?.warehouseCoreInfo?.state,
          pincode: body?.warehouseCoreInfo?.pincode,
          userSize: body?.warehouseCoreInfo?.userSize,
          userUom: body?.warehouseCoreInfo?.userUom,
          userRent: body?.warehouseCoreInfo?.userRent,
          userPeriodicity: body?.warehouseCoreInfo?.userPeriodicity,
          commodityInformation: body?.warehouseCoreInfo?.commodityInformation,
          commodities: body?.warehouseCoreInfo?.commodities,
          region: body?.warehouseCoreInfo?.districtRegion?.locationName || "",
          latitude: body?.warehouseCoreInfo?.districtRegion?.latitude || 0,
          longitude: body?.warehouseCoreInfo?.districtRegion?.longitude || 0,
          stateId: body?.warehouseCoreInfo?.stateId,
          regionId: body?.warehouseCoreInfo?.districtRegion?.locationId,
          warehouseStatus: body?.warehouseCoreInfo?.warehouseStatus || 0,
        },
        warehouseDetails: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          flooringType: body?.detailsInfo?.flooringType,
          loadCapacity: body?.detailsInfo?.loadCapacity,
          powerSupply: body?.detailsInfo?.powerSupply,
          powerFeatures: body?.detailsInfo?.powerFeatures,
        },
        amenitites: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          amenities: body?.amenitiesInfo,
        },
        logistics: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          logistics: body?.logisticsInfo,
        },
      };

      const response = await adminAxios.post(
        `/warehouse/SaveWarehouseInfo`,
        requestBody
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  async SubmitWarehouse(body: any, masterId: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const requestBody = {
        warehouseMaster: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          wareHouseName: body?.warehouseCoreInfo?.wareHouseName,
          wareHouseAddress: body?.warehouseCoreInfo?.wareHouseAddress,
          state: body?.warehouseCoreInfo?.state,
          pincode: body?.warehouseCoreInfo?.pincode,
          userSize: body?.warehouseCoreInfo?.userSize,
          userUom: body?.warehouseCoreInfo?.userUom,
          userRent: body?.warehouseCoreInfo?.userRent,
          userPeriodicity: body?.warehouseCoreInfo?.userPeriodicity,
          commodityInformation: body?.warehouseCoreInfo?.commodityInformation,
          commodities: body?.warehouseCoreInfo?.commodities,
          region: body?.warehouseCoreInfo?.districtRegion?.locationName || "",
          latitude: body?.warehouseCoreInfo?.districtRegion?.latitude || 0,
          longitude: body?.warehouseCoreInfo?.districtRegion?.longitude || 0,
          stateId: body?.warehouseCoreInfo?.stateId,
          regionId: body?.warehouseCoreInfo?.districtRegion?.locationId,
          warehouseStatus: body?.warehouseCoreInfo?.warehouseStatus || 0,
        },
        warehouseDetails: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          flooringType: body?.detailsInfo?.flooringType,
          loadCapacity: body?.detailsInfo?.loadCapacity,
          powerSupply: body?.detailsInfo?.powerSupply,
          powerFeatures: body?.detailsInfo?.powerFeatures,
        },
        amenitites: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          amenities: body?.amenitiesInfo,
        },
        logistics: {
          warehouseMasterId: masterId,
          warehouseProviderId: tenantId,
          logistics: body?.logisticsInfo,
        },
      };

      const response = await adminAxios.post(
        `/warehouse/SubmitWarehouse`,
        requestBody
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  //delete the document
  async DeleteCertificate(fileKey: any, masterId: any, docType: any): Promise<any> {

    try {
      const { tenantId } = this.getAuthData();
      const response = await adminAxios.post(
        `/warehouse/DeleteWareHouseDocument?warehouseMasterId=${masterId}&warehouseProviderId=${tenantId}&filetype=${docType}&documentKey=${fileKey}`,
        null
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  //delete the image from warehouse details
  async DeleteWareHouseImage(masterId: any, fileKey: any): Promise<any> {
    try {
      const { tenantId } = this.getAuthData();
      const response = await adminAxios.post(
        `/warehouse/DeleteWareHouseImage?warehouseMasterId=${masterId}&warehouseProviderId=${tenantId}&imageKey=${fileKey}`,
        null
      );
      return response;
    } catch (error) {
      return error;
    }
  }

  //sample test API
  //-------------- get warehouse card data API ----------------------
  async GetSampleSearchGetApi(
  ): Promise<any> {
    try {
      const response = await adminAxios.get(
        `warehouse/GetAllWarehousesForSearch`
      );
      return response;
    } catch (error) {
      return error;
    }
  }
}

const warehouseService = new WarehousesServices();
export default warehouseService;