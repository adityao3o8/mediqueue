const ROLE_KEY = "mq_role";
const DOCTOR_KEY = "mq_doctor_id";
const TOKEN_KEY = "mq_patient_token";
const LOGIN_COUNT_KEY_PREFIX = "mq_login_count_";

export const roles = {
  ADMIN: "admin",
  DOCTOR: "doctor",
  PATIENT: "patient",
};

export const getStoredRole = () => localStorage.getItem(ROLE_KEY);
export const setStoredRole = (role) => localStorage.setItem(ROLE_KEY, role);

export const logout = () => {
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(DOCTOR_KEY);
  localStorage.removeItem(TOKEN_KEY);
};

export const setSelectedDoctor = (doctorId) => localStorage.setItem(DOCTOR_KEY, String(doctorId));
export const getSelectedDoctor = () => localStorage.getItem(DOCTOR_KEY) || "";

export const setPatientToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const getPatientToken = () => localStorage.getItem(TOKEN_KEY) || "";

const getLoginCountKey = (role) => `${LOGIN_COUNT_KEY_PREFIX}${role}`;

export const getLoginCount = (role) => {
  const count = Number(localStorage.getItem(getLoginCountKey(role)));
  return Number.isFinite(count) && count > 0 ? count : 0;
};

export const incrementLoginCount = (role) => {
  const next = getLoginCount(role) + 1;
  localStorage.setItem(getLoginCountKey(role), String(next));
  return next;
};
