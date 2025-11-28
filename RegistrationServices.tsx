import { jwtDecode } from "jwt-decode";
import secureLocalStorage from "react-secure-storage";
import { createAxiosInstance } from "./axiosInterceptor";
import axios from "axios";

interface KeycloakTokenPayload {
  sub: string;
  preferred_username: string;
  email: string;
  usertype: string;
}

const baseURL = import.meta.env.VITE_BACKEND_URL_ADMIN || "";
const adminAxios = createAxiosInstance(baseURL);
const keycloakUrl = import.meta.env.VITE_KEYCLOAK_URL;
const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID;
const clientSecret = import.meta.env.VITE_KEYCLOAK_CLIENT_SECRET;

class RegistrationServices {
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

  async SaveWarehousePersonalDetails(values: any): Promise<any> {
    try {
      const response = await adminAxios.post(
        `/admin/SaveWarehouseProviderDetails`,
        values
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  //keycloak login API
  async fetchKeycloakUserIdFromToken(
    email?: string,
    password?: string
  ): Promise<KeycloakTokenPayload | null> {
    try {
      const tokenResponse = await axios.post(
        `${keycloakUrl}/realms/CONNECT/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: "password",
          client_id: clientId ?? "",
          client_secret: clientSecret ?? "",
          username: email ?? "",
          password: password ?? "",
        }),
        { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
      );

      const accessToken = tokenResponse.data.access_token;
      const decoded: KeycloakTokenPayload = jwtDecode(accessToken);
      // Return the full decoded token payload
      return decoded;
    } catch (error) {
      console.error("Error fetching Keycloak user ID from token:", error);
      return null;
    }
  }

  //backend login API
  async login(keycloakId: any, keycloakUserType: any): Promise<any> {
    try {
      const response = await adminAxios.post(
        `/login/KeycloakLogin?keycloakId=${keycloakId || ""}&userType=${keycloakUserType || ""
        }`,
        null
      );

      return response;
    } catch (error) {
      return error;
    }
  }
  //warehouse masterdata of the provider
  async GetWarehouseProviderMasterData(access_token:string): Promise<any> {
    try {
      const { keycloakId } = this.getAuthData();
      const response = await axios.get(
        `${baseURL}/admin/GetWarehouseProviderMasterData?keycloakId=${keycloakId || ""}`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "application/json"
          }
        }
      );

      return response;
    } catch (error) {
      return error;
    }
  }
  // ------------- Save warehouse seeker personal details -------------
  async SaveWarehouseSeekerPersonalDetails(values: any): Promise<any> {
    try {
      const response = await adminAxios.post(
        `/admin/SaveWarehouseSeekerDetails`,
        values
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  // ---------------- Get warehouse seeker master data -------------
  async GetWarehouseSeekerMasterData(access_token: string): Promise<any> {
    try {
      const { keycloakId } = this.getAuthData();
      const response = await axios.get(
        `${baseURL}/admin/GetWarehouseSeekerMasterData?keycloakId=${keycloakId || ""}`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response;
    } catch (error) {
      return error;
    }
  }
  //files upload
  async UploadDocument(form: any, docType: any, idType: any,access_token:string): Promise<any> {
    try {
      const { tenantId, userId, userType } = this.getAuthData();
      let url = "";
      let ID = "";
      if (userType == "1") {
        url = "UploadProviderDocument";
        ID = "providerId";
      } else if (userType == "2") {
        url = "UploadSeekerDocument";
        ID = "seekerId";
      } else {
        url = "UploadProviderDocument";
        ID = "providerId";
      }
      const response = await axios.post(
        `${baseURL}/admin/${url}?userId=${userId}&${ID}=${tenantId}&docType=${docType}&idProofType=${idType}`,
        form,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  //get documents
  async GetUserDocuments(access_token: string): Promise<any> {
    try {
      const { tenantId, userId, userType } = this.getAuthData();

      let url = "";
      let ID = "";

      if (userType == "1") {
        url = "GetProviderDocuments";
        ID = "providerId";
      } else if (userType == "2") {
        url = "GetSeekerDocuments";
        ID = "seekerId";
      } else {
        url = "GetProviderDocuments";
        ID = "providerId";
      }

      const response = await axios.get(
        `${baseURL}/admin/${url}?userId=${userId}&${ID}=${tenantId}`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response;
    } catch (error) {
      return error;
    }
  }
  //for preview the documents
  async ViewUserDocument(fileKey: any, access_token: string): Promise<any> {
    try {
      const response = await axios.get(
        `${baseURL}/admin/ViewUserDocument?fileKey=${fileKey}`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response;
    } catch (error) {
      return error;
    }
  }
  //delete the document
  async DeleteUserDocument(fileKey: any, access_token: string): Promise<any> {
    try {
      const { userType, tenantId } = this.getAuthData();

      let url = "";
      let ID = "";

      if (userType === "1") {
        url = "DeleteProviderDocument";
        ID = "providerId";
      } else if (userType === "2") {
        url = "DeleteSeekerDocument";
        ID = "seekerId";
      } else {
        url = "DeleteProviderDocument";
        ID = "providerId";
      }

      const response = await axios.post(
        `${baseURL}/admin/${url}?fileKey=${fileKey}&${ID}=${tenantId}`,
        null,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response;
    } catch (error) {
      return error;
    }
  }
  //complete registration submission
  async CompleteWarehouseRegistration(): Promise<any> {
    try {
      const { userId, userType } = this.getAuthData();
      const response = await adminAxios.post(
        `/admin/CompleteWarehouseRegistration?userId=${userId}&userStatus=2&userType=${userType}`,
        null
      );
      return response;
    } catch (error) {
      return error;
    }
  }
  async UploadProfileImage(form: any, userType: any): Promise<any> {
    try {
      const { tenantId, userId } = this.getAuthData();
      const token = secureLocalStorage.getItem("accessToken");

      const response = await axios.post(
        `${baseURL}/admin/UploadProfilePicture?userId=${userId}&userType=${userType}&tenantId=${tenantId}`,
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
  async GetProfileImage(userType: any): Promise<any> {
    try {
      const { userId } = this.getAuthData();
      const response = await adminAxios.get(
        `/admin/GetProfilePicture?userId=${userId}&userType=${userType}`
      );
      return response;
    } catch (error) {
      return error;
    }
  }
}

const regService = new RegistrationServices();
export default regService;