
const WebSocket = require("ws");
const fs = require("fs");
const ws = new WebSocket("ws://127.0.0.1:39069/deckClient");
const seen = [];
ws.on("open", () => {
  setTimeout(() => ws.send(JSON.stringify({code:0,cmd:"add",uuid:"com.ulanzi.ulanzistudio.weather",key:"0_0",actionid:"com.ulanzi.ulanzistudio.weather.key"})), 1200);
  setTimeout(() => ws.send(JSON.stringify({code:0,cmd:"run",uuid:"com.ulanzi.ulanzistudio.weather",key:"0_0",actionid:"com.ulanzi.ulanzistudio.weather.key"})), 5000);
});
ws.on("message", (b) => {
  const m = JSON.parse(b.toString());
  if (m.cmd === "state") {
    const s = m.param.statelist[0];
    seen.push(s);
    console.log("state key=" + s.key + " type=" + s.type + " len=" + (s.data||"").length);
    if (s.data && s.data.startsWith("data:image/svg+xml;base64,")) {
      fs.writeFileSync("D:/DeepSeekWorkspace/scratch/_live-key.svg", Buffer.from(s.data.split("base64,")[1], "base64"));
      console.log("saved _live-key.svg");
    }
  }
});
ws.on("error", (e) => console.log("err " + e.message));
setTimeout(() => { console.log("states=" + seen.length); process.exit(0); }, 9000);
