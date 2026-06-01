// Holds the Socket.IO server instance so any module can emit without importing
// index.js (which would create a circular import / re-run server bootstrap).
// index.js calls setIO(io) once the server is created.
let io = null;

export const setIO = (instance) => {
  io = instance;
};

export const getIO = () => io;
