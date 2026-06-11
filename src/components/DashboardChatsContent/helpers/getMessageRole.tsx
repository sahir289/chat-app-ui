// Helper function to determine message role from sender type
export default function getMessageRole(senderType: string): "visitor" | "agent" | "bot" {
    if (senderType === "VISITOR") return "visitor";
    if (senderType === "BOT") return "bot";
    return "agent";
  }