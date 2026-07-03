const apiPort = process.env.PORT || 5000;
const clientPort = process.env.CLIENT_PORT || 5173;

console.log("");
console.log("Build complete.");
console.log(`Built app URL after running npm start: http://localhost:${apiPort}`);
console.log(`API health URL after running npm start: http://localhost:${apiPort}/api/health`);
console.log(`Dev app URL after running npm run dev: http://localhost:${clientPort}`);
