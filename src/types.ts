export interface LoginRequest {
    emailorPhone: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    phoneNumber: string;
    password: string;
    roleId: number;
    staffId: number;
}

export interface UserSession{
    id: number;
    userName: string;
    ownerId: number;
    roles: RoleData[];
    staff: StaffCreateUpdateRequest
}

export interface RoleData{
    id: number;
    name: string;
    claims: Claim[];
}

export interface Claim{
    value: string;
}

export interface StaffCreateUpdateRequest {
    id: number;
    firstName: string;
    middleName: string;
    lastName: string;
    phoneNumber: string;
    jobTitle: string;
    baseSalary: number;
}

export interface NotificationPayload {
  userName: string;
  group: string;
  message: string;
  target: number;
  targetId: number;
}