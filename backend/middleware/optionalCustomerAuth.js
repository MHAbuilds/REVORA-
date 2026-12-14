
import jwt from "jsonwebtoken";

const optionalCustomerAuth = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) return next();

  try {
    const decoded = jwt.verify(
      header.replace(/^Bearer\s+/i, ""),
      process.env.JWT_SECRET
    );

    if (decoded.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Invalid customer session."
      });
    }

    req.customer = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session."
    });
  }
};

export default optionalCustomerAuth;
