// Public, device-local sample data. A demo session never authenticates with the hosted API.
import type { User } from "./api";

const users: User[] = (["customer", "advertiser", "admin"] as const).map(
  (role, i) => ({
    id: i + 1,
    role,
    email: role + "@perkly.demo",
    name: ["Aarav Mehta", "Sunday Supply", "Perkly Admin"][i],
    demo: true,
  }),
);
export function demoLogin(email: string, password: string) {
  const user = users.find((u) => u.email === email);
  if (!user || password !== "PerklyDemo123!")
    throw new Error("Email or password is incorrect.");
  return { user, access_token: "demo:" + user.role };
}
const today = () => new Date().toISOString().slice(0, 10);
function seed() {
  const brands = [
    ["Sunday Supply", "Fashion & Lifestyle"],
    ["Gather Coffee", "Food & Restaurants"],
    ["Trail & Tide", "Travel & Hotels"],
    ["Brightside Audio", "Electronics"],
    ["Everyday Market", "Shopping & Groceries"],
    ["Good Habit", "Health & Wellness"],
    ["Playhouse", "Entertainment"],
    ["Open Page", "Education"],
  ].map(([name, category], i) => ({
    id: i + 1,
    name,
    category,
    approved: i < 2,
    description: "Sample demo brand",
  }));
  const campaigns = [
    "A softer start to your Sunday",
    "Your next cup is on us (almost)",
    "Weekend picks",
  ].map((title, i) => {
    const brand = brands[i === 1 ? 1 : 0];
    return {
      id: i + 1,
      title,
      description: "Sample offer",
      brand_id: brand.id,
      brand_name: brand.name,
      category: brand.category,
      start_date: today(),
      end_date: "2099-12-31",
      reward: [25, 15, 20][i],
      budget: 1000,
      spent: 0,
      status: i === 2 ? "pending_approval" : "active",
    };
  });
  return {
    brands,
    campaigns,
    accounts: users.map((u) => ({
      ...u,
      active: true,
      approved: true,
      created_at: new Date().toISOString(),
    })),
    preferences: {
      categories: brands.slice(0, 3).map((b) => b.category),
      minimum_reward: 5,
      maximum_offers_per_day: 3,
      quiet_start: "22:00",
      quiet_end: "08:00",
    },
    pending: 0,
    transactions: [] as {
      id: number;
      event: string;
      amount: number;
      status: string;
      source: string;
      created_at: string;
    }[],
  };
}
const key = "perkly_demo_v1";
export function demoRequest(
  session: string,
  path: string,
  options: RequestInit,
): unknown {
  const user = users.find((u) => session === "demo:" + u.role);
  if (!user) throw new Error("Invalid demo session");
  if (path === "/auth/me") return user;
  const saved = sessionStorage.getItem(key);
  const state: ReturnType<typeof seed> = saved ? JSON.parse(saved) : seed();
  const { accounts, brands, campaigns, transactions, preferences } = state;
  const save = (result: unknown = { ok: true }) => {
    sessionStorage.setItem(key, JSON.stringify(state));
    return result;
  };
  const data = options.body ? JSON.parse(String(options.body)) : {};
  const [scope, resource, target, action] = path
    .slice(1)
    .split("?")[0]
    .split("/");
  if (
    scope !== user.role &&
    !(scope === "campaigns" && user.role === "customer")
  )
    throw new Error("Access denied");
  const lifetime = transactions.reduce((sum, t) => sum + t.amount, 0);
  const wallet = {
    lifetime,
    pending: state.pending,
    balance: lifetime - state.pending,
    transactions,
  };
  const daily = transactions.filter((t) =>
    t.created_at.startsWith(today()),
  ).length;
  const offers = campaigns.filter(
    (c) =>
      c.status === "active" &&
      brands[c.brand_id - 1]?.approved &&
      preferences.categories.includes(c.category) &&
      c.reward >= preferences.minimum_reward &&
      daily < preferences.maximum_offers_per_day &&
      c.start_date <= today() &&
      c.end_date >= today() &&
      c.spent + c.reward <= c.budget,
  );
  if (path === "/campaigns/eligible") return offers;
  if (scope === "campaigns" && target === "engage") {
    const offer = offers.find((c) => c.id === Number(resource));
    if (!offer || transactions.some((t) => t.event === data.event_id))
      throw new Error("Offer unavailable or already recorded.");
    offer.spent += offer.reward;
    transactions.unshift({
      id: transactions.length + 1,
      event: data.event_id,
      source: offer.title,
      status: "confirmed",
      amount: offer.reward,
      created_at: new Date().toISOString(),
    });
    return save({
      reward: offer.reward,
      message: "Simulated reward added to your wallet.",
    });
  }
  if (path === "/customer/summary")
    return {
      ...wallet,
      interactions: transactions.length,
      offers: offers.length,
    };
  if (path === "/customer/wallet") return wallet;
  if (path === "/customer/payouts") {
    if (!(data.amount > 0 && data.amount <= wallet.balance))
      throw new Error("Insufficient balance.");
    state.pending += data.amount;
    return save();
  }
  if (path === "/customer/preferences") {
    if (options.method === "PUT") {
      state.preferences = data;
      return save();
    }
    return preferences;
  }
  if (path === "/customer/brands") return brands;
  if (resource === "brands" && action === "permission") {
    brands[Number(target) - 1].approved = data.approved;
    return save();
  }
  if (path === "/advertiser/brands") return brands.slice(0, 1);
  const owned = campaigns.filter((c) => scope === "admin" || c.brand_id === 1);
  const pending = owned.filter((c) => c.status === "pending_approval");
  if (resource === "summary")
    return {
      customers: 1,
      advertisers: 1,
      brands: brands.length,
      rewards: lifetime,
      campaigns: owned.length,
      active_campaigns: owned.filter((c) => c.status === "active").length,
      pending_campaigns: pending.length,
      budget: owned.reduce((a, c) => a + c.budget, 0),
      spend: owned.reduce((a, c) => a + c.spent, 0),
      audience: Number(offers.some((c) => owned.includes(c))),
      engagements: transactions.filter((t) =>
        owned.some((c) => c.title === t.source),
      ).length,
      conversions: 0,
    };
  if (resource === "campaigns") {
    if (options.method !== "POST")
      return path.includes("pending_approval") ? pending : owned;
    if (!target && scope === "advertiser") {
      campaigns.unshift({
        ...data,
        id: campaigns.length + 1,
        spent: 0,
        brand_name: brands[0].name,
        status: "pending_approval",
      });
      return save();
    }
    const item = owned.find((c) => c.id === Number(target));
    if (item) {
      item.status =
        action === "pause"
          ? "paused"
          : data.status === "approved"
            ? "active"
            : "rejected";
      return save();
    }
  }
  if (
    scope === "admin" &&
    (resource === "users" || resource === "advertisers")
  ) {
    if (!target)
      return resource === "users"
        ? accounts
        : accounts.filter((u) => u.role === "advertiser");
    const account = accounts.find((a) => a.id === Number(target));
    if (account && account.role !== "admin") {
      account.active = data.active ?? data.approved;
      if (resource === "advertisers") account.approved = data.approved;
      return save();
    }
  }
  throw new Error("This action is unavailable in the demo.");
}
