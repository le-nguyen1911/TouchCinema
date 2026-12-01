import { clerkClient } from "@clerk/express";

export const getAuthUserId = (req) => {
  const auth = typeof req.auth === "function" ? req.auth() : req.auth;
  return auth?.userId || null;
};

export const protectUser = (req, res, next) => {
  const userId = getAuthUserId(req);
  if (!userId) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  req.userId = userId;
  next();
};

export const protectAdmin = async (req, res, next) => {
  try {
    const userId = getAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await clerkClient.users.getUser(userId);
    const role = user?.privateMetadata?.role;
    const allowedRoles = ["admin", "staff"];

    if (!allowedRoles.includes(role)) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    req.userId = userId;
    req.user = { id: userId, role };
    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }
};
