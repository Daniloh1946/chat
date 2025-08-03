import {createServer } from "node:http";
import next from "next";
import {Server} from "socket.io";   

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {

    const httpServer = createServer(handle);
    const io = new Server(httpServer);
    io.on("connection", (socket) => {
        console.log(`A user connected: ${socket.id}`);

        socket.on("join-room", (room, username) => {

            socket.join(room); // Join the specified room

            console.log(`User ${socket.id} joined room: ${room}`);

            socket.to(room).emit("user_joined", `User ${socket.id} has joined the room.`);
        })

        socket.on("disconnect", () => {
            console.log(`A user disconnected: ${socket.id}`);
        });

        socket.on("message", (msg) => {
            console.log(`Message received:`, msg);
            io.emit("message", msg); // Broadcast the message to all connected clients
        });
    });

    httpServer.listen(port, hostname, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
    });
})