import express from "express";
import passport from "passport";
import GoogleStrategy from "passport-google-oauth20"
import { User } from "../models/user.Schema.js";
import { SignUpType } from "../models/user.Schema.js";

passport.use(
	new GoogleStrategy.Strategy(
	  {
		clientID: process.env.GOOGLE_CLIENT_ID,
		clientSecret: process.env.GOOGLE_CLIENT_SECRET,
		callbackURL: "/auth/google/callback",
		scope: ["profile", "email"],
	  },
	  
	  async (accessToken, refreshToken, profile, done) => {
		try {
		  // Extract relevant profile information
		  const email = profile.emails?.[0]?.value;
		  const googleId = profile.id;
		  const displayName = profile.displayName;
  
		  
		  const existingUser = await User.findOne({ googleId });
		  if (existingUser) return done(null, existingUser);
  
		
		  if (email) {
			const emailUser = await User.findOne({ email, signUpType: SignUpType.PHONE });
			if (emailUser) {
			  return done(new Error('Email already registered with phone signup'));
			}
		  }
  
		  const newUser = new User({
			fullname: displayName,
			email: email,
			googleId: googleId,
			signUpType: SignUpType.GOOGLE,
			isVerified: true 
		  });
  
		  await newUser.save();
		  return done(null, newUser);
		} catch (error) {
		  return done(error as Error);
		}
	  }
	)
  );

  passport.serializeUser((user: any, done) => {
	done(null, user._id);
  });
  
  passport.deserializeUser(async (id: string, done) => {
	try {
	  const user = await User.findById(id);
	  done(null, user);
	} catch (error) {
	  done(error);
	}
  });
  
  

  export default passport