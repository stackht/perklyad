from __future__ import annotations
import os, uuid
from datetime import datetime, date, timedelta, timezone
from typing import Generator
import jwt
from pwdlib import PasswordHash
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import Boolean, Date, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint, create_engine, func, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

DATABASE_URL=os.getenv("DATABASE_URL","sqlite:///./perkly.db")
engine=create_engine(DATABASE_URL,connect_args={"check_same_thread":False} if DATABASE_URL.startswith("sqlite") else {})
SessionLocal=sessionmaker(bind=engine,expire_on_commit=False)
SECRET=os.getenv("JWT_SECRET","development-only-change-this-secret")
password_hash=PasswordHash.recommended()
app=FastAPI(title="Perkly API",version="1.0.0",description="Consent-first sponsored offers and simulated rewards.")
origins = [origin.strip() for origin in os.getenv(
    "CORS_ORIGINS", "http://localhost:3000,http://localhost:3001"
).split(",") if origin.strip()]
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_credentials=True,allow_methods=["*"],allow_headers=["*"])

class Base(DeclarativeBase): pass
class User(Base):
    __tablename__="users"
    id:Mapped[int]=mapped_column(primary_key=True);name:Mapped[str]=mapped_column(String(120));email:Mapped[str]=mapped_column(String(255),unique=True,index=True);password_hash:Mapped[str]=mapped_column(String(255));role:Mapped[str]=mapped_column(String(20),index=True);active:Mapped[bool]=mapped_column(Boolean,default=True);created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Preference(Base):
    __tablename__="preferences"
    user_id:Mapped[int]=mapped_column(ForeignKey("users.id"),primary_key=True);categories:Mapped[str]=mapped_column(Text,default="[]");minimum_reward:Mapped[float]=mapped_column(Float,default=0);maximum_offers_per_day:Mapped[int]=mapped_column(Integer,default=3);quiet_start:Mapped[str]=mapped_column(String(5),default="22:00");quiet_end:Mapped[str]=mapped_column(String(5),default="08:00")
class Brand(Base):
    __tablename__="brands"
    id:Mapped[int]=mapped_column(primary_key=True);name:Mapped[str]=mapped_column(String(120),unique=True);category:Mapped[str]=mapped_column(String(120),index=True);description:Mapped[str]=mapped_column(String(255),default="Sample demo brand");owner_id:Mapped[int|None]=mapped_column(ForeignKey("users.id"),nullable=True);active:Mapped[bool]=mapped_column(Boolean,default=True)
class Permission(Base):
    __tablename__="permissions"
    __table_args__=(UniqueConstraint("user_id","brand_id"),)
    id:Mapped[int]=mapped_column(primary_key=True);user_id:Mapped[int]=mapped_column(ForeignKey("users.id"),index=True);brand_id:Mapped[int]=mapped_column(ForeignKey("brands.id"));approved:Mapped[bool]=mapped_column(Boolean,default=False);updated_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow,onupdate=datetime.utcnow);consent_version:Mapped[str]=mapped_column(String(20),default="1.0")
class Campaign(Base):
    __tablename__="campaigns"
    id:Mapped[int]=mapped_column(primary_key=True);advertiser_id:Mapped[int]=mapped_column(ForeignKey("users.id"),index=True);brand_id:Mapped[int]=mapped_column(ForeignKey("brands.id"));title:Mapped[str]=mapped_column(String(180));description:Mapped[str]=mapped_column(Text);message:Mapped[str]=mapped_column(Text);category:Mapped[str]=mapped_column(String(120),index=True);target_category:Mapped[str]=mapped_column(String(120));objective:Mapped[str]=mapped_column(String(80),default="Engagement");start_date:Mapped[date]=mapped_column(Date);end_date:Mapped[date]=mapped_column(Date);reward:Mapped[float]=mapped_column(Float);budget:Mapped[float]=mapped_column(Float);cost_per_engagement:Mapped[float]=mapped_column(Float);landing_url:Mapped[str]=mapped_column(String(500),default="");status:Mapped[str]=mapped_column(String(30),default="pending_approval",index=True);created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Event(Base):
    __tablename__="events"
    __table_args__=(UniqueConstraint("event_id"),)
    id:Mapped[int]=mapped_column(primary_key=True);event_id:Mapped[str]=mapped_column(String(100),index=True);user_id:Mapped[int]=mapped_column(ForeignKey("users.id"),index=True);campaign_id:Mapped[int]=mapped_column(ForeignKey("campaigns.id"),index=True);event_type:Mapped[str]=mapped_column(String(40));created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Reward(Base):
    __tablename__="reward_ledger"
    id:Mapped[int]=mapped_column(primary_key=True);user_id:Mapped[int]=mapped_column(ForeignKey("users.id"),index=True);campaign_id:Mapped[int]=mapped_column(ForeignKey("campaigns.id"));event_id:Mapped[str]=mapped_column(String(100),unique=True);amount:Mapped[float]=mapped_column(Float);status:Mapped[str]=mapped_column(String(20),default="confirmed");source:Mapped[str]=mapped_column(String(180));created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Payout(Base):
    __tablename__="payout_requests"
    id:Mapped[int]=mapped_column(primary_key=True);user_id:Mapped[int]=mapped_column(ForeignKey("users.id"),index=True);amount:Mapped[float]=mapped_column(Float);status:Mapped[str]=mapped_column(String(20),default="pending");created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)
class Audit(Base):
    __tablename__="admin_audit_logs"
    id:Mapped[int]=mapped_column(primary_key=True);admin_id:Mapped[int]=mapped_column(ForeignKey("users.id"));action:Mapped[str]=mapped_column(String(80));target:Mapped[str]=mapped_column(String(120));created_at:Mapped[datetime]=mapped_column(DateTime,default=datetime.utcnow)

class RegisterIn(BaseModel): name:str=Field(min_length=1,max_length=120);email:EmailStr;password:str=Field(min_length=8,max_length=128);role:str="customer"
class LoginIn(BaseModel): email:EmailStr;password:str
class PreferenceIn(BaseModel): categories:list[str]=[];minimum_reward:float=Field(ge=0);maximum_offers_per_day:int=Field(ge=1,le=20);quiet_start:str="22:00";quiet_end:str="08:00"
class PermissionIn(BaseModel): approved:bool
class CampaignIn(BaseModel): title:str;description:str;brand_id:int;category:str;message:str;start_date:date;end_date:date;target_category:str;reward:float=Field(gt=0);budget:float=Field(gt=0);cost_per_engagement:float=Field(gt=0);landing_url:str="";objective:str="Engagement"
class EngageIn(BaseModel):event_id:str=Field(min_length=8,max_length=100);event_type:str="verified_engagement"
class ReviewIn(BaseModel):status:str
class StatusIn(BaseModel):active:bool
class AdvertiserReviewIn(BaseModel):approved:bool
class PayoutIn(BaseModel):amount:float=Field(gt=0)
def dbdep()->Generator[Session,None,None]:
    with SessionLocal() as db: yield db
def token_for(u:User)->str:return jwt.encode({"sub":str(u.id),"exp":datetime.now(timezone.utc)+timedelta(days=7)},SECRET,algorithm="HS256")
def user_dict(u:User)->dict:return {"id":u.id,"email":u.email,"name":u.name,"role":u.role,"active":u.active,"created_at":u.created_at.isoformat()}
def current(db:Session=Depends(dbdep),authorization:str|None=None):
    raise RuntimeError("dependency overridden below")
from fastapi.security import HTTPAuthorizationCredentials,HTTPBearer
bearer=HTTPBearer(auto_error=False)
def get_user(credentials:HTTPAuthorizationCredentials|None=Depends(bearer),db:Session=Depends(dbdep))->User:
    if not credentials:raise HTTPException(401,"Authentication required")
    try:payload=jwt.decode(credentials.credentials,SECRET,algorithms=["HS256"]);u=db.get(User,int(payload["sub"]))
    except Exception:raise HTTPException(401,"Invalid or expired session")
    if not u or not u.active:raise HTTPException(401,"Account unavailable")
    return u
def role(*roles:str):
    def check(u:User=Depends(get_user))->User:
        if u.role not in roles:raise HTTPException(403,"You do not have permission for this action")
        return u
    return check
def as_campaign(db:Session,c:Campaign)->dict:
    b=db.get(Brand,c.brand_id)
    return {"id":c.id,"title":c.title,"description":c.description,"brand_id":c.brand_id,"brand_name":b.name if b else "Demo brand","category":c.category,"reward":c.reward,"status":c.status,"start_date":c.start_date.isoformat(),"end_date":c.end_date.isoformat(),"budget":c.budget,"spent":sum(x.amount for x in db.scalars(select(Reward).where(Reward.campaign_id==c.id)))}
def audit(db:Session,u:User,action:str,target:str):db.add(Audit(admin_id=u.id,action=action,target=target))

@app.on_event("startup")
def startup():
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        if db.scalar(select(User.id).limit(1)):return
        admin=User(name="Perkly Admin",email="admin@perkly.demo",password_hash=password_hash.hash("PerklyDemo123!"),role="admin");adv=User(name="Sunday Supply Demo",email="advertiser@perkly.demo",password_hash=password_hash.hash("PerklyDemo123!"),role="advertiser");cust=User(name="Aarav Mehta",email="customer@perkly.demo",password_hash=password_hash.hash("PerklyDemo123!"),role="customer")
        db.add_all([admin,adv,cust]);db.flush()
        names=[("Sunday Supply","Fashion & Lifestyle"),("Gather Coffee","Food & Restaurants"),("Trail & Tide","Travel & Hotels"),("Brightside Audio","Electronics"),("Everyday Market","Shopping & Groceries"),("Good Habit","Health & Wellness"),("Playhouse","Entertainment"),("Open Page","Education")]
        brands=[Brand(name=n,category=c,description="Sample demo brand",owner_id=adv.id if i==0 else None) for i,(n,c) in enumerate(names)];db.add_all(brands);db.flush()
        for u in [cust]:db.add(Preference(user_id=u.id,categories='["Fashion & Lifestyle","Food & Restaurants","Travel & Hotels"]',minimum_reward=5,maximum_offers_per_day=3))
        db.add(Permission(user_id=cust.id,brand_id=brands[0].id,approved=True));db.add(Permission(user_id=cust.id,brand_id=brands[1].id,approved=True))
        today=date.today()
        db.add_all([Campaign(advertiser_id=adv.id,brand_id=brands[0].id,title="A softer start to your Sunday",description="A sample style offer.",message="Discover a small Sunday treat.",category=brands[0].category,target_category=brands[0].category,objective="Engagement",start_date=today-timedelta(days=2),end_date=today+timedelta(days=30),reward=25,budget=1000,cost_per_engagement=40,status="active"),Campaign(advertiser_id=adv.id,brand_id=brands[1].id,title="Your next cup is on us (almost)",description="A sample coffee offer.",message="Find your new favourite coffee.",category=brands[1].category,target_category=brands[1].category,objective="Engagement",start_date=today-timedelta(days=2),end_date=today+timedelta(days=30),reward=15,budget=800,cost_per_engagement=30,status="active")])
        db.commit()

@app.get("/health")
def health():return {"status":"ok","service":"Perkly API","messaging":"simulated"}
@app.post("/api/auth/register")
def register(data:RegisterIn,db:Session=Depends(dbdep)):
    if data.role not in {"customer","advertiser"}:raise HTTPException(400,"Role must be customer or advertiser")
    if db.scalar(select(User).where(User.email==str(data.email).lower())):raise HTTPException(409,"Email is already registered")
    u=User(name=data.name.strip(),email=str(data.email).lower(),password_hash=password_hash.hash(data.password),role=data.role);db.add(u);db.flush()
    if u.role=="customer":db.add(Preference(user_id=u.id))
    else:db.add(Brand(name=f"{u.name} Demo Brand",category="Fashion & Lifestyle",description="Pending advertiser demo brand",owner_id=u.id,active=False))
    db.commit();return {"access_token":token_for(u),"token_type":"bearer","user":user_dict(u)}
@app.post("/api/auth/login")
def login(data:LoginIn,db:Session=Depends(dbdep)):
    u=db.scalar(select(User).where(User.email==str(data.email).lower()))
    if not u or not password_hash.verify(data.password,u.password_hash):raise HTTPException(401,"Email or password is incorrect")
    if not u.active:raise HTTPException(403,"This account is suspended")
    return {"access_token":token_for(u),"token_type":"bearer","user":user_dict(u)}
@app.get("/api/auth/me")
def me(u:User=Depends(get_user)):return user_dict(u)
@app.get("/api/customer/summary")
def customer_summary(u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    rewards=list(db.scalars(select(Reward).where(Reward.user_id==u.id)));pref=db.get(Preference,u.id);return {"balance":sum(r.amount for r in rewards if r.status=="confirmed"),"pending":sum(r.amount for r in rewards if r.status=="pending"),"lifetime":sum(r.amount for r in rewards),"interactions":len(rewards),"offers":len(eligible(db,u,pref)),"campaigns":0}
@app.get("/api/customer/preferences")
def get_preferences(u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    p=db.get(Preference,u.id)
    if not p:p=Preference(user_id=u.id);db.add(p);db.commit()
    import json
    return {"categories":json.loads(p.categories),"minimum_reward":p.minimum_reward,"maximum_offers_per_day":p.maximum_offers_per_day,"quiet_start":p.quiet_start,"quiet_end":p.quiet_end}
@app.put("/api/customer/preferences")
def put_preferences(data:PreferenceIn,u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    import json
    p=db.get(Preference,u.id)
    if not p:p=Preference(user_id=u.id);db.add(p)
    p.categories=json.dumps(data.categories);p.minimum_reward=data.minimum_reward;p.maximum_offers_per_day=data.maximum_offers_per_day;p.quiet_start=data.quiet_start;p.quiet_end=data.quiet_end;db.commit();return {"ok":True}
@app.get("/api/customer/brands")
def brands_for_customer(u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    perms={p.brand_id:p.approved for p in db.scalars(select(Permission).where(Permission.user_id==u.id))};return [{"id":b.id,"name":b.name,"category":b.category,"description":b.description,"approved":perms.get(b.id,False)} for b in db.scalars(select(Brand).where(Brand.active==True).order_by(Brand.name))]
@app.put("/api/customer/brands/{brand_id}/permission")
def set_permission(brand_id:int,data:PermissionIn,u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    if not db.get(Brand,brand_id):raise HTTPException(404,"Brand not found")
    p=db.scalar(select(Permission).where(Permission.user_id==u.id,Permission.brand_id==brand_id))
    if not p:p=Permission(user_id=u.id,brand_id=brand_id);db.add(p)
    p.approved=data.approved;p.updated_at=datetime.utcnow();db.commit();return {"approved":p.approved,"consent_version":p.consent_version,"updated_at":p.updated_at.isoformat()}
def eligible(db:Session,u:User,p:Preference|None)->list[Campaign]:
    if not p:return []
    import json
    cats=set(json.loads(p.categories));permitted={x.brand_id for x in db.scalars(select(Permission).where(Permission.user_id==u.id,Permission.approved==True))};today=date.today();result=[]
    for c in db.scalars(select(Campaign).where(Campaign.status=="active",Campaign.start_date<=today,Campaign.end_date>=today)):
        if c.brand_id not in permitted or c.category not in cats or c.reward<p.minimum_reward:continue
        spent=sum(x.amount for x in db.scalars(select(Reward).where(Reward.campaign_id==c.id)))
        if c.cost_per_engagement>c.budget-spent:continue
        result.append(c)
    start = datetime.combine(today, datetime.min.time())
    used = db.scalar(select(func.count(Event.id)).where(
        Event.user_id == u.id,
        Event.event_type == "verified_engagement",
        Event.created_at >= start,
        Event.created_at < start + timedelta(days=1),
    )) or 0
    return result[:max(0,p.maximum_offers_per_day-used)]
@app.get("/api/campaigns/eligible")
def eligible_campaigns(u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    p=db.get(Preference,u.id);return [as_campaign(db,c) for c in eligible(db,u,p)]
@app.post("/api/campaigns/{campaign_id}/engage")
def engage(campaign_id:int,data:EngageIn,u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    if data.event_type!="verified_engagement":raise HTTPException(400,"Only verified demo engagements can qualify for rewards")
    if db.scalar(select(Event).where(Event.event_id==data.event_id)):raise HTTPException(409,"This event was already processed")
    c=db.get(Campaign,campaign_id)
    if not c:raise HTTPException(404,"Campaign not found")
    p=db.get(Preference,u.id)
    if c not in eligible(db,u,p):raise HTTPException(403,"This offer is not eligible. Check consent, category, schedule, budget and daily cap.")
    db.add(Event(event_id=data.event_id,user_id=u.id,campaign_id=c.id,event_type=data.event_type));reward=Reward(user_id=u.id,campaign_id=c.id,event_id=data.event_id,amount=c.reward,status="confirmed",source=f"{c.title} · simulated");db.add(reward);db.commit();return {"message":f"Simulated qualifying action recorded. ₹{c.reward:g} reward added.","reward":c.reward,"simulated":True}
@app.get("/api/customer/wallet")
def wallet(u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    rows=list(db.scalars(select(Reward).where(Reward.user_id==u.id).order_by(Reward.created_at.desc())));return {"balance":sum(x.amount for x in rows if x.status=="confirmed"),"pending":sum(x.amount for x in rows if x.status=="pending"),"lifetime":sum(x.amount for x in rows),"transactions":[{"id":x.id,"amount":x.amount,"status":x.status,"source":x.source,"created_at":x.created_at.isoformat()} for x in rows]}
@app.post("/api/customer/payouts")
def payout(data:PayoutIn,u:User=Depends(role("customer")),db:Session=Depends(dbdep)):
    balance=sum(x.amount for x in db.scalars(select(Reward).where(Reward.user_id==u.id,Reward.status=="confirmed")))
    if data.amount>balance:raise HTTPException(400,"Requested amount exceeds the simulated available balance")
    x=Payout(user_id=u.id,amount=data.amount,status="pending");db.add(x);db.commit();return {"id":x.id,"status":x.status,"simulated":True}
def summary_for(db:Session,owner:int|None=None)->dict:
    stmt=select(Campaign) if owner is None else select(Campaign).where(Campaign.advertiser_id==owner)
    campaigns=list(db.scalars(stmt));ids=[c.id for c in campaigns];events=list(db.scalars(select(Event).where(Event.campaign_id.in_(ids)))) if ids else [];rewards=list(db.scalars(select(Reward).where(Reward.campaign_id.in_(ids)))) if ids else [];spend=sum(e.amount for e in rewards)
    return {"campaigns":len(campaigns),"active_campaigns":sum(c.status=="active" for c in campaigns),"budget":sum(c.budget for c in campaigns),"spend":spend,"audience":sum(1 for u in db.scalars(select(User).where(User.role=="customer")) if eligible(db,u,db.get(Preference,u.id))),"engagements":sum(e.event_type=="verified_engagement" for e in events),"conversions":sum(e.event_type=="verified_conversion" for e in events),"pending_campaigns":sum(c.status=="pending_approval" for c in campaigns),"customers":db.scalar(select(func.count(User.id)).where(User.role=="customer")) or 0,"advertisers":db.scalar(select(func.count(User.id)).where(User.role=="advertiser")) or 0,"brands":db.scalar(select(func.count(Brand.id))) or 0,"rewards":sum(r.amount for r in db.scalars(select(Reward)))}
@app.get("/api/advertiser/summary")
def advertiser_summary(u:User=Depends(role("advertiser")),db:Session=Depends(dbdep)):return summary_for(db,u.id)
@app.get("/api/advertiser/brands")
def advertiser_brands(u:User=Depends(role("advertiser")),db:Session=Depends(dbdep)):return [{"id":b.id,"name":b.name,"category":b.category} for b in db.scalars(select(Brand).where(Brand.owner_id==u.id,Brand.active==True))]
@app.get("/api/advertiser/campaigns")
def advertiser_campaigns(u:User=Depends(role("advertiser")),db:Session=Depends(dbdep)):return [as_campaign(db,c) for c in db.scalars(select(Campaign).where(Campaign.advertiser_id==u.id).order_by(Campaign.created_at.desc()))]
@app.post("/api/advertiser/campaigns")
def create_campaign(data:CampaignIn,u:User=Depends(role("advertiser")),db:Session=Depends(dbdep)):
    b=db.get(Brand,data.brand_id)
    if not b or b.owner_id!=u.id:raise HTTPException(403,"Campaign brand must belong to your advertiser account")
    if not u.active:raise HTTPException(403,"Advertiser account is inactive")
    if data.end_date<data.start_date:raise HTTPException(400,"Campaign end date must be after its start date")
    c=Campaign(advertiser_id=u.id,brand_id=b.id,title=data.title,description=data.description,message=data.message,category=data.category,target_category=data.target_category,objective=data.objective,start_date=data.start_date,end_date=data.end_date,reward=data.reward,budget=data.budget,cost_per_engagement=data.cost_per_engagement,landing_url=data.landing_url,status="pending_approval");db.add(c);db.commit();return as_campaign(db,c)
@app.post("/api/advertiser/campaigns/{campaign_id}/pause")
def pause_campaign(campaign_id:int,u:User=Depends(role("advertiser")),db:Session=Depends(dbdep)):
    c=db.get(Campaign,campaign_id)
    if not c or c.advertiser_id!=u.id:raise HTTPException(404,"Campaign not found")
    if c.status not in {"active","approved"}:raise HTTPException(400,"Only approved campaigns can be paused")
    c.status="paused";db.commit();return as_campaign(db,c)
@app.get("/api/admin/summary")
def admin_summary(u:User=Depends(role("admin")),db:Session=Depends(dbdep)):return summary_for(db)
@app.get("/api/admin/campaigns")
def admin_campaigns(status_filter:str|None=None,status:str|None=None,u:User=Depends(role("admin")),db:Session=Depends(dbdep)):
    wanted=status_filter or status;stmt=select(Campaign).order_by(Campaign.created_at.desc())
    if wanted:stmt=stmt.where(Campaign.status==wanted)
    return [as_campaign(db,c) for c in db.scalars(stmt)]
@app.post("/api/admin/campaigns/{campaign_id}/review")
def review_campaign(campaign_id:int,data:ReviewIn,u:User=Depends(role("admin")),db:Session=Depends(dbdep)):
    if data.status not in {"approved","rejected"}:raise HTTPException(400,"Review status must be approved or rejected")
    c=db.get(Campaign,campaign_id)
    if not c:raise HTTPException(404,"Campaign not found")
    if c.status!="pending_approval":raise HTTPException(409,"Campaign was already reviewed")
    c.status=data.status
    if data.status=="approved" and c.start_date<=date.today()<=c.end_date:c.status="active"
    audit(db,u,f"campaign_{data.status}",str(c.id));db.commit();return as_campaign(db,c)
@app.get("/api/admin/users")
def admin_users(u:User=Depends(role("admin")),db:Session=Depends(dbdep)):return [user_dict(x) for x in db.scalars(select(User).order_by(User.created_at.desc()))]
@app.post("/api/admin/users/{user_id}/status")
def user_status(user_id:int,data:StatusIn,u:User=Depends(role("admin")),db:Session=Depends(dbdep)):
    target=db.get(User,user_id)
    if not target:raise HTTPException(404,"User not found")
    if target.role=="admin":raise HTTPException(400,"Admin accounts cannot be suspended here")
    target.active=data.active;audit(db,u,"user_status",str(user_id));db.commit();return user_dict(target)
@app.get("/api/admin/advertisers")
def admin_advertisers(u:User=Depends(role("admin")),db:Session=Depends(dbdep)):
    return [{**user_dict(x),"approved":bool(db.scalar(select(func.count(Brand.id)).where(Brand.owner_id==x.id,Brand.active==True)))} for x in db.scalars(select(User).where(User.role=="advertiser"))]
@app.post("/api/admin/advertisers/{user_id}/review")
def review_advertiser(user_id:int,data:AdvertiserReviewIn,u:User=Depends(role("admin")),db:Session=Depends(dbdep)):
    target=db.get(User,user_id)
    if not target or target.role!="advertiser":raise HTTPException(404,"Advertiser not found")
    for b in db.scalars(select(Brand).where(Brand.owner_id==user_id)):b.active=data.approved
    target.active=data.approved;audit(db,u,"advertiser_approved" if data.approved else "advertiser_suspended",str(user_id));db.commit();return {"approved":data.approved}
@app.get("/api/admin/payouts")
def admin_payouts(u:User=Depends(role("admin")),db:Session=Depends(dbdep)):
    return [{"id":x.id,"user_id":x.user_id,"amount":x.amount,"status":x.status,"created_at":x.created_at.isoformat()} for x in db.scalars(select(Payout).order_by(Payout.created_at.desc()))]
@app.post("/api/admin/payouts/{payout_id}/review")
def review_payout(payout_id:int,data:ReviewIn,u:User=Depends(role("admin")),db:Session=Depends(dbdep)):
    if data.status not in {"approved","rejected"}:raise HTTPException(400,"Status must be approved or rejected")
    x=db.get(Payout,payout_id)
    if not x:raise HTTPException(404,"Payout request not found")
    if x.status!="pending":raise HTTPException(409,"Payout was already reviewed")
    x.status=data.status;audit(db,u,f"payout_{data.status}",str(payout_id));db.commit();return {"status":x.status,"simulated":True}
