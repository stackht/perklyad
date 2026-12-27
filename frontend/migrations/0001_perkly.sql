CREATE TABLE users(
 id INTEGER PRIMARY KEY,name TEXT NOT NULL,email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 role TEXT NOT NULL CHECK(role IN ('customer','advertiser','admin')),
 password_hash TEXT NOT NULL,active INTEGER DEFAULT 1,created_at TEXT DEFAULT CURRENT_TIMESTAMP,
 categories TEXT DEFAULT '[]',minimum_reward REAL DEFAULT 0,maximum_offers_per_day INTEGER DEFAULT 3,
 quiet_start TEXT DEFAULT '22:00',quiet_end TEXT DEFAULT '08:00'
);
CREATE TABLE sessions(digest TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),expires INTEGER NOT NULL);
CREATE TABLE brands(id INTEGER PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,description TEXT DEFAULT 'Sample demo brand',owner_id INTEGER REFERENCES users(id),active INTEGER DEFAULT 1);
CREATE TABLE permissions(user_id INTEGER REFERENCES users(id),brand_id INTEGER REFERENCES brands(id),approved INTEGER NOT NULL,updated_at TEXT DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(user_id,brand_id));
CREATE TABLE campaigns(id INTEGER PRIMARY KEY,advertiser_id INTEGER REFERENCES users(id),brand_id INTEGER REFERENCES brands(id),title TEXT,description TEXT,message TEXT,category TEXT,target_category TEXT,objective TEXT,landing_url TEXT,start_date TEXT,end_date TEXT,reward REAL,budget REAL,cost_per_engagement REAL,status TEXT DEFAULT 'pending_approval');
CREATE TABLE rewards(id INTEGER PRIMARY KEY,user_id INTEGER REFERENCES users(id),campaign_id INTEGER REFERENCES campaigns(id),event_id TEXT UNIQUE,amount REAL,source TEXT,status TEXT DEFAULT 'confirmed',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX reward_daily ON rewards(user_id,created_at);
CREATE INDEX reward_campaign ON rewards(campaign_id);
CREATE TABLE payouts(id INTEGER PRIMARY KEY,user_id INTEGER REFERENCES users(id),amount REAL,status TEXT DEFAULT 'pending',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE audit(id INTEGER PRIMARY KEY,admin_id INTEGER REFERENCES users(id),action TEXT,target INTEGER,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE attempts(key TEXT PRIMARY KEY,n INTEGER,expires INTEGER);
INSERT INTO brands(name,category) VALUES
 ('Sunday Supply','Fashion & Lifestyle'),('Gather Coffee','Food & Restaurants'),
 ('Trail & Tide','Travel & Hotels'),('Brightside Audio','Electronics'),
 ('Everyday Market','Shopping & Groceries'),('Good Habit','Health & Wellness'),
 ('Playhouse','Entertainment'),('Open Page','Education');
INSERT INTO campaigns(brand_id,title,description,category,target_category,start_date,end_date,reward,budget,cost_per_engagement,status)
 SELECT id,CASE id WHEN 1 THEN 'A softer start to your Sunday' ELSE 'Your next cup is on us (almost)' END,
 'Sample offer',category,category,date('now'),date('now','+1 year'),CASE id WHEN 1 THEN 25 ELSE 15 END,1000,40,'active' FROM brands WHERE id IN (1,2);
CREATE VIEW listings AS SELECT c.*,b.name brand_name,b.active brand_active,coalesce((SELECT sum(amount) FROM rewards WHERE campaign_id=c.id),0) spent FROM campaigns c JOIN brands b ON b.id=c.brand_id;
CREATE VIEW eligible AS SELECT u.id customer_id,c.* FROM users u JOIN permissions p ON p.user_id=u.id AND p.approved=1
 JOIN listings c ON c.brand_id=p.brand_id AND c.brand_active=1
 WHERE u.active=1 AND u.role='customer' AND c.status IN ('approved','active') AND date('now') BETWEEN c.start_date AND c.end_date
 AND c.category IN (SELECT value FROM json_each(u.categories)) AND c.reward>=u.minimum_reward
 AND c.budget-c.spent>=max(c.cost_per_engagement,c.reward)
 AND (SELECT count(*) FROM rewards WHERE user_id=u.id AND created_at>=date('now'))<u.maximum_offers_per_day;
