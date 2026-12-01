import { Inngest } from "inngest";
import User from "../models/User.js";

export const inngest = new Inngest({ id: "movie-ticket" });

const buildUserPayload = (data) => {
  const { id, first_name, last_name, email_addresses, image_url } = data || {};
  const primaryEmail =
    Array.isArray(email_addresses) && email_addresses.length > 0
      ? email_addresses[0]?.email_address || ""
      : "";
  const fullName = [first_name, last_name]
    .filter((part) => typeof part === "string" && part.trim().length > 0)
    .join(" ")
    .trim();

  return {
    _id: id,
    email: primaryEmail || `${id}@no-email.local`,
    name: fullName || primaryEmail || "TouchCinema User",
    image: image_url || "https://ui-avatars.com/api/?name=User",
  };
};

const syncUserCreation = inngest.createFunction(
  { id: "sync-user-from-clerk" },
  { event: "clerk/user.created" },
  async ({ event }) => {
    const userData = buildUserPayload(event.data);
    await User.findByIdAndUpdate(userData._id, userData, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }
);

const syncUserDeletion = inngest.createFunction(
  { id: "delete-user-with-clerk" },
  { event: "clerk/user.deleted" },
  async ({ event }) => {
    const { id } = event.data;
    await User.findByIdAndDelete(id);
  }
);

const syncUserUpdation = inngest.createFunction(
  { id: "update-user-from-clerk" },
  { event: "clerk/user.updated" },
  async ({ event }) => {
    const userData = buildUserPayload(event.data);
    await User.findByIdAndUpdate(userData._id, userData, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });
  }
);

export const functions = [syncUserCreation, syncUserDeletion, syncUserUpdation];
