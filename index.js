const express = require("express");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;

const app = express();

const CHANNELS = {
  1: [
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/e8357d2a728310ec610e765f217baf07d3d8e05f1741db545e4db59ca5353c39.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/14a76a8e32af315bbc49731a495268b91f5bdfeb1c35ee649e7468946c298eb0.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/eb45400148e82dae019fd6ce3bd0be6b9f9f60289074ec7917c97c41590df55d.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/9444bddb2fe012950f0474139cf8bf53acf595bad650229235b2cc154c746fef.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/13e68586f37f3ace1c60192e32907f5ec5da1d48075f8c3f54130c8d2677a79d.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/0bcc07a89e5ad3005eee8d842b4cd04aeae2d8179c0eb197ee0227bf2705ad72.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/b4cd7fddb2d4fd53af246df1a38db8c58674304cede93382e52eb349bbfe9d8d.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/2ad39b5a4cfb918f1d6f1c341b549ddc4374b99043d75c78242a93c0f81df640.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/00236e5079ad49fc119ad82aaa929b8630971dc5d30fb21e513e3d1906a5d7dc.mp3",
    "https://d1p9fc0i566fiv.cloudfront.net/medscroll-dev-images/chat-simulation/episode/2749e1c54b9a5a3c2b88ca00eec296897908fc88a7a6ec809e2fd2f8860bdf97.mp3"
  ]
};

app.get("/channel/stream", async (req, res) => {
  const urls = CHANNELS[0];

  if (!urls) return res.status(404).send("Channel not found");

  const concatPath = path.join(__dirname, `concat_${id}.txt`);
  const concatContent = urls.map(url => `file '${url}'`).join("\n");
  fs.writeFileSync(concatPath, concatContent);

  const ff = spawn(ffmpegPath, [
    "-protocol_whitelist", "file,http,https,tcp,tls",
    "-f", "concat",
    "-safe", "0",
    "-i", concatPath,
    "-c:a", "libmp3lame",
    "-b:a", "128k",
    "-f", "mp3",
    "pipe:1"
  ]);

  res.set({
    "Content-Type": "audio/mpeg",
    "Cache-Control": "no-cache",
    "Transfer-Encoding": "chunked"
  });

  ff.stdout.pipe(res);
  ff.stderr.on("data", data => console.log("FFmpeg:", data.toString()));

  ff.on("close", () => {
    try { fs.unlinkSync(concatPath); } catch {}
    res.end();
  });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
