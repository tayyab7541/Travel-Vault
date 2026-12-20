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
import user_model from "./userSchema.mjs";
import image_model from "./ImageSchema.mjs";
import travel_agent from "./Ai_Agent/agent.mjs";
import Chat from "./chatSchema.js";
const app = express();

const backendDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.join(backendDir, "../Frontend");


app.set("view engine","ejs");
app.set("views", path.join(backendDir, "Views"));
app.use(express.static(path.join(backendDir, "public"), { index: false }));
app.use(express.static(frontendDir, { index: false }));
app.use(
  "/frontend-js",
  express.static(path.join(backendDir, "../Frontend/pages/js"))
);
// ---------- Config ----------
const ALLOWED_ORIGINS = ["http://localhost:5500", "http://127.0.0.1:5500"];
const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;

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

// ---------- Middleware (order matters) ----------
// 1. CORS first, so preflight (OPTIONS) requests and error responses get the headers

app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }));

// 2. Body parsers

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// 3. Session (express-session handles its own cookie; cookie-parser is not needed)

app.use(

  session({

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({

      mongoUrl: process.env.MONGODB_URI,

      collectionName: "sessions",

    }),
    cookie: {
    //   sameSite: "lax", // works when frontend and backend share the same hostname (localhost)
      // secure: true,  // only enable when serving over HTTPS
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


app.get("/",(req,res)=>{
  res.sendFile(path.join(frontendDir, "Login.html"));
});


app.get("/username",authentication,async (req, res) => {
  let user=await user_model.findOne({email:req.session.user_email});
  if(!user)
  {
   res.json({success:false,message:"could not find user"});
   return;
  }
  res.json({name:user.First_name});
});

app.get("/ai-service/page", async (req, res) => {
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
  const question =req.body.question;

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
    return res.status(500).json({
      success: false,message: "Could not generate a response. Please try again.",
    });
  }
});





// Login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await user_model.findOne({ email, password });

    if (!user) {
      return res.json({ success: false, message: "User Not Logedin" });
    }

    req.session.user_email = user.email;

    // Make sure the session is saved to MongoDB before the response (and Set-Cookie) goes out
    req.session.save((err) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Session error" });
      }
      const { password: _omit, ...safeUser } = user.toObject(); // don't send password back
      res.json({ success: true, message: "User Logedin", user: safeUser });
    });
  } catch (e) {
    res.status(500).json({ success: false, message: "Login failed" });
  }
});

// Signup
app.post("/signup", async (req, res) => {
  try {
    const b = req.body;
    await user_model.create({
      First_name: b.F_name,
      Last_name: b.L_name,
      Father_name: b.Father_name,
      phone_number: b.phone_number,
      gender: b.gender,
      highest_qualifications: b.highest_qualifications,
      email: b.email,
      password: b.password,
    });``
    res.status(200).json({ success: true, message: "Signup Successful" });
  } catch (e) {
    res.json({ success: false, message: "Signup Failed" });
  }
});

//||||||||||||||||XXXXXXXXXXXXXXXX Get Cards XXXXXXXXXXXXXXXX||||||||||||||||||||

app.get("/getcards",authentication,async(req,res)=>{
    //user_email is foreign key stored inside the image_model in database
let cards=await image_model.find({user_email:req.session.user_email}).lean();//lean will make data pure js objects instead of mongoose document object
if(!cards)
{
    res.status(404).json({success:false,message:"Could Find images for this user"});
}
else{
    res.status(200).json({success:true,cards})
}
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

// ---------- Start ----------
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to database");
    app.listen(process.env.PORT, () => {
    });
  })
  .catch((e) => console.error("Could not connect to DB:", e));