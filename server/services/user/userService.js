export async function userLogout(req) {
  console.log("Session object in userLogout:", req.session);
  return new Promise((resolve, reject) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          console.error("Error destroying session:", err);
          return reject({ status: 500, message: "Failed to log out" });
        }
        req.res.clearCookie("connect.sid");
        return resolve({ status: 200, message: "Logged out successfully" });
      });
    } else {
      return reject({ status: 400, message: "No active session found" });
    }
  });
}




