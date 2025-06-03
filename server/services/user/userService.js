export async function userLogout(req) {
  console.log("Session object in userLogout:", req.session);
  return new Promise((resolve, reject) => {
    if (req.session) {
      // Check user role
      const userRole = req.session?.user?.role || req.session?.admin?.role;
      console.log("userRole==>", userRole);
      req.session.destroy((err) => {
        if (err) {
          console.error("Error destroying session:", err);
          return reject({ status: 500, message: "Failed to log out" });
        }

        // Clear cookies based on role
        if (userRole === "ADMIN") {
          req.res.clearCookie("connect.sid.admin");
        } else {
          req.res.clearCookie("connect.sid.user");
        }

        return resolve({
          status: 200,
          message: `${userRole} logged out successfully`,
        });
      });
    } else {
      return reject({ status: 400, message: "No active session found" });
    }
  });
}
