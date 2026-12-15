import { notificationCallback } from "../../../../utils/notification-callback";

export default defineEventHandler((event) => notificationCallback(event, "received"));
