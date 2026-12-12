const express = require("express");
const cors = require("cors");
const app = express();

const connectDB = require("./config/db");
const dotenv = require("dotenv");
dotenv.config();

connectDB();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const errorhandling = require("./middleware/errormiddlewarehandling");
const limiter = require("./middleware/ratelimitmiddleware");
const taskRoutes = require("./routes/taskRoutes");
const teamRoutes = require("./routes/teamRoutes");
const projectRoutes = require("./routes/projectRoutes");


const allowedorigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "https://intenship-fsd.vercel.app"
];

const corsOption = {
    origin: function (origin, callback) {
        if (!origin || allowedorigins.includes(origin) || origin.startsWith("http://localhost:")) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],

    allowedHeaders: ["Content-Type", "Authorization"]
};


app.use(cors(corsOption));
app.use(express.json());



app.use(limiter);


app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/tasks",taskRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);



app.use(errorhandling);


const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("CORS configured successfully");
});