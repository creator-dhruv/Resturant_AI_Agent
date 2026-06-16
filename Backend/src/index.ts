import "./config/env.js"
import express from "express";
import dbconnect from "./utils/dbconnect.js"
import searchRoutes from "./routes/search.routes.js"


const app = express()
app.use(express.json())

const PORT = process.env.PORT || 4000;


dbconnect()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is listening on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Failed to start server:", error);
        process.exit(1);
    });

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Server is running"
    })
})

app.use("/api/search", searchRoutes)

//  chat()
