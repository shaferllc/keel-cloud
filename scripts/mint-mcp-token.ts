import { createApplication } from "../bootstrap/app.js";
import { TokenService } from "../app/Services/TokenService.js";

const userId = Number(process.argv[2] ?? "3");
const name = process.argv[3] ?? "mcp-try";

await createApplication();
const issued = await new TokenService().create(userId, name);
process.stdout.write(`${issued.plaintext}\n`);
