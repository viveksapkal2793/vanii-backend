import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User } from "../models/user.Schema.js";
import { SignUpType } from "../models/user.Schema.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.CALLBACK_URL!,
      scope: ["profile", "email"],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const googleId = profile.id;
        const displayName = profile.displayName;

        if (!email) {
          return done(new Error("No email associated with this Google account."));
        }

        const existingUser = await User.findOne({ googleId });
        if (existingUser) {
          return done(null, existingUser);
        }

        const emailUser = await User.findOne({ email, signUpType: SignUpType.PHONE });
        if (emailUser) {
          return done(new Error("This email is already registered using phone signup."));
        }
        
        const newUser = await User.create({
          fullname: displayName,
          email: email,
          googleId: googleId,
          signUpType: SignUpType.GOOGLE,
          isVerified: true,
        });

        return done(null, newUser);
      } catch (error) {
        return done(error);
      }
    }
  )
);

passport.serializeUser((user: any, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id).select("-password");
    if (!user) {
      return done(new Error("User not found during deserialization."));
    }
    done(null, user);
  } catch (error) {
    done(error);
  }
});

export default passport;
