from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
import json
import math
import psutil
import os
import gc

# Memory logging function
def log_memory(stage):
    process = psutil.Process(os.getpid())
    mem_mb = process.memory_info().rss / 1024 / 1024
    print(f"[{stage}] RAM: {mem_mb:.2f} MB")
    return mem_mb

# Force garbage collection
gc.collect()

# Log memory before any imports
mem_0 = log_memory("0. Before any imports")

# 🚨 FIX: Import the shared limiter instance
from app.limiter import limiter
from app.config import get_settings 
mem_1 = log_memory("1. After limiter/config imports")

# Custom JSON encoder to handle NaN values
class SafeJSONEncoder(json.JSONEncoder):
    def encode(self, obj):
        def recursive_clean(obj):
            if isinstance(obj, dict):
                return {k: recursive_clean(v) for k, v in obj.items()}
            elif isinstance(obj, list):
                return [recursive_clean(item) for item in obj]
            elif isinstance(obj, float) and math.isnan(obj):
                return None
            elif isinstance(obj, float) and math.isinf(obj):
                return None
            return obj
        
        return super().encode(recursive_clean(obj))

# Custom JSONResponse that uses SafeJSONEncoder
class SafeJSONResponse(JSONResponse):
    def render(self, content) -> bytes:
        return json.dumps(
            content,
            ensure_ascii=False,
            allow_nan=False,
            cls=SafeJSONEncoder,
            indent=None
        ).encode("utf-8") 

# 1. Database Imports
from app.database.connection import engine, Base
mem_2 = log_memory("2. After database imports")

# 2. Build the Tables!
Base.metadata.create_all(bind=engine)
mem_3 = log_memory("3. After table creation")

# 3. Router Imports
from app.routes.search_routes import router as search_router
mem_4 = log_memory("4. After search_routes import")

from app.routes.recommender_routes import router as recommender_router
mem_5 = log_memory("5. After recommender_routes import")

from app.routes.watchlist_routes import router as watchlist_router
mem_6 = log_memory("6. After watchlist_routes import")

from app.routes.auth_routes import router as auth_router
mem_7 = log_memory("7. After auth_routes import")

from app.routes.cold_start_routes import router as cold_start_router 
mem_8 = log_memory("8. After cold_start_routes import")

from app.routes.anime import router as anime_router
mem_9 = log_memory("9. After anime routes import")

from app.routes.public_routes import router as public_router
mem_10 = log_memory("10. After public_routes import")

# 4. App Initialization
app = FastAPI(default_response_class=SafeJSONResponse)
mem_11 = log_memory("11. After FastAPI app init")

# 🚨 Tell your app to use the imported limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# 5. CORS Middleware
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
mem_12 = log_memory("12. After CORS middleware")

# 6. Plug in all the doors
app.include_router(search_router)
mem_13 = log_memory("13. After search_router inclusion")

app.include_router(recommender_router)
mem_14 = log_memory("14. After recommender_router inclusion")

app.include_router(watchlist_router)
mem_15 = log_memory("15. After watchlist_router inclusion")

app.include_router(auth_router)
mem_16 = log_memory("16. After auth_router inclusion")

app.include_router(cold_start_router)
mem_17 = log_memory("17. After cold_start_router inclusion")

app.include_router(
    anime_router,
    prefix="/anime",
    tags=["Anime"]
)
mem_18 = log_memory("18. After anime_router inclusion")

app.include_router(
    public_router,
    prefix="/api/v1/public",
    tags=["Public"]
)
mem_19 = log_memory("19. After public_router inclusion")

# Final memory summary
gc.collect()
final_mem = log_memory("20. FINAL (after garbage collection)")

print(f"\n{'='*70}")
print(f"DETAILED MEMORY USAGE BREAKDOWN")
print(f"{'='*70}")
print(f"0. Before any imports:           {mem_0:.2f} MB")
print(f"1. After limiter/config:         {mem_1:.2f} MB (+{mem_1 - mem_0:.2f} MB)")
print(f"2. After database imports:       {mem_2:.2f} MB (+{mem_2 - mem_1:.2f} MB)")
print(f"3. After table creation:        {mem_3:.2f} MB (+{mem_3 - mem_2:.2f} MB)")
print(f"4. After search_routes:         {mem_4:.2f} MB (+{mem_4 - mem_3:.2f} MB)")
print(f"5. After recommender_routes:    {mem_5:.2f} MB (+{mem_5 - mem_4:.2f} MB)")
print(f"6. After watchlist_routes:      {mem_6:.2f} MB (+{mem_6 - mem_5:.2f} MB)")
print(f"7. After auth_routes:           {mem_7:.2f} MB (+{mem_7 - mem_6:.2f} MB)")
print(f"8. After cold_start_routes:     {mem_8:.2f} MB (+{mem_8 - mem_7:.2f} MB)")
print(f"9. After anime routes:         {mem_9:.2f} MB (+{mem_9 - mem_8:.2f} MB)")
print(f"10. After public_routes:        {mem_10:.2f} MB (+{mem_10 - mem_9:.2f} MB)")
print(f"11. After FastAPI init:         {mem_11:.2f} MB (+{mem_11 - mem_10:.2f} MB)")
print(f"12. After CORS middleware:      {mem_12:.2f} MB (+{mem_12 - mem_11:.2f} MB)")
print(f"13. After search_router:        {mem_13:.2f} MB (+{mem_13 - mem_12:.2f} MB)")
print(f"14. After recommender_router:   {mem_14:.2f} MB (+{mem_14 - mem_13:.2f} MB)")
print(f"15. After watchlist_router:      {mem_15:.2f} MB (+{mem_15 - mem_14:.2f} MB)")
print(f"16. After auth_router:          {mem_16:.2f} MB (+{mem_16 - mem_15:.2f} MB)")
print(f"17. After cold_start_router:    {mem_17:.2f} MB (+{mem_17 - mem_16:.2f} MB)")
print(f"18. After anime_router:         {mem_18:.2f} MB (+{mem_18 - mem_17:.2f} MB)")
print(f"19. After public_router:        {mem_19:.2f} MB (+{mem_19 - mem_18:.2f} MB)")
print(f"20. FINAL (after GC):           {final_mem:.2f} MB (+{final_mem - mem_19:.2f} MB)")
print(f"\n{'='*70}")
print(f"TOTAL MEMORY USAGE:             {final_mem:.2f} MB")
print(f"DEPLOYMENT LIMIT:               512 MB")
print(f"MEMORY BUFFER:                  {512 - final_mem:.2f} MB")
print(f"STATUS:                         {'✅ PASS - Under 512 MB limit' if final_mem < 512 else '❌ FAIL - Over 512 MB limit'}")
print(f"{'='*70}\n")

# Request-level memory monitoring middleware
from fastapi import Request
import time

@app.middleware("http")
async def memory_monitoring_middleware(request: Request, call_next):
    start_time = time.time()
    start_mem = log_memory(f"  [REQUEST START] {request.method} {request.url.path}")
    
    try:
        response = await call_next(request)
    except Exception as e:
        end_mem = log_memory(f"  [REQUEST ERROR] {request.method} {request.url.path}")
        raise
    
    process_time = time.time() - start_time
    end_mem = log_memory(f"  [REQUEST END] {request.method} {request.url.path} (took {process_time:.2f}s)")
    
    # Add memory headers to response
    response.headers["X-Memory-Start-MB"] = f"{start_mem:.2f}"
    response.headers["X-Memory-End-MB"] = f"{end_mem:.2f}"
    response.headers["X-Memory-Delta-MB"] = f"{end_mem - start_mem:.2f}"
    response.headers["X-Process-Time"] = f"{process_time:.2f}"
    
    return response
