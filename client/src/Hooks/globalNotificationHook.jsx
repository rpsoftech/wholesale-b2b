import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { axiosPrivate } from "../api/axios";
import { toast } from "sonner";
import { fetchGlobalNotifications } from "../api/Public/publicApi";
const audio = new Audio("/Sound/happy-pop.mp3");

const socket = io(import.meta.env.VITE_SOCKET_URL, {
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
                const res = await fetchGlobalNotifications();
                setNotifications(Array.isArray(res.data?.data) ? res.data?.data : []);
                
            } catch (err) {
                console.log("Failed to fetch notifications:", err);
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

             audio.play().catch(error => {
                console.warn("Audio playback failed:", error);
            });
        });

        // 3. Cleanup socket event
        return () => {
            socket.off("admin-notification");
        };
    }, []);

    return { notifications };
}
