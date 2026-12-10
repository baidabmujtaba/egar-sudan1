export const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/FDmKqHWptJ3LFdYWHcn7tA?s=cl&p=a&iam=2";
export const WHATSAPP_GROUP_INVITE_EVENT = "egark:whatsapp-group-invite";

export function requestWhatsAppGroupInvite() {
  window.dispatchEvent(new Event(WHATSAPP_GROUP_INVITE_EVENT));
}
