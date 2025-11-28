import { createAxiosInstance } from "./axiosInterceptor";


const baseURL = import.meta.env.VITE_BACKEND_URL_ADMIN || "";
const adminAxios = createAxiosInstance(baseURL);

class SearchKhiladiServices {
    // ------------- Save warehouse seeker personal details -------------
    async SearchWarehouse(values: any): Promise<any> {

        try {
            const payload = {
                state: values?.stateName,
                region: values?.region?.locationName || "",
                minArea: values?.areaMin,
                latitude: values?.region?.latitude || 0,
                longitude: values?.region?.longitude || 0,
                maxArea: values?.areaMax,
                minPrice: values?.priceMin ? values.priceMin * 1000 : 0,
                maxPrice: values?.priceMax ? values.priceMax * 1000 : 0,
                proximity: values?.proximity,
                warehouseTypes: values?.additional?.warehouse || [],
                commodityTypes: values?.additional?.commodity || [],
                flooringTypes: values?.additional?.flooring || [],
                connectivity: values?.additional?.connectivity || [],
                amenities: values?.additional?.amenities || [],
                logistics: values?.additional?.logistics || [],
                powerFeatures: values?.additional?.powersupply || [],
                sortBy: values?.sortBy || "relevance",
            }
            const response = await adminAxios.post(
                `warehouse/SearchWarehouse`,
                payload
            );
            return response;
        } catch (error) {
            return error;
        }
    }

    async GetAllStates(): Promise<any> {
        try {
            const response = await adminAxios.get(
                `/admin/GetAllStates?countryId=1`
            );
            return response;
        } catch (error) {
            return error;
        }
    }
    async GetRegionBySearch(stateId: any, value: string): Promise<any> {
        try {
            const response = await adminAxios.get(
                `/admin/GetRegionBySearch?searchValue=${value}&stateId=${stateId}`
            );
            return response;
        } catch (error) {
            return error;
        }
    }
}

const searchService = new SearchKhiladiServices();
export default searchService;