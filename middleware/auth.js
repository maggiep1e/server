import { verifyToken } from "@clerk/backend";

export async function requireAuth(req, res, next) {

  try {

    const header = req.headers.authorization;

    if (!header)
      return res.status(401).json({ error: "No token provided" });

    const token = header.replace("Bearer ", "");

    const payload = await verifyToken(token, {
      secretKey: process.env.VITE_CLERK_PUBLISHABLE_KEY
    });

    // attach user info to request
    req.userId = payload.sub;

    next();

  } catch (err) {

    return res.status(401).json({ error: "Invalid token" });

  }

}