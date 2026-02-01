#!/usr/bin/env python3
"""
Playable Ads Lite - Backend Diagnostics
Verifica el estado del backend, base de datos y configuración
"""

import sqlite3
import sys
from pathlib import Path

def print_section(title: str):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def check_database():
    print_section("🗄️  DATABASE CHECK")
    
    db_path = Path(__file__).parent / "data.sqlite"
    
    if not db_path.exists():
        print("❌ Database file NOT FOUND: data.sqlite")
        print("   The database will be created automatically on first backend start")
        return False
    
    print(f"✅ Database file found: {db_path}")
    print(f"   Size: {db_path.stat().st_size / 1024:.2f} KB")
    
    try:
        conn = sqlite3.connect(str(db_path))
        cursor = conn.cursor()
        
        # Check tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        tables = [row[0] for row in cursor.fetchall()]
        
        print(f"\n📋 Tables found: {len(tables)}")
        for table in tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = cursor.fetchone()[0]
            print(f"   - {table}: {count} rows")
        
        # Check AI config
        print(f"\n🤖 AI Configuration:")
        cursor.execute("SELECT id, provider, model, api_key FROM ai_config")
        rows = cursor.fetchall()
        if rows:
            for row in rows:
                api_key_display = "***" + row[3][-4:] if row[3] else "NOT CONFIGURED"
                print(f"   ID: {row[0]}")
                print(f"   Provider: {row[1]}")
                print(f"   Model: {row[2]}")
                print(f"   API Key: {api_key_display}")
        else:
            print("   ⚠️  No AI config found (will use defaults)")
        
        # Check projects
        print(f"\n📁 Projects:")
        cursor.execute("SELECT id, name, app_name FROM projects")
        projects = cursor.fetchall()
        if projects:
            for proj in projects:
                print(f"   - [{proj[0]}] {proj[1]} (App: {proj[2]})")
                
                # Check ads for this project
                cursor.execute("SELECT id, name FROM ads WHERE project_id = ?", (proj[0],))
                ads = cursor.fetchall()
                for ad in ads:
                    print(f"       └─ Ad: {ad[1]} (ID: {ad[0]})")
                    
                    # Check sections
                    cursor.execute("SELECT id, name FROM sections WHERE ad_id = ?", (ad[0],))
                    sections = cursor.fetchall()
                    for section in sections:
                        # Check AI steps for this section
                        cursor.execute("SELECT COUNT(*) FROM ai_steps WHERE section_id = ?", (section[0],))
                        steps_count = cursor.fetchone()[0]
                        print(f"          └─ Section: {section[1]} (ID: {section[0]}, Steps: {steps_count})")
        else:
            print("   ⚠️  No projects found")
        
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Error reading database: {e}")
        return False

def check_dependencies():
    print_section("📦 DEPENDENCIES CHECK")
    
    required = [
        ("fastapi", "FastAPI web framework"),
        ("uvicorn", "ASGI server"),
        ("anthropic", "Claude AI SDK"),
        ("pydantic", "Data validation")
    ]
    
    all_ok = True
    for module, description in required:
        try:
            __import__(module)
            print(f"✅ {module:15} - {description}")
        except ImportError:
            print(f"❌ {module:15} - NOT INSTALLED ({description})")
            all_ok = False
    
    if not all_ok:
        print("\n💡 To install missing dependencies:")
        print("   cd /Users/pablo_rsc/playable-ads-lite/backend")
        print("   pip install -r requirements.txt")
    
    return all_ok

def check_ports():
    print_section("🔌 PORT CHECK")
    
    import socket
    
    def is_port_in_use(port: int) -> bool:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            return s.connect_ex(('localhost', port)) == 0
    
    backend_port = 5056
    frontend_port = 5175
    
    if is_port_in_use(backend_port):
        print(f"✅ Backend port {backend_port} is IN USE (server is running)")
    else:
        print(f"⚠️  Backend port {backend_port} is FREE (server is NOT running)")
        print("   Start with: uvicorn app.main:app --reload --host 0.0.0.0 --port 5056")
    
    if is_port_in_use(frontend_port):
        print(f"✅ Frontend port {frontend_port} is IN USE (Vite dev server running)")
    else:
        print(f"⚠️  Frontend port {frontend_port} is FREE (Vite is NOT running)")

def check_env():
    print_section("🔧 ENVIRONMENT CHECK")
    
    import os
    
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if api_key:
        print(f"✅ ANTHROPIC_API_KEY found in environment")
        print(f"   Value: ***{api_key[-4:]}")
    else:
        print(f"ℹ️  ANTHROPIC_API_KEY not in environment (using DB config)")
    
    print(f"\n📍 Working directory: {Path.cwd()}")
    print(f"📍 Script location: {Path(__file__).parent}")

def main():
    print("""
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║       🚀 PLAYABLE ADS LITE - BACKEND DIAGNOSTICS        ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
    """)
    
    all_checks = []
    
    all_checks.append(("Dependencies", check_dependencies()))
    all_checks.append(("Database", check_database()))
    check_ports()
    check_env()
    
    print_section("📊 SUMMARY")
    
    for name, passed in all_checks:
        status = "✅ OK" if passed else "❌ FAILED"
        print(f"  {status:12} - {name}")
    
    if all(passed for _, passed in all_checks):
        print("\n🎉 All checks passed! Backend is ready.")
        print("\n💡 Next steps:")
        print("   1. Start backend: uvicorn app.main:app --reload --host 0.0.0.0 --port 5056")
        print("   2. Start frontend: cd ../frontend && npm run dev")
        print("   3. Open browser: http://localhost:5175")
    else:
        print("\n⚠️  Some checks failed. Please fix the issues above.")
        sys.exit(1)

if __name__ == "__main__":
    main()
