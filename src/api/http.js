import axios from "axios";

const bases = {
  hr:
    import.meta.env.VITE_HR_CORE_API ||
    "https://datan1-addeckcgh9dbd3hz.japaneast-01.azurewebsites.net",
  attendance:
    import.meta.env.VITE_ATTENDANCE_API ||
    "https://datan2-cucnfrd6azgwdjdu.japaneast-01.azurewebsites.net",
  payroll:
    import.meta.env.VITE_PAYROLL_API ||
    "https://datan3-b4hxczaucrfbh2g8.japaneast-01.azurewebsites.net",
};

function makeClient(baseURL) {
  const client = axios.create({ baseURL, timeout: 30000 });
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem("wlpro_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  client.interceptors.response.use(
    (response) => response.data,
    (error) => {
      if (
        error.response?.status === 401 &&
        !error.config?.url?.includes("/api/auth/login")
      ) {
        localStorage.removeItem("wlpro_token");
        localStorage.removeItem("wlpro_user");
      }
      return Promise.reject(error);
    },
  );
  return client;
}

export const hrApi = makeClient(bases.hr);
export const attendanceApi = makeClient(bases.attendance);
export const payrollApi = makeClient(bases.payroll);
export { bases };
