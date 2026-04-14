import { Server } from "socket.io";
import { NotificationPayload } from "./types";
import { Notification } from "./models/notification";

export const Sender = async (
  io: Server,
  notifications: NotificationPayload[]
) => {
  notifications.forEach(async (notification) => {
    try {
      await Notification.bulkCreate(notifications);
    } catch (err) {
      console.log(err);
    }

    io.in(notification.group).emit("recieve", notification.message);
  });
};