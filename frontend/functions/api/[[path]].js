import { z } from "zod";
const email = z.string().trim().email().max(254).toLowerCase();
const text = z.string().trim().min(1).max(150);
const password = z.string().min(8).max(128);
const credentials = z.object({ email, password });
const registration = credentials.extend({
  name: text,
  role: z.enum(["customer", "advertiser"]),
});
const money = z.number().positive().max(1e8);
const campaign = z.object({
  brand_id: z.number().int(),
  title: text,
  category: text,
  target_category: text,
  description: z.string().max(3000),
  message: z.string().max(3000),
  objective: text,
  start_date: z.iso.date(),
  end_date: z.iso.date(),
  reward: money,
  budget: money,
  cost_per_engagement: money,
  landing_url: z.string().max(1024),
});
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const preferences = z.object({
  categories: z.array(text).max(40),
  minimum_reward: z.number().nonnegative(),
  maximum_offers_per_day: z.number().int().min(1).max(20),
  quiet_start: time,
  quiet_end: time,
});
const enc = new TextEncoder();
const hex = (data) =>
  Array.from(new Uint8Array(data), (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const digest = async (value) =>
  hex(await crypto.subtle.digest("SHA-256", enc.encode(value)));
async function derive(value, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(value),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: enc.encode(salt),
      iterations: 100000,
    },
    key,
    256,
  );
}
function reject(status, message) {
  throw Response.json({ detail: message }, { status });
}
const fields = "id,name,email,role,active,created_at";
export async function onRequest({ request, env }) {
  let response;
  try {
    if (request.method === "OPTIONS")
      response = new Response(null, { status: 204 });
    else response = Response.json(await handle(request, env.DB));
  } catch (e) {
    if (e instanceof Response) response = e;
    else if (e instanceof z.ZodError || e instanceof SyntaxError)
      response = Response.json(
        { detail: "Please check your entries and try again." },
        { status: 400 },
      );
    else {
      console.error(e.message);
      response = Response.json(
        { detail: "Service temporarily unavailable." },
        { status: 500 },
      );
    }
  }
  response.headers.set("Cache-Control", "no-store");
  const origin = request.headers.get("Origin");
  if (["https://localhost", "capacitor://localhost"].includes(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Authorization,Content-Type",
    );
    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET,POST,PUT,OPTIONS",
    );
    response.headers.set("Vary", "Origin");
  }
  return response;
}
async function handle(req, db) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\//, "").replace(/\/$/, "");
  const get = req.method === "GET",
    post = req.method === "POST",
    put = req.method === "PUT";
  if (!get && !post && !put) reject(405, "Unsupported method");
  const query = (sql, ...values) => db.prepare(sql).bind(...values);
  const one = (...args) => query(...args).first();
  const all = async (...args) => (await query(...args).all()).results;
  const run = (...args) => query(...args).run();
  if (get && path === "health") return one("SELECT 'ok' status");
  const body = async () => {
    if (!req.headers.get("content-type")?.includes("application/json"))
      reject(415, "Expected JSON");
    const data = await req.text();
    if (data.length > 16384) reject(413, "Request too large");
    return JSON.parse(data);
  };
  if (post && (path === "auth/login" || path === "auth/register")) {
    const registering = path === "auth/register";
    const bucket = await digest(
      (req.headers.get("CF-Connecting-IP") || "local") + path,
    );
    const now = Date.now();
    const rate = await one(
      "INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=CASE WHEN expires<? THEN 1 ELSE n+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END RETURNING n",
      bucket,
      now + 600000,
      now,
      now,
    );
    if (rate.n > (registering ? 8 : 30))
      reject(429, "Too many attempts. Try again in ten minutes.");
    const data = (registering ? registration : credentials).parse(await body());
    let user;
    if (registering) {
      const salt = random();
      const hash = salt + ":" + hex(await derive(data.password, salt));
      user = await one(
        "INSERT INTO users(name,email,role,password_hash) VALUES(?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING " +
          fields,
        data.name,
        data.email,
        data.role,
        hash,
      );
      if (!user) reject(409, "Email is already registered.");
      if (data.role === "advertiser")
        await run(
          "INSERT INTO brands(name,owner_id,category,active) VALUES(?,?,'Fashion & Lifestyle',0)",
          data.name,
          user.id,
        );
    } else {
      const row = await one(
        "SELECT " + fields + ",password_hash FROM users WHERE email=?",
        data.email,
      );
      const [salt, hash] = (
        row?.password_hash || random() + ":" + random()
      ).split(":");
      const derived = await derive(data.password, salt);
      const matches = crypto.subtle.timingSafeEqual(
        enc.encode(hash),
        enc.encode(hex(derived)),
      );
      if (!row || !matches) reject(401, "Email or password is incorrect.");
      if (!row.active) reject(403, "This account is suspended.");
      const { password_hash, ...profile } = row;
      user = profile;
    }
    const token = random();
    await db.batch([
      query("DELETE FROM sessions WHERE expires<?", now),
      query("DELETE FROM attempts WHERE expires<?", now),
      query(
        "INSERT INTO sessions VALUES(?,?,?)",
        await digest(token),
        user.id,
        now + 604800000,
      ),
    ]);
    return { access_token: token, token_type: "bearer", user };
  }
  const token = req.headers
    .get("authorization")
    ?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token) reject(401, "Please log in.");
  const u = await one(
    "SELECT " +
      fields +
      " FROM users WHERE active=1 AND id=(SELECT user_id FROM sessions WHERE digest=? AND expires>?)",
    await digest(token),
    Date.now(),
  );
  if (!u) reject(401, "Please log in again.");
  const id = u.id;
  if (get && path === "auth/me") return u;
  if (post && path === "auth/logout") {
    await run("DELETE FROM sessions WHERE digest=?", await digest(token));
    return { ok: true };
  }
  const [space, resource, target, op] = path.split("/");
  if (space !== u.role && !(space === "campaigns" && u.role === "customer"))
    reject(403, "Access denied");
  const n = Number(target) || 0;
  if (u.role === "customer") {
    const summary = () =>
      one(
        "SELECT coalesce(sum(amount),0) lifetime,coalesce(sum(amount),0)-coalesce((SELECT sum(amount) FROM payouts WHERE user_id=? AND status!='rejected'),0) balance,coalesce((SELECT sum(amount) FROM payouts WHERE user_id=? AND status='pending'),0) pending,count(*) interactions,(SELECT count(*) FROM eligible WHERE customer_id=?) offers FROM rewards WHERE user_id=?",
        id,
        id,
        id,
        id,
      );
    if (get && path === "customer/summary") return summary();
    if (get && path === "customer/preferences") {
      const pref = await one(
        "SELECT categories,minimum_reward,maximum_offers_per_day,quiet_start,quiet_end FROM users WHERE id=?",
        id,
      );
      return { ...pref, categories: JSON.parse(pref.categories) };
    }
    if (put && path === "customer/preferences") {
      const p = preferences.parse(await body());
      await run(
        "UPDATE users SET categories=?,minimum_reward=?,maximum_offers_per_day=?,quiet_start=?,quiet_end=? WHERE id=?",
        JSON.stringify(p.categories),
        p.minimum_reward,
        p.maximum_offers_per_day,
        p.quiet_start,
        p.quiet_end,
        id,
      );
      return { ok: true };
    }
    if (get && path === "customer/brands")
      return all(
        "SELECT b.*,coalesce(p.approved,0) approved FROM brands b LEFT JOIN permissions p ON p.brand_id=b.id AND p.user_id=? WHERE b.active=1 ORDER BY b.name",
        id,
      );
    if (put && resource === "brands" && op === "permission") {
      const approved = z.boolean().parse((await body()).approved);
      await run(
        "INSERT OR REPLACE INTO permissions(user_id,brand_id,approved) SELECT ?,id,? FROM brands WHERE id=? AND active=1",
        id,
        +approved,
        n,
      );
      return { approved };
    }
    if (get && path === "campaigns/eligible")
      return all("SELECT * FROM eligible WHERE customer_id=?", id);
    if (post && space === "campaigns" && target === "engage") {
      const event = z
        .string()
        .uuid()
        .parse((await body()).event_id);
      const result = await one(
        "INSERT OR IGNORE INTO rewards(user_id,campaign_id,event_id,amount,source) SELECT customer_id,id,?,reward,title||' · simulated' FROM eligible WHERE customer_id=? AND id=? RETURNING amount",
        event,
        id,
        Number(resource),
      );
      if (!result) reject(409, "Offer unavailable or event already processed.");
      return {
        message: "Simulated reward added: ₹" + result.amount,
        reward: result.amount,
      };
    }
    if (get && path === "customer/wallet")
      return {
        ...(await summary()),
        transactions: await all(
          "SELECT * FROM rewards WHERE user_id=? ORDER BY id DESC",
          id,
        ),
      };
    if (post && path === "customer/payouts") {
      const amount = money.parse((await body()).amount);
      const row = await one(
        "INSERT INTO payouts(user_id,amount) SELECT ?,? WHERE ? <= (SELECT coalesce(sum(amount),0) FROM rewards WHERE user_id=?)-(SELECT coalesce(sum(amount),0) FROM payouts WHERE user_id=? AND status!='rejected') RETURNING id,status",
        id,
        amount,
        amount,
        id,
        id,
      );
      if (!row) reject(409, "Insufficient balance.");
      return row;
    }
  }
  const admin = u.role === "admin";
  if (get && resource === "summary") {
    const stats = await one(
      `WITH owned AS (SELECT * FROM listings WHERE ?=1 OR advertiser_id=?)
SELECT count(*) campaigns,count(*) FILTER(WHERE status='active') active_campaigns,
coalesce(sum(budget),0) budget,coalesce(sum(spent),0) spend,
(SELECT count(DISTINCT customer_id) FROM eligible WHERE id IN (SELECT id FROM owned)) audience,
(SELECT count(*) FROM rewards WHERE campaign_id IN (SELECT id FROM owned)) engagements,0 conversions,
count(*) FILTER(WHERE status='pending_approval') pending_campaigns FROM owned`,
      +admin,
      id,
    );
    if (admin)
      Object.assign(
        stats,
        await one(
          "SELECT count(*) FILTER(WHERE role='customer') customers,count(*) FILTER(WHERE role='advertiser') advertisers,(SELECT count(*) FROM brands) brands,(SELECT coalesce(sum(amount),0) FROM rewards) rewards FROM users",
        ),
      );
    return stats;
  }
  if (!admin) {
    if (get && resource === "brands")
      return all("SELECT * FROM brands WHERE owner_id=?", id);
    if (resource === "campaigns") {
      if (get)
        return all(
          "SELECT * FROM listings WHERE advertiser_id=? ORDER BY id DESC",
          id,
        );
      if (post && op === "pause") {
        const row = await one(
          "UPDATE campaigns SET status='paused' WHERE id=? AND advertiser_id=? AND status IN ('active','approved') RETURNING *",
          n,
          id,
        );
        if (!row) reject(409, "Campaign cannot be paused.");
        return row;
      }
      if (post && !target) {
        const c = campaign.parse(await body());
        if (
          c.end_date < c.start_date ||
          c.budget < Math.max(c.reward, c.cost_per_engagement)
        )
          reject(400, "Check dates and campaign budget.");
        if (
          !(await one(
            "SELECT id FROM brands WHERE id=? AND owner_id=? AND active=1",
            c.brand_id,
            id,
          ))
        )
          reject(403, "An approved brand is required.");
        return one(
          "INSERT INTO campaigns(advertiser_id,brand_id,title,category,target_category,description,message,objective,start_date,end_date,reward,budget,cost_per_engagement,landing_url) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING *",
          id,
          c.brand_id,
          c.title,
          c.category,
          c.target_category,
          c.description,
          c.message,
          c.objective,
          c.start_date,
          c.end_date,
          c.reward,
          c.budget,
          c.cost_per_engagement,
          c.landing_url,
        );
      }
    }
  } else {
    if (get) {
      if (resource === "campaigns") {
        const status =
          url.searchParams.get("status") ||
          url.searchParams.get("status_filter");
        return all(
          "SELECT * FROM listings WHERE ? IS NULL OR status=? ORDER BY id DESC",
          status,
          status,
        );
      }
      if (resource === "users")
        return all("SELECT " + fields + " FROM users ORDER BY id DESC");
      if (resource === "advertisers")
        return all(
          "SELECT " +
            fields +
            ",EXISTS(SELECT 1 FROM brands WHERE owner_id=users.id AND active=1) approved FROM users WHERE role='advertiser'",
        );
      if (resource === "payouts")
        return all("SELECT * FROM payouts ORDER BY id DESC");
    }
    if (post && n) {
      const data = await body();
      const audit = (action) =>
        query(
          "INSERT INTO audit(admin_id,action,target) SELECT ?,?,? WHERE changes()>0",
          id,
          action,
          n,
        );
      let statements;
      if (resource === "users" && op === "status") {
        const enabled = +z.boolean().parse(data.active);
        statements = [
          query(
            "UPDATE users SET active=? WHERE id=? AND role!='admin'",
            enabled,
            n,
          ),
          audit("user_status"),
          query(
            "DELETE FROM sessions WHERE user_id=? AND EXISTS(SELECT 1 FROM users WHERE id=? AND active=0)",
            n,
            n,
          ),
        ];
      }
      if (resource === "advertisers" && op === "review") {
        const approved = +z.boolean().parse(data.approved);
        statements = [
          query(
            "UPDATE users SET active=? WHERE id=? AND role='advertiser'",
            approved,
            n,
          ),
          audit("advertiser_review"),
          query("UPDATE brands SET active=? WHERE owner_id=?", approved, n),
        ];
      }
      if (
        op === "review" &&
        (resource === "campaigns" || resource === "payouts")
      ) {
        const status = z.enum(["approved", "rejected"]).parse(data.status);
        statements = [
          resource === "campaigns"
            ? query(
                "UPDATE campaigns SET status=? WHERE id=? AND status='pending_approval'",
                status === "approved" ? "active" : status,
                n,
              )
            : query(
                "UPDATE payouts SET status=? WHERE id=? AND status='pending'",
                status,
                n,
              ),
          audit(resource + "_" + status),
        ];
      }
      if (statements) {
        const [result] = await db.batch(statements);
        if (!result.meta.changes)
          reject(409, "Record unavailable or already reviewed.");
        return { ok: true };
      }
    }
  }
  reject(404, "Unknown endpoint.");
}
