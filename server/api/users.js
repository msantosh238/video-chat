const defaultUsers = [
  { id: "1", name: "GreatStack", status: "Offline", avatar: "GS" },
  {
    id: "2",
    name: "pavithra",
    status: "Online",
    avatar: "P",
    bio: "i am pavithra",
  },
  { id: "3", name: "Max", status: "Offline", avatar: "M" },
  { id: "4", name: "BOOJITHA", status: "Offline", avatar: "B" },
  { id: "5", name: "sumit", status: "Offline", avatar: "S" },
  { id: "6", name: "user200", status: "Offline", avatar: "U2" },
  { id: "7", name: "user100", status: "Offline", avatar: "U1" },
  { id: "8", name: "FAIZ", status: "Offline", avatar: "F" },
  { id: "9", name: "Arijit kar", status: "Offline", avatar: "AK" },
  { id: "10", name: "sadam", status: "Offline", avatar: "SD" },
  { id: "11", name: "suresh", status: "Offline", avatar: "SR" },
];

export async function GET() {
  return { users: defaultUsers };
}
