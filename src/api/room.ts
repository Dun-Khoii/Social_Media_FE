import api from "./axios";

export async function createRoom(
  token: string,
  name: string,
  type: "private" | "group"
) {
  return api.post(
    "/rooms",
    { name, type },
    { headers: { Authorization: `Bearer ${token}` } }
  );
}

export async function inviteUserToRoom(
  token: string,
  roomId: string,
  userId: string
) {
  return api.post(`/rooms/${roomId}/add-member/${userId}`, {}, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function getMyRooms(token: string) {
  return api.get(`/rooms`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}