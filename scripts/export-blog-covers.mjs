import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";


};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "blog-covers-"));
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  execFileSync("cwebp", ["-q", "82", "-m", "6", "-quiet", png, "-o", out]);
  console.log(out, `${(fs.statSync(out).size / 1024).toFixed(1)} KB`);
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
