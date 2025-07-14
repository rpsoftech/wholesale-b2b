import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { axiosPrivate } from "../api/axios";
import { toast } from "sonner";

const socket = io("http://localhost:3000", {
    withCredentials: true,
    transports: ["websocket"],
});

export function useGlobalAdminNotifications() {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        // socket.on("connect", () => {
        //     console.log("✅ Connected to socket:", socket.id);
        // });

        // socket.on("disconnect", () => {
        //     console.warn("❌ Disconnected from socket.");
        // });

        // 1. Fetch initial notifications
        const fetchNotifications = async () => {
            try {
                const res = await axiosPrivate.get(
                    `${import.meta.env.VITE_BASE_URL}/global/notification/fetch`,
                    { withCredentials: true }
                );
                setNotifications(Array.isArray(res.data) ? res.data : []);
            } catch (err) {
                console.error("Failed to fetch notifications:", err);
                setNotifications([]);
            }
        };

        fetchNotifications();

        // 2. Handle real-time notification via socket
        socket.on("admin-notification", (data) => {
            toast.warning(`${data.title}: ${data.message}`);
            setNotifications((prev) =>
                Array.isArray(prev) ? [data, ...prev] : [data]
            );
        });

        // 3. Cleanup socket event
        return () => {
            socket.off("admin-notification");
        };
    }, []);

    return { notifications };
}
