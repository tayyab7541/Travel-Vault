import "dotenv/config"; // must be first so env vars exist before other modules load
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import multer from "multer";
import mongoose from "mongoose";
import session from "express-session";
import MongoStore from "connect-mongo";
import ImageKit, { toFile } from "@imagekit/nodejs";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import user_model from "./models/user.mjs";
import image_model from "./models/image.mjs";
import Chat from "./models/chat.js";
import travel_agent from "./services/travel-agent.mjs";
import { hashPassword, isLegacyPassword, verifyPassword } from "./services/passwords.mjs";
const app = express();

const backendDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.join(backendDir, "..");
const publicDir = path.join(projectDir, "public");
const isProduction = process.env.NODE_ENV === "production";

app.set("view engine", "ejs");
app.set("views", path.join(projectDir, "views"));
if (isProduction) {
  app.set("trust proxy", 1);
}

const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  (isProduction ? "" : "http://localhost:5500,http://127.0.0.1:5500")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;

for (const name of ["MONGODB_URI", "SESSION_SECRET", "IMAGEKIT_PRIVATE_KEY"]) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

function renderMarkdown(markdown) {
  const html = marked.parse(markdown);

  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "del",
      "table",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: [...(sanitizeHtml.defaults.allowedAttributes.a || []), "rel"],
      code: ["class"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    transformTags: {
      a: sanitizeHtml.simpleTransform(
        "a",
        { target: "_blank", rel: "noopener noreferrer" },
        true
      ),
    },
  });
}

app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : false, credentials: true }));
app.use(express.static(publicDir, { index: false }));
app.use(
  "/frontend-js",
  express.static(path.join(publicDir, "pages", "js"))
);
app.get("/", (req, res) => {
  res.sendFile(path.join(publicDir, "Login.html"));
});
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: "sessions",
    }),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      maxAge: TWO_WEEKS,
    },
  })
);

// ---------- Services ----------
const upload = multer({
  storage: multer.memoryStorage(), // keep uploads in RAM, not on disk
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const imagekit = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

// ---------- Auth middleware ----------
function authentication(req, res, next) {
  if (!req.session.user_email) {
    return res.status(401).json({ success: false, message: "Please log in" });
  }
  next();
}


// ---------- Routes ----------


app.get("/username",authentication,async (req, res) => {
  let user=await user_model.findOne({email:req.session.user_email});
  if(!user)
  {
   res.json({success:false,message:"could not find user"});
   return;
  }
  res.json({name:user.First_name});
});

app.get("/ai-service/page", authentication, async (req, res) => {
  const chats = await Chat.find({ user_email: req.session.user_email })
    .sort({ createdAt: 1 })
    .lean();
  const response = chats.map((chat) => ({
    ...chat,
    ai_response_html: renderMarkdown(chat.ai_response || ""),
  }));
  res.render("Ai-service", { response });
});


app.post("/user_question", authentication, async (req, res) => {
  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";

  if (!question) {
    return res.status(400).json({
      success: false,
      message: "Please enter a question.",
    });
  }

  try {
    const aiResponse = await travel_agent(question);
    const aiResponseHtml = renderMarkdown(aiResponse);

    await Chat.create({
      user_email: req.session.user_email,
      user_prompt: question,
      ai_response: aiResponse,
    });

    return res.status(200).json({
      success: true,
      user_prompt: question,
      ai_response: aiResponse,
      ai_response_html: aiResponseHtml,
    });
  } catch (error) {
    console.error("AI question error:", error);
    return res.status(500).json({
      success: false,message: "Could not generate a response. Please try again.",
    });
  }
});





// Login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const user = await user_model.findOne({ email: email.trim().toLowerCase() });
    const normalizedPassword = password.trim();
    if (!user || !(await verifyPassword(normalizedPassword, user.password))) {
      return res.json({ success: false, message: "User Not Logedin" });
    }

    if (isLegacyPassword(user.password)) {
      user.password = await hashPassword(normalizedPassword);
      await user.save();
    }

    req.session.user_email = user.email;

    // Make sure the session is saved to MongoDB before the response (and Set-Cookie) goes out
    req.session.save((err) => {
      if (err) {
        console.error("Session save error:", err);
        return res.status(500).json({ success: false, message: "Session error" });
      }
      const { password: _omit, ...safeUser } = user.toObject(); // don't send password back
      res.json({ success: true, message: "User Logedin", user: safeUser });
    });
  } catch (e) {
    console.error("Login error:", e);
    res.status(500).json({ success: false, message: "Login failed" });
  }
});

// Signup
app.post("/signup", async (req, res) => {
  try {
    const b = req.body || {};
    if (
      typeof b?.email !== "string" ||
      typeof b?.password !== "string" ||
      b.password.trim().length < 6
    ) {
      return res.status(400).json({ success: false, message: "Invalid signup details" });
    }

    await user_model.create({
      First_name: b.F_name,
      Last_name: b.L_name,
      Father_name: b.Father_name,
      phone_number: b.phone_number,
      gender: b.gender,
      highest_qualifications: b.highest_qualifications,
      email: b.email,
      password: await hashPassword(b.password.trim()),
    });
    res.status(200).json({ success: true, message: "Signup Successful" });
  } catch (e) {
    if (e?.code === 11000) {
      return res.status(409).json({ success: false, message: "Email OR Phone number already exists" });
    }
    console.error("Signup error:", e);
    res.status(500).json({ success: false, message: "Signup Failed" });
  }
});

//||||||||||||||||XXXXXXXXXXXXXXXX Get Cards XXXXXXXXXXXXXXXX||||||||||||||||||||

app.get("/getcards",authentication,async(req,res)=>{
    //user_email is foreign key stored inside the image_model in database
const cards = await image_model.find({ user_email: req.session.user_email }).lean();
res.status(200).json({ success: true, cards });
});


//||||||||||||||||XXXXXXXXXXXXXXXX   Add trip  XXXXXXXXXXXXXXXX||||||||||||||||||||
app.post("/addTrip", authentication, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "please Select image to upload" });
    }

    const result = await imagekit.files.upload({
      file: await toFile(req.file.buffer, req.file.originalname),
      fileName: req.file.originalname,
    });

    await image_model.create({
      user_email: req.session.user_email,
      image_url: result.url,
      fileId: result.fileId,
      trip_start_date: req.body.trip_start_date,
      trip_end_date: req.body.trip_end_date,
      trip_name: req.body.trip_name,
      description: req.body.description,
    });

    res.status(200).json({ success: true, message: "Image Uploaded successfully" });
  } catch (e) {
    console.error("addTrip error:", e);
    res.status(500).json({ success: false, message: "File uploading error try again" });
  }
});

export default app;