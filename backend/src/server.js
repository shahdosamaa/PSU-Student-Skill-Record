import "dotenv/config";
import app from "./app.js";

// Read PORT from environment variables
const PORT = process.env.PORT || 3000;

// Start the server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});
