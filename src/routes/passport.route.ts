import Router from "express"
import passport from "passport";
import { UserInterface } from "../models/user.Schema.js";

const router = Router()

 
  
  router.get("/google/callback",
    passport.authenticate("google", {
        session: false,
        successRedirect: process.env.FRONTEND_CALLBACK_URL,
        failureRedirect: `${process.env.FRONTEND_CALLBACK_URL}?error=auth_failed`
    }),
    (req, res) => {
      const token = (req.user as UserInterface).generateAccessToken();
      res.redirect(`${process.env.FRONTEND_CALLBACK_URL}?token=${token}`);
    }
  );
  
  // Success/failure routes
 router.get("/auth/success", (req, res) => {
	res.json({ user: req.user });
  });
  
 router.get("/auth/failure", (req, res) => {
	res.status(401).json({ message: "Authentication failed" });
  });
  
  // Logout route
 router.get("/logout", (req, res) => {
	req.logout((err) => {
	  if (err) return res.sendStatus(500);
	  res.redirect("/");
	});
  });

  export default router