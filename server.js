const express = require("express");
const path = require("path");
const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// CORS middleware - IMPORTANT for browser requests
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

const PORT = 5050;
const API_KEY = "0814ee31c6694970a11a9d78991ebf47";

// // Serve the main HTML file - FIXED: uncommented this route
// app.get("/", (req, res) => {
//     res.sendFile(path.join(__dirname, "public", "index.html"));
//});

// Get top headlines (default)
app.get("/news", async (req, res) => {
    try {
        const category = req.query.category || "general";
        const country = req.query.country || "us";
        
        const response = await fetch(
            `https://newsapi.org/v2/top-headlines?country=${country}&category=${category}&pageSize=20&apiKey=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error(`NewsAPI error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (data.status === "error") {
            throw new Error(data.message || "NewsAPI returned an error");
        }

        res.json(data);
        console.log(`✓ Fetched ${data.articles?.length || 0} articles for category: ${category}`);

    } catch (error) {
        console.error("✗ News route error:", error.message);
        
        res.status(500).json({
            status: "error",
            error: "Failed to fetch news",
            message: error.message
        });
    }
});

// Search news by query
app.get("/news/search", async (req, res) => {
    try {
        const query = req.query.q || "technology";
        const sortBy = req.query.sortBy || "publishedAt";
        const language = req.query.language || "en";
        
        const response = await fetch(
            `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=${sortBy}&language=${language}&pageSize=20&apiKey=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error(`NewsAPI error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (data.status === "error") {
            throw new Error(data.message || "NewsAPI returned an error");
        }

        res.json(data);
        console.log(`✓ Search results for "${query}": ${data.articles?.length || 0} articles`);

    } catch (error) {
        console.error("✗ Search route error:", error.message);
        
        res.status(500).json({
            status: "error",
            error: "Failed to search news",
            message: error.message
        });
    }
});

// Get news by specific category
app.get("/news/category/:category", async (req, res) => {
    try {
        const category = req.params.category;
        const validCategories = ["business", "entertainment", "general", "health", "science", "sports", "technology"];
        
        if (!validCategories.includes(category)) {
            return res.status(400).json({
                status: "error",
                error: "Invalid category",
                message: `Category must be one of: ${validCategories.join(", ")}`
            });
        }

        const response = await fetch(
            `https://newsapi.org/v2/top-headlines?country=us&category=${category}&pageSize=20&apiKey=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error(`NewsAPI error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (data.status === "error") {
            throw new Error(data.message || "NewsAPI returned an error");
        }

        res.json(data);
        console.log(`✓ Fetched ${data.articles?.length || 0} articles for ${category}`);

    } catch (error) {
        console.error("✗ Category route error:", error.message);
        
        res.status(500).json({
            status: "error",
            error: "Failed to fetch category news",
            message: error.message
        });
    }
});

// Health check endpoint
app.get("/health", (req, res) => {
    res.json({ 
        status: "ok", 
        message: "Server is running",
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        status: "error",
        error: "Not Found",
        message: `Route ${req.url} not found`
    });
});

// Start server
// app.listen(PORT, () => {
//     console.log(`
//  PULSE News Server Running Port: ${PORT}                       
//   URL: http://localhost:${PORT}       
//     `);
// });

module.exports = app;