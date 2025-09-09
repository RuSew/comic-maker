"use client";
export default function ExportStrip({ panels = [], captions = [] }) {
  const exportPNG = async () => {
    if (panels.length < 3) return;
    const W = 1024, H = 1280;             // per-panel canvas space
    const GAP = 24;
    const totalW = W*3 + GAP*2;
    const totalH = H;

    const canvas = document.createElement("canvas");
    canvas.width = totalW;
    canvas.height = totalH;
    const ctx = canvas.getContext("2d");

    // bg
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0,0,totalW,totalH);

    for (let i=0;i<3;i++){
      // draw image (top 800px), caption box (bottom 480px)
      const x = i*(W+GAP);
      const img = await loadImage(panels[i]);
      ctx.drawImage(img, x, 0, W, 800);

      // caption box
      ctx.fillStyle = "#fafafa";
      ctx.fillRect(x, 800, W, 480);
      ctx.strokeStyle = "#e5e7eb";
      ctx.strokeRect(x, 800, W, 480);

      // caption text
      ctx.fillStyle = "#111827";
      ctx.font = "28px Arial";
      wrapText(ctx, captions[i] || "", x+24, 840, W-48, 36);
    }

    // watermark
    ctx.fillStyle = "#7c3aed";
    ctx.font = "bold 22px Arial";
    ctx.fillText("made with Comic Panel Maker", totalW - 360, totalH - 24);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "comic.png";
    a.click();
  };

  return (
    <button
      onClick={exportPNG}
      className="mt-4 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-5 rounded-xl"
    >
      Export Comic as PNG ⬇️
    </button>
  );
}

// helpers
function loadImage(src){
  return new Promise((res, rej)=>{
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = ()=>res(img);
    img.onerror = rej;
    img.src = src;
  });
}
function wrapText(ctx, text, x, y, maxWidth, lineHeight){
  const words = text.split(" ");
  let line = "";
  for (let n=0;n<words.length;n++){
    const test = line + words[n] + " ";
    if (ctx.measureText(test).width > maxWidth){
      ctx.fillText(line, x, y); y += lineHeight; line = words[n] + " ";
    } else line = test;
  }
  ctx.fillText(line, x, y);
}
