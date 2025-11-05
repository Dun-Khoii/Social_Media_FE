import api from "./axios";
import { uploadOneToMinio } from "./upload";

export interface CreateGroupData {
  name: string;
  description?: string;
  privacy: "public" | "private";
  media?: File[];
}

export interface UpdateGroupData {
  name?: string;
  description?: string;
  privacy?: "Public" | "Private";
  post_approval?: boolean;
  media?: File[];
}

export interface RequestJoinGroupData {
  group_id: string;
}

export interface LeaveGroupData {
  group_id: string;
}

export interface HandleJoinRequestData {
  action: "approved" | "rejected";
}

export interface ChangeMemberRoleData {
  group_id: string;
  user_id: string;
  role: "admin" | "member";
}

export interface BanMemberData {
  group_id: string;
  user_id: string;
  ban_reason?: string;
}

export interface RestrictMemberData {
  group_id: string;
  user_id: string;
  days: number;
  restrict_reason?: string;
}

export interface UnbanMemberData {
  group_id: string;
  user_id: string;
}

export interface DemoteOrTransferData {
  group_id: string;
  action: "demote" | "transfer_creator";
  new_creator_id?: string;
}

export interface ReportGroupData {
  group_id: string;
  reportType:
    | "spam"
    | "harassment"
    | "inappropriate_content"
    | "fake_information"
    | "hate_speech"
    | "violence"
    | "scam"
    | "other";
  reason: string;
}

// Group CRUD operations
export async function createGroup(data: CreateGroupData) {
  const payload: Record<string, any> = {};

  payload.name = data.name;
  if (data.description) {
    payload.description = data.description;
  }
  payload.privacy =
    data.privacy.charAt(0).toUpperCase() + data.privacy.slice(1);

  if (data.media && data.media.length > 0) {
    const coverUrl = await uploadOneToMinio(data.media[0], "cover-groups");
    if (coverUrl) payload.cover_url = coverUrl;
  }

  return api.post("/group", payload);
}

export async function getAllGroups() {
  return api.get("/group/get-groups");
}

export async function getMyGroups() {
  return api.get("/group/my-groups");
}

export async function getGroupByUserId(user_id) {
  return api.get(`/group/get-groups-by-id/${user_id}`);
}

export async function getGroupDetail(groupId: string) {
  return api.get(`/group/get-group/${groupId}`);
}

export async function updateGroup(groupId: string, data: UpdateGroupData) {
  const payload: Record<string, any> = {};

  if (data.name) payload.name = data.name;
  if (data.description) payload.description = data.description;
  if (data.privacy) payload.privacy = data.privacy;
  if (data.post_approval !== undefined)
    payload.post_approval = data.post_approval;

  // Upload media nếu có
  if (data.media && data.media.length > 0) {
    const coverUrl = await uploadOneToMinio(data.media[0], "avatars");
    if (coverUrl) payload.cover_url = coverUrl;
  }

  return api.put(`/group/update/${groupId}`, payload);
}

export async function deleteGroup(groupId: string) {
  return api.delete(`/group/delete/${groupId}`);
}

// Group membership
export async function requestJoinGroup(data: RequestJoinGroupData) {
  return api.post("/group/request-join", data);
}

export async function leaveGroup(data: LeaveGroupData) {
  return api.post("/group/leave", data);
}

export const getGroupMembers = async (
  groupId: string,
  queryParams?: string
) => {
  const url = queryParams
    ? `/group/members/${groupId}?${queryParams}`
    : `/group/members/${groupId}`;

  return await api.get(url);
};

export async function getPendingRequests(groupId: string) {
  return api.get(`/group/pending-requests/${groupId}`);
}

export async function handleJoinRequest(
  requestId: string,
  data: HandleJoinRequestData
) {
  return api.post(`/group/handle-join-request/${requestId}`, data);
}

export async function changeMemberRole(data: ChangeMemberRoleData) {
  return api.post("/group/change-role", data);
}

export async function banMember(data: BanMemberData) {
  return api.post("/group/ban-member", data);
}

export async function unbanMember(data: UnbanMemberData) {
  return api.post("/group/unban-member", data);
}

export async function restrictMember(data: RestrictMemberData) {
  return api.post("/group/restrict-member", data);
}

export async function getBannedMembers(groupId: string) {
  return api.get(`/group/banned-members/${groupId}`);
}

export async function getRestrictMembers(groupId: string) {
  return api.get(`/group/restrict-members/${groupId}`);
}

export async function demoteOrTransferCreator(data: DemoteOrTransferData) {
  return api.post("/group/demote-or-transfer", data);
}

export async function searchGroupsQuery(query: string, page: number, limit: number) {
  return api.get(`/group/search?query=${encodeURIComponent(query.trim())}&page=${page}&limit=${limit}`);
}
export async function reportGroup(data: ReportGroupData) {
  return api.post("/group/report-group", data);
}